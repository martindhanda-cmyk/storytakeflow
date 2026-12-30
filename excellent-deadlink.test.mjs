import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
// EXCELLENT's YouTube video (moepwpPS5Ug) is gone: YouTube's watch page
// reports playability ERROR / "Video unavailable" and oEmbed returns 404
// (verified Dec 30, 2026), while the other 11 YouTube IDs on the five
// rotation sites still return oEmbed 200. No verified replacement URL
// exists, so both catalog entries follow the site's own Keep Walking
// pattern: empty link + the honest "Streaming link unavailable right now"
// note, which the catalog and lyrics renderers already handle.
const shells = ['index.html', '404.html', 'custom-songs/index.html', 'lyrics/index.html',
  'lyrics/breathe/index.html', 'lyrics/excellent/index.html', 'lyrics/keep-walking/index.html',
  'lyrics/kuzolunga/index.html', 'lyrics/you-can-do-it/index.html'];
for (const f of shells) {
  const html = readFileSync(f, 'utf8');
  check(!html.includes('moepwpPS5Ug'), f + ': dead YouTube id is gone');
  check(html.includes("id: 'excellent', featured: false"), f + ': music catalog still carries excellent');
  check(html.includes("id: 'excellent', title: 'EXCELLENT'"), f + ': lyrics catalog still carries excellent');
  // the empty-url + note pair must appear for excellent (music) — keep-walking
  // carries the same pair, so at least two occurrences per shell
  check((html.match(/note: 'Streaming link unavailable right now'/g) || []).length >= 2, f + ': honest unavailable note present for excellent and keep-walking');
  if (f === 'index.html') check(html.includes('https://www.youtube.com/watch?v=RoYlGB9NEgc'), 'index.html: very-good YouTube link untouched');
  check(html.includes('https://distrokid.com/hyperfollow/martindhanda/breathe'), f + ': breathe link untouched');
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
