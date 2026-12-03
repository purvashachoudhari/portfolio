/* Builds every favicon from one master SVG: a white Archivo Black "P" on a black rounded square
   (Figma "Favicon options", option A). Re-run with: node scripts/make-favicon.mjs

   The P is drawn as a <path> (no <text>: a favicon can't load web fonts), traced from the Archivo Black font file
   with opentype.js and centred on its glyph bounding box. */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import opentype from "opentype.js";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const require = createRequire(import.meta.url);
const OUT = new URL("../public/", import.meta.url);
const out = (name) => new URL(name, OUT);

const SIZE = 64;          // viewBox 0 0 64 64
const RADIUS = 14;        // corner radius of the black square
const CAP = 30;           // cap height of the P, ≈ 47% of the square
const NUDGE = { x: 0, y: 0 };   // optical correction on top of the bounding-box centre, in px

/* ---------- the P, as a path ---------- */
const fontFile = require.resolve("@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff");
const buf = readFileSync(fontFile);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const glyph = font.charToGlyph("P");

/* scale so the P's outline is CAP px tall, then centre its bounding box in the square */
const box = glyph.getBoundingBox();                 // font units, y up
const fontSize = (CAP / (box.y2 - box.y1)) * font.unitsPerEm;
const k = fontSize / font.unitsPerEm;
const w = (box.x2 - box.x1) * k;
const x = (SIZE - w) / 2 - box.x1 * k + NUDGE.x;
const y = (SIZE + CAP) / 2 + box.y1 * k + NUDGE.y;  // baseline, so the glyph's top and bottom sit CAP apart, centred
const d = glyph.getPath(x, y, fontSize).toPathData(2);

const svg = (rx) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}">` +
  `<rect width="${SIZE}" height="${SIZE}" rx="${rx}" fill="#000"/>` +
  `<path d="${d}" fill="#FFF"/></svg>\n`;

const master = svg(RADIUS);
writeFileSync(out("favicon.svg"), master);

/* ---------- PNGs ---------- */
const png = (src, size) => sharp(Buffer.from(src), { density: (72 * size) / SIZE * 4 })
  .resize(size, size).png({ compressionLevel: 9 }).toBuffer();

const sizes = {
  "favicon-16.png": [master, 16],
  "favicon-32.png": [master, 32],
  "apple-touch-icon.png": [svg(0), 180],   // full square: iOS rounds the corners itself
  "icon-192.png": [master, 192],
  "icon-512.png": [master, 512]
};
const made = {};
for (const [name, [src, size]] of Object.entries(sizes)) {
  made[name] = await png(src, size);
  writeFileSync(out(name), made[name]);
}

/* ---------- favicon.ico (16 + 32), for older browsers ---------- */
writeFileSync(out("favicon.ico"), await pngToIco([made["favicon-16.png"], made["favicon-32.png"]]));

console.log(`favicon: P ${w.toFixed(1)}×${CAP}px in ${SIZE}×${SIZE}; wrote favicon.svg, ${Object.keys(sizes).join(", ")}, favicon.ico`);
