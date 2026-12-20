import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
// WhatsApp-green buttons (.btn-whatsapp, .catalog-dedication) carry near-white
// #fffdf4 text, incl. 12px bold on .catalog-dedication. The old #1faa55 gave
// only 2.97:1 — below WCAG AA 4.5:1 for normal text. The background must be a
// green dark enough that #fffdf4 text computes to >= 4.5:1 (#147a3c = 5.31:1,
// and ~4.5:1 even under .catalog-dedication's brightness(1.1) hover filter).
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x); return (l1 + 0.05) / (l2 + 0.05); };
const files = ['404.html','custom-songs/index.html','index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
for (const f of files) {
  const t = readFileSync(f, 'utf8');
  check(!/#1faa55/i.test(t), f + ' old low-contrast #1faa55 gone');
  for (const sel of ['.btn-whatsapp', '.catalog-dedication']) {
    const m = t.match(new RegExp(sel.replace('.', '\\.') + ' \\{[^}]*background: (#[0-9a-fA-F]{6}); color: (#[0-9a-fA-F]{6})'));
    check(!!m, f + ' ' + sel + ' background/color pair present');
    if (m) check(ratio(m[2], m[1]) >= 4.5, f + ' ' + sel + ' contrast >= 4.5 (got ' + ratio(m[2], m[1]).toFixed(2) + ')');
  }
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
