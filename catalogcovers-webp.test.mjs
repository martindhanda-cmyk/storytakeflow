import { readFileSync, statSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const covers = [
  ['2abded05bac304ea', 18],
  ['73ea4cee20d340a4', 9],
  ['9cb8535a5d38ef28', 18],
  ['9dc590d56cabe3d2', 9],
  ['d7ab7a62ecd44f4a', 9],
  ['f1f0e95b3a3b6b8f', 18],
  ['fdb59dfaf87771d6', 18],
];
const pages = ['index.html','404.html','custom-songs/index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
let all = '';
for (const f of pages) all += readFileSync(f, 'utf8');
let total = 0;
for (const [stem, refs] of covers) {
  check(!all.includes(`/assets/embedded/${stem}.jpg`), 'still references the JPG catalogue cover ' + stem);
  check((all.match(new RegExp(stem + '\\.webp', 'g')) || []).length === refs, stem + ' must be referenced as WebP ' + refs + ' times');
  const p = `assets/embedded/${stem}.webp`;
  const st = statSync(p); total += st.size;
  const buf = readFileSync(p);
  check(buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP', p + ' is a real WebP');
  check(statSync(`assets/embedded/${stem}.jpg`).size > 100000, 'original JPG kept in place: ' + stem);
}
check(total < 900000, 'combined WebP catalogue covers must be under 900KB, got ' + total);
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
