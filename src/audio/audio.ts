import type { Library } from '../content/types';
import { textKey } from './cues';
import type { Cue } from './cues';
import { listRecordings, type Recording } from '../storage/db';

/**
 * Lydregister og avspilling.
 *
 * Regler:
 *  - Bokstavlyder (lyd-*) spilles bare fra ekte opptak. Talesyntese brukes aldri
 *    som erstatning for et fonem. Mangler opptaket, får oppgaven en merket
 *    voksenassistert variant der en voksen sier lyden.
 *  - Ord og setninger spilles fra opptak når det finnes. Ellers brukes norsk
 *    talesyntese for hele ord, og registeret merker dem som «syntetisk».
 *  - Instruksjoner og replikker leses med norsk talesyntese når enheten har en norsk stemme.
 */

export { buildCueRegistry, phonemeGuide, numberWord, textKey, freeTexts } from './cues';
export type { Cue, CueKind } from './cues';

/** Innebygde lydfiler i src/lyd/ (laget av scripts/lag-lyd.mjs). Filnavn = lyd-ID eller tekst-<nøkkel>. */
const bundledFiles = import.meta.glob('../lyd/*.{mp3,m4a,webm,ogg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const bundled = new Map<string, string>();
for (const [path, url] of Object.entries(bundledFiles)) bundled.set(path.split('/').pop()!.replace(/[.](mp3|m4a|webm|ogg)$/i, ''), url);

export function bundledUrl(id: string): string | undefined {
  return bundled.get(id);
}

// ---------------- Avspilling ----------------

const recordingUrls = new Map<string, string>();
let settings: { sound: boolean; speech: boolean; voiceURI?: string } = { sound: true, speech: true };
let userHasInteracted = false;
let current: HTMLAudioElement | null = null;

export function setAudioSettings(s: { sound: boolean; speech: boolean; voiceURI?: string }) {
  settings = { ...s };
}

export function markInteraction() {
  userHasInteracted = true;
}
export function hasInteracted() {
  return userHasInteracted;
}

export async function loadRecordings(lib: Library): Promise<Recording[]> {
  for (const url of recordingUrls.values()) if (url.startsWith('blob:')) URL.revokeObjectURL(url);
  recordingUrls.clear();
  for (const m of lib.media.values()) recordingUrls.set(m.id, m.dataUrl);
  const recs = await listRecordings().catch(() => [] as Recording[]);
  for (const r of recs) recordingUrls.set(r.cueId, URL.createObjectURL(r.blob));
  return recs;
}

/** Finnes det lyd for denne ID-en, enten som eget opptak eller innebygd fil? */
export function hasRecording(cueId: string): boolean {
  return recordingUrls.has(cueId) || bundled.has(cueId);
}

export function recordingSource(cueId: string): 'opptak' | 'innebygd' | undefined {
  if (recordingUrls.has(cueId)) return 'opptak';
  if (bundled.has(cueId)) return 'innebygd';
  return undefined;
}

async function playUrl(url: string): Promise<boolean> {
  const audio = new Audio(url);
  current = audio;
  try {
    await audio.play();
    await new Promise<void>((resolve) => {
      audio.onended = () => resolve();
      audio.onerror = () => resolve();
      audio.onpause = () => resolve();
    });
    return true;
  } catch {
    return false;
  }
}

export function norwegianVoices(): SpeechSynthesisVoice[] {
  if (typeof speechSynthesis === 'undefined') return [];
  return speechSynthesis.getVoices().filter((v) => /^(nb|no|nn)(-|_|$)/i.test(v.lang));
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = norwegianVoices();
  return voices.find((v) => v.voiceURI === settings.voiceURI) ?? voices.find((v) => /nb/i.test(v.lang)) ?? voices[0];
}

export function hasNorwegianVoice(): boolean {
  return Boolean(pickVoice());
}

export function stopAll() {
  if (current) {
    current.pause();
    current = null;
  }
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

function speak(text: string): Promise<'tts' | 'missing'> {
  const voice = pickVoice();
  if (!voice || !settings.speech) return Promise.resolve('missing');
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.9;
    u.pitch = 1.05;
    let done = false;
    const end = () => {
      if (!done) {
        done = true;
        resolve('tts');
      }
    };
    u.onend = end;
    u.onerror = end;
    speechSynthesis.speak(u);
    setTimeout(end, Math.max(2500, text.length * 120));
  });
}

export type PlayOutcome = 'recording' | 'tts' | 'missing' | 'muted';

/** Spiller en lyd fra registeret. Gir beskjed om hva som faktisk ble spilt. */
export async function playCue(cue: Cue | undefined, fallbackText?: string): Promise<PlayOutcome> {
  if (!settings.sound) return 'muted';
  stopAll();
  // Eget opptak først, så innebygd fil, så talesyntese der det er lov.
  const url = cue ? (recordingUrls.get(cue.id) ?? bundled.get(cue.id)) : undefined;
  if (url) return (await playUrl(url)) ? 'recording' : 'missing';
  const textId = fallbackText ? `tekst-${textKey(fallbackText)}` : '';
  const byText = !cue && textId ? (recordingUrls.get(textId) ?? bundled.get(textId)) : undefined;
  if (byText) return (await playUrl(byText)) ? 'recording' : 'missing';
  if (cue && !cue.ttsAllowed) return 'missing';
  const text = cue?.text ?? fallbackText;
  if (!text) return 'missing';
  return speak(text);
}

/** Leser en vilkårlig tekst (replikker, instruksjoner uten egen ID). */
export async function sayText(text: string): Promise<PlayOutcome> {
  if (!settings.sound) return 'muted';
  stopAll();
  const id = `tekst-${textKey(text)}`;
  const url = recordingUrls.get(id) ?? bundled.get(id);
  if (url) return (await playUrl(url)) ? 'recording' : 'missing';
  return speak(text);
}

/** Små lydeffekter laget i nettleseren, uten lydfiler. */
let ctx: AudioContext | null = null;
export function chime(kind: 'riktig' | 'prøv' | 'tapp' | 'fest') {
  if (!settings.sound) return;
  try {
    ctx = ctx ?? new AudioContext();
    const t0 = ctx.currentTime;
    const notes = kind === 'riktig' ? [660, 880] : kind === 'fest' ? [523, 659, 784, 1046] : kind === 'prøv' ? [330, 294] : [520];
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = kind === 'prøv' ? 'sine' : 'triangle';
      o.frequency.value = f;
      const start = t0 + i * (kind === 'tapp' ? 0 : 0.11);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(kind === 'tapp' ? 0.05 : 0.12, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + (kind === 'tapp' ? 0.08 : 0.28));
      o.connect(g).connect(ctx!.destination);
      o.start(start);
      o.stop(start + 0.3);
    });
  } catch {
    // Lydeffekter er pynt. Hvis nettleseren sier nei, går spillet videre uten.
  }
}
