import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
// Zoe chat input: iOS Safari auto-zooms the page on focus for any text input
// rendered below 16px. The .zoe-form input rule must stay at 16px or above on
// every page carrying the widget, and no page may carry a smaller Zoe input rule.
const files = ['404.html','custom-songs/index.html','index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
for (const f of files) {
  const t = readFileSync(f, 'utf8');
  const m = t.match(/\.zoe-form input \{[^}]*font: (\d+(?:\.\d+)?)px/);
  check(!!m, f + ' zoe-form input font rule present');
  if (m) check(parseFloat(m[1]) >= 16, f + ' zoe input font-size >= 16px (got ' + m[1] + 'px)');
  check(!/\.zoe-form input \{[^}]*font: 1[0-5](\.\d+)?px/.test(t), f + ' no sub-16px zoe input rule');
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
