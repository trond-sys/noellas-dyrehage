// Lager lydfilene appen spiller. Filene legges i src/lyd/ og blir en del av appen
// (virker uten nett). Appen plukker dem opp av seg selv. To motorer:
//
//   ElevenLabs (standard)   nøkkel i .elevenlabs.key (eller $env:ELEVENLABS_API_KEY)
//   Azure (--motor azure)   nøkkel i .azure-speech.key og region i .azure-speech.region
//                           (eller $env:AZURE_SPEECH_KEY / $env:AZURE_SPEECH_REGION, standard westeurope)
//                           Innfødte norske stemmer: Pernille, Finn, Iselin.
//
//   node scripts/lag-lyd.mjs --tørr               viser hva som lages og hvor mange tegn det koster
//   node scripts/lag-lyd.mjs --stemmer            lister stemmene (kontoen din / norske Azure-stemmer)
//   node scripts/lag-lyd.mjs --stemme <navn> --prøve "En setning"   lager lyd/prove-<navn>.mp3 for å høre stemmen
//   node scripts/lag-lyd.mjs --stemme <navn>      lager alle filene som mangler
//   node scripts/lag-lyd.mjs --bare instruksjon,ord,setning,tall   bare noen typer (instruksjon, ord, setning, tall, tekst)
//   node scripts/lag-lyd.mjs --lyder              prøver også bokstavlydene, til lyd/forsok-bokstavlyder/ (du godkjenner)
//   node scripts/lag-lyd.mjs --godkjenn s,m,i     legger godkjente bokstavlyder i appen (eller: --godkjenn alle)
//   node scripts/lag-lyd.mjs --overskriv          lager på nytt selv om filen finnes
//   node scripts/lag-lyd.mjs --motor azure --stil narrator   stil for stemmer som har det (Harper: narrator, audiobook)
//   node scripts/lag-lyd.mjs --modell eleven_v3   annen ElevenLabs-modell (standard: eleven_turbo_v2_5, kan tvinges til norsk)
//   node scripts/lag-lyd.mjs --norsk              ElevenLabs: finner norske stemmer i Voice Library (krever betalt plan å bruke)
//   node scripts/lag-lyd.mjs --legg-til <eier>/<stemme-id> [navn]   ElevenLabs: legger en av dem til på kontoen
//
// Nøkler skrives aldri ut. Like tekster lages bare én gang og kopieres.

