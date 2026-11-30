import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const pages = ['index.html','404.html','custom-songs/index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
for (const f of pages) {
  const t = readFileSync(f,'utf8');
  const og = t.match(/<meta property="og:image" content="([^"]+)">/);
  const su = [...t.matchAll(/<meta property="og:image:secure_url" content="([^"]+)">/g)];
  check(og && og[1].startsWith('https://'), f+' og:image is an HTTPS URL');
  check(su.length === 1, f+' declares og:image:secure_url exactly once');
  check(su.length === 1 && og && su[0][1] === og[1], f+' og:image:secure_url mirrors og:image exactly');
  check(t.indexOf('og:image:secure_url') > t.indexOf('og:image"'), f+' og:image:secure_url follows og:image');
  check(!t.includes('twitter:image:secure_url'), f+' twitter image has no secure_url (no such Twitter property)');
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
