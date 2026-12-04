import { readFileSync, statSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const books = [
  ['the-river-remembers', 640, 960],
  ['the-urgency-of-jesus-warning-on-hell', 640, 1024],
  ['the-night-jesus-was-born', 640, 640],
];
for (const f of ['index.html', '404.html']) {
  const t = readFileSync(f, 'utf8');
  for (const [slug] of books) {
    check(!t.includes(`/assets/${slug}.jpg`), f + ' still references the JPG book cover ' + slug);
    check((t.match(new RegExp(slug + '-640\\.webp', 'g')) || []).length === 1, f + ' must reference the WebP book cover once: ' + slug);
  }
}
let total = 0;
for (const [slug, w, h] of books) {
  const p = `assets/${slug}-640.webp`;
  const st = statSync(p); total += st.size;
  const buf = readFileSync(p);
  check(buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP', p + ' is a real WebP');
  check((buf.readUInt16LE(26) & 0x3fff) === w && (buf.readUInt16LE(28) & 0x3fff) === h, p + ` is ${w}x${h}`);
  check(statSync(`assets/${slug}.jpg`).size > 100000, 'original JPG kept in place: ' + slug);
}
check(total < 250000, 'combined WebP book covers must be under 250KB, got ' + total);
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