import { createServer } from 'vite';
import { mkdirSync, existsSync, writeFileSync, copyFileSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => {
  const i = args.indexOf(n);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};
// Plukker ut selve nøkkelen selv om hele «Keys and Endpoint»-siden ble limt inn. Skrives aldri ut.
const pickKey = (text) => (text.match(/[A-Za-z0-9_]{24,}/) ?? [''])[0];
const readKey = (file) => (existsSync(file) ? pickKey(readFileSync(file, 'utf8')) : '');

const DRY = flag('--tørr') || flag('--torr');
const ONLY = opt('--bare');
const OUT = 'src/lyd';
const OUT_PHONEMES = 'lyd/forsok-bokstavlyder';
const PROVE = opt('--prøve') ?? opt('--prove');

// Motor: --motor azure|elevenlabs. Uten valg: Azure hvis bare Azure-nøkkelen finnes, ellers ElevenLabs.
const ELEVEN_KEY = pickKey(process.env.ELEVENLABS_API_KEY ?? '') || readKey('.elevenlabs.key');
const AZURE_KEY = pickKey(process.env.AZURE_SPEECH_KEY ?? '') || readKey('.azure-speech.key');
const AZURE_REGION = (opt('--region') || process.env.AZURE_SPEECH_REGION || (existsSync('.azure-speech.region') ? readFileSync('.azure-speech.region', 'utf8') : '') || 'westeurope').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
const ENGINE = opt('--motor', AZURE_KEY && !ELEVEN_KEY ? 'azure' : 'elevenlabs');
const AZURE = ENGINE === 'azure';

const MODEL = opt('--modell', 'eleven_turbo_v2_5');
const VOICE_ARG = opt('--stemme', AZURE ? 'Pernille' : 'Sarah');
const ELEVEN_FORMAT = 'mp3_22050_32';
const AZURE_FORMAT = 'audio-24khz-48kbitrate-mono-mp3';
/** Litt roligere tempo enn standard, siden det er en femåring som hører. */
const AZURE_RATE = opt('--tempo', '-6%');
/** Valgfri stil for stemmer som har det (Harper: narrator, audiobook; Grant: educational). */
const AZURE_STYLE = opt('--stil', '');

// Appens eget lydregister, lastet gjennom Vite så TypeScript og JSON virker.
const server = await createServer({ configFile: 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' });
const cuesMod = await server.ssrLoadModule('/src/audio/cues.ts');
const libMod = await server.ssrLoadModule('/src/content/library.ts');
await server.close();
await new Promise((r) => setTimeout(r, 100));

const lib = libMod.buildLibrary(libMod.BASE_PACK);
const registry = cuesMod.buildCueRegistry(lib);

/** Norske bokstavlyder som IPA, til Azure sitt <phoneme>-element. Lange lyder er merket lange. */
const IPA = {
  a: 'ɑː', b: 'b', d: 'd', e: 'eː', f: 'fː', g: 'ɡ', h: 'h', i: 'iː', j: 'jː', k: 'k', l: 'lː', m: 'mː', n: 'nː',
  o: 'uː', p: 'p', r: 'rː', s: 'sː', t: 't', u: 'ʉː', v: 'vː', y: 'yː', æ: 'æː', ø: 'øː', å: 'oː',
};

// Alt som skal lages: [filnavn, tekst, type]
const jobs = [];
for (const c of registry.values()) {
  if (c.kind === 'bokstavlyd') continue;
  jobs.push({ file: `${c.id}.mp3`, text: c.text, kind: c.kind, dir: OUT });
}
const phonemes = [...registry.values()]
  .filter((c) => c.kind === 'bokstavlyd')
  .map((c) => {
    const letter = c.id.slice(4).split('-')[0];
    return { file: `${c.id}.mp3`, text: prettyPhoneme(c.text), ipa: IPA[letter], kind: 'bokstavlyd', dir: OUT_PHONEMES, how: c.guidance };
  });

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
  const k = `${j.dir}|${j.ipa ?? ''}|${j.text}`;
  if (!byText.has(k)) byText.set(k, { ...j, copies: [] });
  else byText.get(k).copies.push(j);
}
const unique = [...byText.values()];
const missing = unique.filter((u) => flag('--overskriv') || !existsSync(join(u.dir, u.file)));
const chars = missing.reduce((n, u) => n + u.text.length, 0);

const perKind = {};
for (const u of unique) perKind[u.kind] = (perKind[u.kind] ?? 0) + 1 + u.copies.length;
console.log(`Motor: ${AZURE ? `Azure (${AZURE_REGION})` : `ElevenLabs (${MODEL})`}. Lydfiler i alt: ${selected.length} (${unique.length} ulike tekster). Per type: ${Object.entries(perKind).map(([k, n]) => `${k} ${n}`).join(', ')}.`);
console.log(`Mangler: ${missing.length} ulike tekster, ${chars} tegn${AZURE ? ' (Azure gratisnivå: 500 000 tegn i måneden)' : ` (= omtrent ${/v2_5/.test(MODEL) ? Math.ceil(chars / 2) : chars} ElevenLabs-credits)`}.`);

if (DRY) {
  for (const u of missing.slice(0, 12)) console.log(`  ${u.file}  «${u.text}»${u.ipa ? ` [${u.ipa}]` : ''}${u.copies.length ? ` (+${u.copies.length} kopier)` : ''}`);
  if (missing.length > 12) console.log(`  … og ${missing.length - 12} til`);
  process.exit(0);
}

if (flag('--godkjenn')) {
  // Kopierer godkjente bokstavlyder fra forsøksmappen inn i appen: --godkjenn s,m,i  eller  --godkjenn alle
  const want = opt('--godkjenn', '');
  const files = readdirSync(OUT_PHONEMES).filter((f) => f.endsWith('.mp3'));
  const chosen = want === 'alle' ? files : want.split(',').map((x) => `lyd-${x.trim()}.mp3`).filter((f) => files.includes(f));
  for (const f of chosen) copyFileSync(join(OUT_PHONEMES, f), join(OUT, f));
  console.log(`Godkjent og lagt i ${OUT}/: ${chosen.map((f) => f.replace(/^lyd-|\.mp3$/g, '')).join(', ') || 'ingen'}`);
  process.exit(0);
}

// ---------------------------------------------------------------- Azure
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function azureFetch(path, init = {}) {
  return fetch(`https://${AZURE_REGION}.tts.speech.microsoft.com/cognitiveservices${path}`, { ...init, headers: { 'Ocp-Apim-Subscription-Key': AZURE_KEY, ...(init.headers ?? {}) } });
}

function azureVoiceName(arg) {
  // Fullt navn (nb-NO-…, med kolon for nyere modeller) brukes som det er; ellers kort navn som Pernille.
  if (/^nb-NO-/i.test(arg) || arg.includes(':')) return arg;
  const name = arg.charAt(0).toUpperCase() + arg.slice(1).toLowerCase();
  return `nb-NO-${name}Neural`;
}

/** SSML for en vanlig tekst, eller for en bokstavlyd med IPA hvis ipa er satt. */
function ssml(text, voice, ipa) {
  let inner = ipa ? `<phoneme alphabet="ipa" ph="${esc(ipa)}">${esc(text.replace(/\.$/, ''))}</phoneme>` : `<prosody rate="${AZURE_RATE}">${esc(text)}</prosody>`;
  if (AZURE_STYLE && !ipa) inner = `<mstts:express-as style="${esc(AZURE_STYLE)}">${inner}</mstts:express-as>`;
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="http://www.w3.org/2001/mstts" xml:lang="nb-NO"><voice name="${voice}">${inner}</voice></speak>`;
}

async function azureSynth(text, ipa) {
  const voice = azureVoiceName(VOICE_ARG);
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await azureFetch('/v1', {
      method: 'POST',
      headers: { 'content-type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': AZURE_FORMAT, 'User-Agent': 'noellas-dyrehage' },
      body: ssml(text, voice, ipa),
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    const body = await res.text().catch(() => '');
    if (res.status === 429 && attempt < 4) {
      await new Promise((r) => setTimeout(r, 6000 * attempt));
      continue;
    }
    throw new Error(`Azure svarte ${res.status}: ${body.slice(0, 200) || res.statusText}`);
  }
}

// ---------------------------------------------------------------- ElevenLabs
async function elevenFetch(path, init = {}) {
  return fetch(`https://api.elevenlabs.io/v1${path}`, { ...init, headers: { 'xi-api-key': ELEVEN_KEY, ...(init.headers ?? {}) } });
}

let elevenVoiceId = VOICE_ARG;
const elevenSettings = MODEL.startsWith('eleven_v3') ? { stability: 0.5 } : { stability: 0.5, similarity_boost: 0.8, style: 0.25, use_speaker_boost: true };

async function elevenSynth(text) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await elevenFetch(`/text-to-speech/${elevenVoiceId}?output_format=${ELEVEN_FORMAT}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      // Bare turbo/flash v2.5 kan tvinges til norsk. Uten dette gjetter modellen språk, og bokmål blir ofte dansk.
      body: JSON.stringify({ text, model_id: MODEL, voice_settings: elevenSettings, ...(/v2_5/.test(MODEL) ? { language_code: 'no' } : {}) }),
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

// ---------------------------------------------------------------- Oppstart per motor
if (AZURE) {
  if (!AZURE_KEY) {
    console.error('Mangler Azure-nøkkel. Legg den i filen .azure-speech.key i prosjektmappen (og regionen i .azure-speech.region), eller sett $env:AZURE_SPEECH_KEY.');
    process.exit(1);
  }
  if (flag('--norsk') || flag('--legg-til')) {
    console.error('--norsk og --legg-til gjelder bare ElevenLabs. Azure har de norske stemmene Pernille, Finn og Iselin innebygd.');
    process.exit(1);
  }
  if (flag('--stemmer')) {
    const res = await azureFetch('/voices/list');
    if (!res.ok) {
      console.error(`Azure svarte ${res.status}. Sjekk nøkkel og region (${AZURE_REGION}).`);
      process.exit(1);
    }
    const voices = (await res.json()).filter((v) => v.Locale === 'nb-NO');
    for (const v of voices) console.log(`${v.ShortName}  ${v.LocalName}  (${v.Gender}, ${v.VoiceType}${v.StyleList?.length ? `, stiler: ${v.StyleList.join(', ')}` : ''})`);
    process.exit(0);
  }
  console.log(`Stemme: ${azureVoiceName(VOICE_ARG)}`);
} else {
  if (!ELEVEN_KEY) {
    console.error('Mangler ElevenLabs-nøkkel. Legg den i filen .elevenlabs.key i prosjektmappen, eller sett $env:ELEVENLABS_API_KEY. (Azure: --motor azure.)');
    process.exit(1);
  }
  if (flag('--norsk')) {
    // Norske stemmer i fellesbiblioteket, de mest brukte først.
    const res = await elevenFetch('/shared-voices?language=no&page_size=30&sort=usage_character_count_1y');
    const data = await res.json();
    const all = (data.voices ?? []).filter((v) => (v.language ?? '').toLowerCase().startsWith('no'));
    const list = all.filter((v) => v.free_users_allowed !== false);
    console.log(`${all.length} norske stemmer, ${list.length} av dem kan legges til på gratisplanen (men brukes via API bare på betalt plan):`);
    for (const v of list) {
      console.log(`${v.name}  [${v.gender ?? ''} ${v.age ?? ''} ${v.accent ?? ''} ${v.use_case ?? ''}]  ${(v.description ?? '').slice(0, 90)}`.replace(/\s+/g, ' '));
      console.log(`    legg til: node scripts/lag-lyd.mjs --legg-til ${v.public_owner_id}/${v.voice_id} "${v.name}"`);
    }
    process.exit(0);
  }
  if (flag('--legg-til')) {
    const [owner, id] = opt('--legg-til', '').split('/');
    const name = args[args.indexOf('--legg-til') + 2] ?? 'Norsk stemme';
    const res = await elevenFetch(`/voices/add/${owner}/${id}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ new_name: name }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error(`Kunne ikke legge til stemmen (${res.status}): ${JSON.stringify(data).slice(0, 200)}`);
      process.exit(1);
    }
    console.log(`Lagt til som «${name}» (${data.voice_id ?? id}). Kjør nå: node scripts/lag-lyd.mjs --stemme "${name}" ...`);
    process.exit(0);
  }
  if (flag('--stemmer')) {
    const res = await elevenFetch('/voices');
    const data = await res.json();
    for (const v of data.voices ?? []) console.log(`${v.voice_id}  ${v.name}  (${v.labels?.language ?? ''} ${v.labels?.accent ?? ''} ${v.labels?.gender ?? ''} ${v.category ?? ''})`.replace(/\s+/g, ' '));
    process.exit(0);
  }
  // Finn stemmen: ID direkte, ellers navn blant kontoens stemmer.
  if (!/^[A-Za-z0-9]{15,}$/.test(VOICE_ARG)) {
    const res = await elevenFetch('/voices');
    const data = await res.json();
    const wanted = VOICE_ARG.toLowerCase();
    const voices = data.voices ?? [];
    const hit = voices.find((v) => v.name.toLowerCase() === wanted) ?? voices.find((v) => v.name.toLowerCase().startsWith(wanted));
    if (!hit) {
      console.error(`Fant ingen stemme som heter «${VOICE_ARG}». Kjør med --stemmer for å se listen.`);
      process.exit(1);
    }
    elevenVoiceId = hit.voice_id;
    console.log(`Stemme: ${hit.name}`);
  }
}

const synth = (text, ipa) => (AZURE ? azureSynth(text, ipa) : elevenSynth(text));
// Azure sitt gratisnivå tar imot omtrent 20 kall i minuttet.
const PAUSE = AZURE ? 3200 : 250;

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
    const mp3 = await synth(u.text, u.ipa);
    writeFileSync(target, mp3);
    for (const c of u.copies) copyFileSync(target, join(c.dir, c.file));
    done++;
    bytes += mp3.length * (1 + u.copies.length);
    console.log(`${done}/${missing.length}  ${u.file}  «${u.text}»${u.copies.length ? ` (+${u.copies.length})` : ''}`);
  } catch (e) {
    console.error(`Feil på ${u.file}: ${e.message}`);
  }
  await new Promise((r) => setTimeout(r, PAUSE));
}
console.log(`Ferdig. ${done} tekster laget, ${(bytes / 1024).toFixed(0)} kB. Filene ligger i ${OUT}/${flag('--lyder') ? ` og ${OUT_PHONEMES}/` : ''}.`);
if (flag('--lyder')) console.log(`Lytt gjennom ${OUT_PHONEMES}/ (lyd/bokstavlyder.html i utviklingsserveren). Godkjenn med --godkjenn s,m,i.`);
