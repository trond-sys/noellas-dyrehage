// Henter egne opptak ut av en sikkerhetskopi og legger dem i src/lyd/, så de blir
// en del av appen (og går foran de innebygde Jessica-filene).
//   node scripts/opptak-fra-kopi.mjs "C:\sti\til\dyrehagen-sikkerhetskopi-2026-11-29.json"
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

const file = process.argv[2];
if (!file) {
  console.error('Oppgi sikkerhetskopien: node scripts/opptak-fra-kopi.mjs <fil.json>');
  process.exit(1);
}
const backup = JSON.parse(readFileSync(file, 'utf8'));
if (backup.kind !== 'noellas-dyrehage-sikkerhetskopi') {
  console.error('Filen er ikke en sikkerhetskopi fra appen.');
  process.exit(1);
}
const EXT = { 'audio/mp4': 'm4a', 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/wav': 'wav' };
let n = 0;
for (const r of backup.recordings ?? []) {
  const mime = (r.mime || '').split(';')[0];
  const ext = EXT[mime] ?? 'webm';
  const data = r.dataUrl.split(',')[1];
  const target = join('src/lyd', `${r.cueId}.${ext}`);
  writeFileSync(target, Buffer.from(data, 'base64'));
  // Fjern den innebygde filen med samme ID, så opptaket vinner også i bygget.
  for (const old of ['mp3', 'm4a', 'webm', 'ogg']) {
    const p = join('src/lyd', `${r.cueId}.${old}`);
    if (old !== ext && existsSync(p)) unlinkSync(p);
  }
  n++;
}
console.log(`${n} opptak lagt i src/lyd/. Bygg appen på nytt (npm run build) for at de skal bli med.`);
