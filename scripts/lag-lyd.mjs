// Lager lydfilene appen spiller, med ElevenLabs. Filene legges i src/lyd/ og
// blir en del av appen (virker uten nett). Appen plukker dem opp av seg selv.
//
//   Nøkkel: filen .elevenlabs.key i prosjektmappen (bare nøkkelen, én linje), eller $env:ELEVENLABS_API_KEY.
//   node scripts/lag-lyd.mjs --tørr               viser hva som lages og hvor mange tegn det koster
//   node scripts/lag-lyd.mjs --stemmer            lister stemmene på kontoen din
//   node scripts/lag-lyd.mjs --norsk              finner norske stemmer i Voice Library
//   node scripts/lag-lyd.mjs --legg-til <eier>/<stemme-id> [navn]   legger en av dem til på kontoen
//   node scripts/lag-lyd.mjs --stemme <id|navn>   lager alle filene som mangler
//   node scripts/lag-lyd.mjs --bare instruksjon,ord,setning,tall   bare noen typer (instruksjon, ord, setning, tall, replikk, tekst)
//   node scripts/lag-lyd.mjs --lyder              prøver også bokstavlydene, til lyd/forsok-bokstavlyder/ (du godkjenner)
//   node scripts/lag-lyd.mjs --overskriv          lager på nytt selv om filen finnes
//   node scripts/lag-lyd.mjs --stemme <navn> --prøve "En setning"   lager lyd/prove.mp3 for å høre stemmen
//   node scripts/lag-lyd.mjs --modell eleven_v3   annen modell (standard: eleven_multilingual_v2)
//
// Nøkkelen skrives aldri ut. Like tekster lages bare én gang og kopieres.

