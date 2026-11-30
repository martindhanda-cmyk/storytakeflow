import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const pages = ['index.html','404.html','custom-songs/index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
for (const f of pages) {
  const t = readFileSync(f,'utf8');
  const og = t.match(/<meta property="og:image" content="([^"]+)">/);
  const ty = t.match(/<meta property="og:image:type" content="([^"]+)">/);
  check(og && og[1].endsWith('.jpg'), f+' og:image is a JPEG file');
  check(ty && ty[1] === 'image/jpeg', f+' og:image:type is image/jpeg matching the .jpg card');
  check(t.indexOf('og:image:type') > t.indexOf('og:image"'), f+' og:image:type follows og:image');
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
