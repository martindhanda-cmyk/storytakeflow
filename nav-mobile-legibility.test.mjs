import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
// Mobile nav legibility: at <=860px the nav links must stay at the desktop
// 11px (never 9px), and at <=520px — where only the Custom Songs and Contact
// links remain visible — they must stay 11px with >=10px vertical padding so
// the visible CTAs keep a tappable height. A smaller rule makes the primary
// Custom Songs sales link unreadable and near-untappable on phones.
const files = ['404.html','custom-songs/index.html','index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
for (const f of files) {
  const t = readFileSync(f, 'utf8');
  check(!/\.nav-links a \{ font-size: (?:[1-9]|10)(?:\.\d+)?px/.test(t), f + ' no sub-11px nav-links rule');
  const rules = [...t.matchAll(/\.nav-links a \{ font-size: (\d+(?:\.\d+)?)px;([^}]*)\}/g)];
  check(rules.length >= 2, f + ' both mobile nav-links rules present (got ' + rules.length + ')');
  for (const r of rules) check(parseFloat(r[1]) >= 11, f + ' nav-links font-size >= 11px (got ' + r[1] + 'px)');
  const small = rules.find(r => /padding:/.test(r[2]));
  check(!!small, f + ' smallest-viewport nav-links rule carries padding');
  if (small) {
    const p = small[2].match(/padding: (\d+(?:\.\d+)?)px/);
    check(!!p && parseFloat(p[1]) >= 10, f + ' nav-links vertical padding >= 10px');
  }
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
