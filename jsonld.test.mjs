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
  check(d['@context'] === 'https://schema.org', f+' @context schema.org');
  const types = (d['@graph']||[]).map(n => n['@type']);
  check(types.includes('Organization'), f+' graph has Organization');
  check(types.includes('WebSite'), f+' graph has WebSite');
  const org = d['@graph'].find(n => n['@type']==='Organization');
  check(org.name === 'Storytakeflow' && org.url === 'https://storytakeflow.com/', f+' org name/url');
  const canon = (t.match(/<link rel="canonical" href="([^"]+)">/)||[])[1];
  if (canon) {
    const wp = d['@graph'].find(n => n['@type']==='WebPage');
    check(!!wp && wp.url === canon, f+' WebPage url matches canonical');
    const ogt = (t.match(/<meta property="og:title" content="([^"]+)">/)||[])[1];
    check(!!wp && wp.name === ogt, f+' WebPage name matches og:title');
  } else {
    check(!types.includes('WebPage'), f+' no WebPage node without canonical (404)');
  }
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
