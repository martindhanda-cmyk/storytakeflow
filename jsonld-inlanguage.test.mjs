import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const pages = ['index.html','404.html','custom-songs/index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
for (const f of pages) {
  const t = readFileSync(f,'utf8');
  const blocks = [...t.matchAll(/<script type="application\/ld\+json">\n([\s\S]*?)\n  <\/script>/g)];
  check(blocks.length === 1, f+' exactly one static JSON-LD block');
  if (!blocks.length) continue;
  let d; try { d = JSON.parse(blocks[0][1]); } catch(e) { check(false, f+' JSON-LD parses: '+e.message); continue; }
  const ws = (d['@graph']||[]).find(n => n['@type']==='WebSite');
  check(!!ws, f+' graph has WebSite node');
  check(!!ws && ws.inLanguage === 'en-US', f+' WebSite inLanguage is en-US');
  check((t.match(/"inLanguage"/g)||[]).length === 1, f+' declares inLanguage exactly once');
  const loc = (t.match(/<meta property="og:locale" content="([^"]+)">/)||[])[1];
  check(!!ws && ws.inLanguage === loc.replace('_','-'), f+' inLanguage matches served og:locale ('+loc+')');
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
