import { readFileSync, statSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const pages = ['index.html', '404.html', 'custom-songs/index.html', 'lyrics/index.html', 'lyrics/breathe/index.html', 'lyrics/excellent/index.html', 'lyrics/keep-walking/index.html', 'lyrics/kuzolunga/index.html', 'lyrics/you-can-do-it/index.html'];
for (const f of pages) {
  const t = readFileSync(f, 'utf8');
  check(!t.includes('/assets/embedded/8d52b9b79421be12.jpg'), f + ' still references the 129KB JPG Undercover Love scene image');
  check((t.match(/8d52b9b79421be12\.webp/g) || []).length === 2, f + ' must reference the WebP scene image twice');
}
const st = statSync('assets/embedded/8d52b9b79421be12.webp');
check(st.size < 80000, 'WebP scene image must be under 80KB, got ' + st.size);
const buf = readFileSync('assets/embedded/8d52b9b79421be12.webp');
check(buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP', 'scene image file is a real WebP');
check((buf.readUInt16LE(26) & 0x3fff) === 1080 && (buf.readUInt16LE(28) & 0x3fff) === 1920, 'scene WebP is 1080x1920');
// The original JPG stays in place (other surfaces may reference it).
check(statSync('assets/embedded/8d52b9b79421be12.jpg').size > 100000, 'original JPG kept in place');
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
