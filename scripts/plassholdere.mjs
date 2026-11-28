// Lager midlertidige plassholderbilder for å prøve den malte modusen uten ekte illustrasjoner.
// Kjør: node scripts/plassholdere.mjs  (og slett filene etterpå: node scripts/plassholdere.mjs slett)
import { writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const DIR = 'src/illustrasjoner/';
const FILES = ['kart.png', 'luther-noekkel.png', 'luther-sitter.png', 'bakgrunn-hage.png', 'slange.png'];

if (process.argv[2] === 'slett') {
  for (const f of FILES) if (existsSync(DIR + f)) unlinkSync(DIR + f);
  console.log('Plassholdere slettet.');
  process.exit(0);
}

function crc32(buf) { let c, crc = 0xffffffff; for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return (crc ^ 0xffffffff) >>> 0; }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); }
function png(w, h, fn) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; for (let x = 0; x < w; x++) { const [r, g, b, a] = fn(x / w, y / h); const o = y * (w * 4 + 1) + 1 + x * 4; raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = a; } }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const areas = { hage: [12, 72], hus: [30, 60], mat: [50, 66], klinikk: [70, 56], skog: [84, 40], park: [88, 20] };
writeFileSync(DIR + 'kart.png', png(768, 512, (u, v) => {
  for (const [, [ax, ay]] of Object.entries(areas)) { const d = Math.hypot((u * 100 - ax) * 1.5, v * 100 - ay); if (d < 4) return [181, 83, 47, 255]; if (d < 5) return [58, 42, 30, 255]; }
  if (v < 0.15) return [200, 225, 240, 255];
  if (v > 0.88) return [120, 170, 110, 255];
  const band = Math.floor(v * 10) % 2 ? 150 : 170;
  return [band - 20, band + 40, 100, 255];
}));
const blob = (col) => png(256, 256, (u, v) => { const d = Math.hypot(u - 0.5, v - 0.55); return d < 0.42 ? [...col, 255] : [0, 0, 0, 0]; });
writeFileSync(DIR + 'luther-noekkel.png', blob([201, 119, 58]));
writeFileSync(DIR + 'luther-sitter.png', blob([160, 100, 50]));
writeFileSync(DIR + 'slange.png', png(300, 120, (u, v) => (Math.abs(v - 0.5 - Math.sin(u * 9) * 0.25) < 0.12 ? [79, 138, 75, 255] : [0, 0, 0, 0])));
writeFileSync(DIR + 'bakgrunn-hage.png', png(768, 512, (u, v) => (v > 0.66 ? [141, 186, 106, 255] : v > 0.6 ? [180, 200, 150, 255] : [245, 236, 218, 255])));
console.log('Plassholdere laget:', FILES.join(', '));
