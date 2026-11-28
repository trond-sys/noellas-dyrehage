// Lager app-ikonene (PNG) uten ekstra pakker: et enkelt Luther-hode på engfarget bunn.
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const LINE = hex('#3A2A1E'), TAN = hex('#C9773A'), WHITE = hex('#FFFDF8'), BLACK = hex('#2E2724'), PINK = hex('#F2A7A0'), GREEN = hex('#4F8A4B'), BG = hex('#8DBA6A'), PAPER = hex('#F5ECDA');

const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const tri = (a, b, c) => (x, y) => {
  const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
  const d1 = s([x, y], a, b), d2 = s([x, y], b, c), d3 = s([x, y], c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};
const grow = (f, cx, cy, k) => (x, y) => f(cx + (x - cx) / k, cy + (y - cy) / k);

// Lag i 0–1-koordinater, tegnet fra bunn til topp. Hver form får en kontur.
const shapes = [];
const add = (f, col, outline = true) => {
  if (outline) shapes.push([grow(f, 0.5, 0.55, 1.045), LINE]);
  shapes.push([f, col]);
};
add(tri([0.26, 0.5], [0.2, 0.12], [0.44, 0.34]), TAN);
add(tri([0.56, 0.34], [0.78, 0.18], [0.76, 0.52]), TAN);
shapes.push([tri([0.27, 0.45], [0.24, 0.2], [0.4, 0.35]), PINK]);
shapes.push([tri([0.6, 0.36], [0.74, 0.25], [0.73, 0.47]), PINK]);
add(ell(0.5, 0.58, 0.29, 0.26), TAN);
shapes.push([ell(0.5, 0.36, 0.13, 0.05), BLACK]);
shapes.push([(x, y) => y > 0.38 && Math.abs(x - 0.5) < 0.03 + (y - 0.38) * 0.45 && y < 0.82, WHITE]);
add(ell(0.5, 0.7, 0.14, 0.1), WHITE);
add(ell(0.4, 0.55, 0.045, 0.035), WHITE);
add(ell(0.6, 0.55, 0.045, 0.035), WHITE);
shapes.push([ell(0.41, 0.56, 0.018, 0.018), BLACK]);
shapes.push([ell(0.61, 0.56, 0.018, 0.018), BLACK]);
shapes.push([(x, y) => ell(0.4, 0.55, 0.05, 0.04)(x, y) && y < 0.545, TAN]);
shapes.push([(x, y) => ell(0.6, 0.55, 0.05, 0.04)(x, y) && y < 0.545, TAN]);
add(ell(0.5, 0.65, 0.045, 0.028), BLACK, false);
add((x, y) => y > 0.8 && y < 0.92 && Math.abs(x - 0.5) < 0.3 - (y - 0.8) * 0.9, GREEN);

function render(size, pad) {
  const px = Buffer.alloc(size * size * 4);
  const ss = 3;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
        const u = (i + (sx + 0.5) / ss) / size, v = (j + (sy + 0.5) / ss) / size;
        const x = (u - pad) / (1 - 2 * pad), y = (v - pad) / (1 - 2 * pad);
        let col = BG;
        if (ell(0.5, 0.5, 0.47, 0.47)(x, y)) col = PAPER;
        for (const [f, c] of shapes) if (f(x, y)) col = c;
        r += col[0]; g += col[1]; b += col[2];
      }
      const o = (j * size + i) * 4, n = ss * ss;
      px[o] = r / n; px[o + 1] = g / n; px[o + 2] = b / n; px[o + 3] = 255;
    }
  }
  return png(size, px);
}

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4); }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

mkdirSync('public/icons', { recursive: true });
writeFileSync('public/icons/ikon-192.png', render(192, 0.06));
writeFileSync('public/icons/ikon-512.png', render(512, 0.12));
writeFileSync('public/icons/apple-touch-icon.png', render(180, 0.06));
console.log('Ikoner laget.');
