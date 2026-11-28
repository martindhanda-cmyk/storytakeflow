import { readFileSync, existsSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const pages = ['index.html','404.html','custom-songs/index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
for (const f of pages) {
  const t = readFileSync(f,'utf8');
  const og = t.match(/<meta property="og:image" content="([^"]+)">/);
  const tw = t.match(/<meta name="twitter:image" content="([^"]+)">/);
  const w = t.match(/<meta property="og:image:width" content="([^"]+)">/);
  const h = t.match(/<meta property="og:image:height" content="([^"]+)">/);
  check(og && og[1] === 'https://storytakeflow.com/assets/og-card.jpg', f+' og:image is the landscape card');
  check(tw && og && tw[1] === og[1], f+' twitter:image matches og:image');
  check(w && w[1] === '1200', f+' og:image:width is 1200');
  check(h && h[1] === '630', f+' og:image:height is 630');
}
check(existsSync('assets/og-card.jpg'), 'assets/og-card.jpg exists');
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
