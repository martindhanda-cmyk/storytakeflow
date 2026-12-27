import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const xml = readFileSync('sitemap.xml', 'utf8');
const entries = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>/g)];
const expected = [
  'https://storytakeflow.com/',
  'https://storytakeflow.com/lyrics/',
  'https://storytakeflow.com/lyrics/breathe/',
  'https://storytakeflow.com/lyrics/excellent/',
  'https://storytakeflow.com/lyrics/keep-walking/',
  'https://storytakeflow.com/lyrics/kuzolunga/',
  'https://storytakeflow.com/lyrics/you-can-do-it/',
  'https://storytakeflow.com/custom-songs/',
  'https://storytakeflow.com/games/perigee/',
];
check(entries.length === expected.length, 'sitemap has exactly ' + expected.length + ' url entries (got ' + entries.length + ')');
check(entries.map(e => e[1]).join('|') === expected.join('|'), 'sitemap locs match the site routes in order');
// Every listed page changed on 2026-12-05: the BREATHE player cover (058323d)
// and the Your Excellence countdown cover (a70507a) are referenced by all pages.
// Exception: the Perigee game page was added on 2026-12-26.
for (const e of entries) {
  const want = e[1] === 'https://storytakeflow.com/games/perigee/' ? '2026-12-26' : '2026-12-05';
  check(e[2] === want, e[1] + ' lastmod is ' + want + ' (got ' + e[2] + ')');
}
check(!/<lastmod>2026-11-/.test(xml), 'no stale November lastmod remains');
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
