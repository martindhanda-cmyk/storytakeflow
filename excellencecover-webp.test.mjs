import { readFileSync, statSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
// The "Your Excellence" cover (922671c5ad2519a3) is NOT a catalogue-grid cover:
// its only rendered use is the .countdown-cover figure in the release-countdown
// block shared by all 9 pages, where the cover column is 126 CSS px wide
// (92px at the small breakpoint); its other reference is Media Session player
// artwork. It therefore ships at 512px — 4x its widest rendered width — not
// the 1200px / 141.6KB original every page used to pull down.
const pages = ['index.html','404.html','custom-songs/index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
let all = '';
for (const f of pages) all += readFileSync(f, 'utf8');
check((all.match(/922671c5ad2519a3\.webp/g) || []).length === 18, 'Your Excellence cover must be referenced as WebP 18 times across the 9 pages');
const p = 'assets/embedded/922671c5ad2519a3.webp';
const st = statSync(p);
check(st.size < 60000, 'Your Excellence cover WebP must be under 60KB at 512px, got ' + st.size);
const buf = readFileSync(p);
check(buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP', p + ' is a real WebP');
// WebP dimension read: lossy VP8 frame header — start code 9d 01 2a at bytes
// 23-25, then 14-bit width/height at bytes 26/28.
check(buf.toString('ascii', 12, 16) === 'VP8 ', p + ' uses the lossy WebP container');
check(buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a, p + ' carries the VP8 start code');
const w = (buf[26] | (buf[27] << 8)) & 0x3fff;
const h = (buf[28] | (buf[29] << 8)) & 0x3fff;
check(w === 512 && h === 512, 'Your Excellence cover must be 512x512, got ' + w + 'x' + h);
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