import { createServer } from 'vite';
import { mkdirSync, existsSync, writeFileSync, copyFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => {
  const i = args.indexOf(n);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};
const DRY = flag('--tørr') || flag('--torr');
const ONLY = opt('--bare');
const MODEL = opt('--modell', 'eleven_turbo_v2_5');
const VOICE_ARG = opt('--stemme', 'Sarah');
const FORMAT = 'mp3_22050_32';
const OUT = 'src/lyd';
const OUT_PHONEMES = 'lyd/forsok-bokstavlyder';
// Nøkkelen: fra miljøvariabel, ellers fra filen .elevenlabs.key i prosjektmappen (ignorert av git). Skrives aldri ut.
const KEY = process.env.ELEVENLABS_API_KEY || (existsSync('.elevenlabs.key') ? readFileSync('.elevenlabs.key', 'utf8').trim() : '');

// Appens eget lydregister, lastet gjennom Vite så TypeScript og JSON virker.
const server = await createServer({ configFile: 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' });
const cuesMod = await server.ssrLoadModule('/src/audio/cues.ts');
const libMod = await server.ssrLoadModule('/src/content/library.ts');
await server.close();
await new Promise((r) => setTimeout(r, 100));

const lib = libMod.buildLibrary(libMod.BASE_PACK);
const registry = cuesMod.buildCueRegistry(lib);

// Alt som skal lages: [filnavn, tekst, type]
const jobs = [];
for (const c of registry.values()) {
  if (c.kind === 'bokstavlyd') continue;
  jobs.push({ file: `${c.id}.mp3`, text: c.text, kind: c.kind, dir: OUT });
}
const phonemes = [...registry.values()].filter((c) => c.kind === 'bokstavlyd').map((c) => ({ file: `${c.id}.mp3`, text: prettyPhoneme(c.text), kind: 'bokstavlyd', dir: OUT_PHONEMES, how: c.guidance }));

function prettyPhoneme(say) {
  // Lange lyder skrives lange, korte lyder helt korte, så modellen ikke legger til en vokal.
  return say.length > 1 ? say[0].toUpperCase() + say.slice(1) + say[0] + '.' : say + '.';
}

const onlyKinds = ONLY ? ONLY.split(',').map((k) => k.trim()) : null;
let selected = onlyKinds ? jobs.filter((j) => onlyKinds.includes(j.kind)) : jobs;
if (flag('--lyder')) selected = [...selected, ...phonemes];

// Like tekster lages bare én gang.
const byText = new Map();
for (const j of selected) {
  const k = `${j.dir}|${j.text}`;
  if (!byText.has(k)) byText.set(k, { ...j, copies: [] });
  else byText.get(k).copies.push(j);
}
const unique = [...byText.values()];
const missing = unique.filter((u) => flag('--overskriv') || !existsSync(join(u.dir, u.file)));
const chars = missing.reduce((n, u) => n + u.text.length, 0);

const perKind = {};
for (const u of unique) perKind[u.kind] = (perKind[u.kind] ?? 0) + 1 + u.copies.length;
console.log(`Lydfiler i alt: ${selected.length} (${unique.length} ulike tekster). Per type: ${Object.entries(perKind).map(([k, n]) => `${k} ${n}`).join(', ')}.`);
console.log(`Mangler: ${missing.length} ulike tekster, ${chars} tegn (= omtrent ${chars} ElevenLabs-credits med ${MODEL}).`);

if (DRY) {
  for (const u of missing.slice(0, 12)) console.log(`  ${u.file}  «${u.text}»${u.copies.length ? ` (+${u.copies.length} kopier)` : ''}`);
  if (missing.length > 12) console.log(`  … og ${missing.length - 12} til`);
  process.exit(0);
}

if (flag('--godkjenn')) {
  // Kopierer godkjente bokstavlyder fra forsøksmappen inn i appen: --godkjenn s,m,i  eller  --godkjenn alle
  const want = opt('--godkjenn', '');
  const files = (await import('node:fs')).readdirSync(OUT_PHONEMES).filter((f) => f.endsWith('.mp3'));
  const chosen = want === 'alle' ? files : want.split(',').map((x) => `lyd-${x.trim()}.mp3`).filter((f) => files.includes(f));
  for (const f of chosen) copyFileSync(join(OUT_PHONEMES, f), join(OUT, f));
  console.log(`Godkjent og lagt i ${OUT}/: ${chosen.map((f) => f.replace(/^lyd-|\.mp3$/g, '')).join(', ') || 'ingen'}`);
  process.exit(0);
}

if (!KEY) {
  console.error('Mangler nøkkel. Legg den i filen .elevenlabs.key i prosjektmappen, eller sett $env:ELEVENLABS_API_KEY.');
  process.exit(1);
}

const api = async (path, init = {}) => {
  const res = await fetch(`https://api.elevenlabs.io/v1${path}`, { ...init, headers: { 'xi-api-key': KEY, ...(init.headers ?? {}) } });
  return res;
};

if (flag('--norsk')) {
  // Norske stemmer i fellesbiblioteket, de mest brukte først.
  const res = await api('/shared-voices?language=no&page_size=30&sort=usage_character_count_1y');
  const data = await res.json();
  const all = (data.voices ?? []).filter((v) => (v.language ?? '').toLowerCase().startsWith('no'));
  const list = all.filter((v) => v.free_users_allowed !== false);
  console.log(`${all.length} norske stemmer, ${list.length} av dem kan brukes på gratisplanen:`);
  if (!list.length) console.log('Fant ingen norske stemmer i biblioteket (svar: ' + JSON.stringify(data).slice(0, 200) + ')');
  for (const v of list) {
    console.log(`${v.name}  [${v.gender ?? ''} ${v.age ?? ''} ${v.accent ?? ''} ${v.use_case ?? ''}]  ${(v.description ?? '').slice(0, 90)}`.replace(/\s+/g, ' '));
    console.log(`    legg til: node scripts/lag-lyd.mjs --legg-til ${v.public_owner_id}/${v.voice_id} "${v.name}"`);
  }
  process.exit(0);
}

if (flag('--legg-til')) {
  const [owner, id] = opt('--legg-til', '').split('/');
  const name = args[args.indexOf('--legg-til') + 2] ?? 'Norsk stemme';
  const res = await api(`/voices/add/${owner}/${id}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ new_name: name }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`Kunne ikke legge til stemmen (${res.status}): ${JSON.stringify(data).slice(0, 200)}`);
    process.exit(1);
  }
  console.log(`Lagt til som «${name}» (${data.voice_id ?? id}). Kjør nå: node scripts/lag-lyd.mjs --stemme "${name}" ...`);
  process.exit(0);
}

if (flag('--stemmer')) {
  const res = await api('/voices');
  const data = await res.json();
  for (const v of data.voices ?? []) console.log(`${v.voice_id}  ${v.name}  (${v.labels?.language ?? ''} ${v.labels?.accent ?? ''} ${v.labels?.gender ?? ''} ${v.category ?? ''})`.replace(/\s+/g, ' '));
  process.exit(0);
}

// Finn stemmen: ID direkte, ellers navn blant kontoens stemmer.
let voiceId = VOICE_ARG;
if (!/^[A-Za-z0-9]{15,}$/.test(VOICE_ARG)) {
  const res = await api('/voices');
  const data = await res.json();
  const wanted = VOICE_ARG.toLowerCase();
  const voices = data.voices ?? [];
  const hit = voices.find((v) => v.name.toLowerCase() === wanted) ?? voices.find((v) => v.name.toLowerCase().startsWith(wanted));
  if (!hit) {
    console.error(`Fant ingen stemme som heter «${VOICE_ARG}». Kjør med --stemmer for å se listen.`);
    process.exit(1);
  }
  voiceId = hit.voice_id;
  console.log(`Stemme: ${hit.name}`);
}

const PROVE = opt('--prøve') ?? opt('--prove');

const settings = MODEL.startsWith('eleven_v3') ? { stability: 0.5 } : { stability: 0.5, similarity_boost: 0.8, style: 0.25, use_speaker_boost: true };

async function synth(text) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await api(`/text-to-speech/${voiceId}?output_format=${FORMAT}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      // Bare turbo/flash v2.5 kan tvinges til norsk. Uten dette gjetter modellen språk, og bokmål blir ofte dansk.
      body: JSON.stringify({ text, model_id: MODEL, voice_settings: settings, ...(/v2_5/.test(MODEL) ? { language_code: 'no' } : {}) }),
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    const body = await res.text().catch(() => '');
    if (res.status === 429 && attempt < 4) {
      await new Promise((r) => setTimeout(r, 4000 * attempt));
      continue;
    }
    throw new Error(`ElevenLabs svarte ${res.status}: ${body.slice(0, 200)}`);
  }
}

mkdirSync(OUT, { recursive: true });
mkdirSync(OUT_PHONEMES, { recursive: true });

if (PROVE) {
  const mp3 = await synth(PROVE);
  const navn = `lyd/prove-${VOICE_ARG.replace(/[^A-Za-z0-9æøåÆØÅ-]+/g, '-')}.mp3`;
  writeFileSync(navn, mp3);
  console.log(`Prøve laget: ${navn} (${(mp3.length / 1024).toFixed(0)} kB, ${PROVE.length} tegn)`);
  process.exit(0);
}

let done = 0;
let bytes = 0;
for (const u of missing) {
  const target = join(u.dir, u.file);
  try {
    const mp3 = await synth(u.text);
    writeFileSync(target, mp3);
    for (const c of u.copies) copyFileSync(target, join(c.dir, c.file));
    done++;
    bytes += mp3.length * (1 + u.copies.length);
    console.log(`${done}/${missing.length}  ${u.file}  «${u.text}»${u.copies.length ? ` (+${u.copies.length})` : ''}`);
  } catch (e) {
    console.error(`Feil på ${u.file}: ${e.message}`);
  }
  await new Promise((r) => setTimeout(r, 250));
}
console.log(`Ferdig. ${done} tekster laget, ${(bytes / 1024).toFixed(0)} kB. Filene ligger i ${OUT}/${flag('--lyder') ? ` og ${OUT_PHONEMES}/` : ''}.`);
if (flag('--lyder')) console.log(`Lytt gjennom ${OUT_PHONEMES}/. De som høres riktige ut, kopierer du til ${OUT}/ med samme filnavn.`);
