import { readFileSync, statSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const pages = ['index.html','404.html','custom-songs/index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
for (const f of pages) {
  const t = readFileSync(f, 'utf8');
  check(!t.includes('/assets/embedded/b2b441e30da443e0.jpg'), f + ' still references the 351KB JPG Anenyasha cover');
  check((t.match(/b2b441e30da443e0\.webp/g) || []).length === 1, f + ' must reference the WebP Anenyasha cover once');
}
const st = statSync('assets/embedded/b2b441e30da443e0.webp');
check(st.size < 280000, 'WebP Anenyasha cover must be under 280KB, got ' + st.size);
const buf = readFileSync('assets/embedded/b2b441e30da443e0.webp');
check(buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP', 'Anenyasha cover file is a real WebP');
// Original JPG stays in place (other surfaces may reference it).
check(statSync('assets/embedded/b2b441e30da443e0.jpg').size > 300000, 'original JPG kept in place');
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
