import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const pages = ['index.html','404.html','custom-songs/index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
for (const f of pages) {
  const t = readFileSync(f,'utf8');
  const loc = [...t.matchAll(/<meta property="og:locale" content="([^"]+)">/g)];
  check(loc.length === 1, f+' declares og:locale exactly once');
  check(loc.length === 1 && loc[0][1] === 'en_US', f+' og:locale is en_US (matches html lang="en")');
  check(/<html lang="en">/.test(t), f+' html lang is en');
  check(t.indexOf('og:locale') > t.indexOf('og:type'), f+' og:locale sits inside the og block after og:type');
  check(t.indexOf('og:locale') < t.indexOf('og:image"'), f+' og:locale sits before og:image');
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
