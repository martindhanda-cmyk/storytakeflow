import { readFileSync, statSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const pages = ['index.html','404.html','custom-songs/index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
for (const f of pages) {
  const t = readFileSync(f,'utf8');
  check(!t.includes('de0e70c954329443.png'), f+' still references the 481KB PNG brand mark');
  check((t.match(/de0e70c954329443-288\.webp/g)||[]).length === 2, f+' must reference the WebP brand mark twice (header + footer)');
}
const st = statSync('assets/embedded/de0e70c954329443-288.webp');
check(st.size < 60000, 'WebP brand mark must be under 60KB, got '+st.size);
const buf = readFileSync('assets/embedded/de0e70c954329443-288.webp');
check(buf.toString('ascii',0,4) === 'RIFF' && buf.toString('ascii',8,12) === 'WEBP', 'brand mark file is a real WebP');
check(buf.readUInt16LE(26) === 288 && buf.readUInt16LE(28) === 288, 'brand mark is 288x288');
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
