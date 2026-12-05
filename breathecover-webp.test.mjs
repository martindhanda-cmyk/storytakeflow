import { readFileSync, statSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
// The BREATHE player cover (78e1ae7cd80aa280) is displayed at most 610 CSS px
// wide (.music-cover / .custom-cover), like every other catalogue cover, so it
// ships at the site's 1024px catalogue standard — not the 1600px / 294KB
// original that every page's player data used to pull down.
const pages = ['index.html','404.html','custom-songs/index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
let all = '';
for (const f of pages) all += readFileSync(f, 'utf8');
check((all.match(/78e1ae7cd80aa280\.webp/g) || []).length === 18, 'BREATHE cover must be referenced as WebP 18 times across the 9 pages');
const p = 'assets/embedded/78e1ae7cd80aa280.webp';
const st = statSync(p);
check(st.size < 120000, 'BREATHE cover WebP must be under 120KB at 1024px, got ' + st.size);
const buf = readFileSync(p);
check(buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP', p + ' is a real WebP');
// WebP dimension read: lossy VP8 frame header — start code 9d 01 2a at bytes
// 23-25, then 14-bit width/height at bytes 26/28.
check(buf.toString('ascii', 12, 16) === 'VP8 ', p + ' uses the lossy WebP container');
check(buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a, p + ' carries the VP8 start code');
const w = (buf[26] | (buf[27] << 8)) & 0x3fff;
const h = (buf[28] | (buf[29] << 8)) & 0x3fff;
check(w === 1024 && h === 1024, 'BREATHE cover must be 1024x1024, got ' + w + 'x' + h);
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
