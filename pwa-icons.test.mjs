import { readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const icons = [
  ['assets/icons/icon-192.png', 192, 40000],
  ['assets/icons/icon-512.png', 512, 150000],
  ['assets/icons/icon-maskable-512.png', 512, 110000],
  ['assets/icons/apple-touch-icon.png', 180, 35000],
  ['apple-touch-icon.png', 180, 35000],
  ['apple-touch-icon-precomposed.png', 180, 35000],
];
let total = 0;
const hashes = [];
for (const [p, dim, cap] of icons) {
  const buf = readFileSync(p);
  total += buf.length;
  check(buf.toString('ascii', 1, 4) === 'PNG', p + ' is a real PNG');
  check(buf.readUInt32BE(16) === dim && buf.readUInt32BE(20) === dim, p + ' must stay ' + dim + 'x' + dim);
  check(buf.length < cap, p + ' must be under ' + cap + ' bytes, got ' + buf.length);
  if (p.includes('apple-touch-icon')) hashes.push(createHash('md5').update(buf).digest('hex'));
}
check(hashes.length === 3 && new Set(hashes).size === 1, 'the three apple-touch-icon copies must stay byte-identical');
check(total < 340000, 'combined PWA/touch icons must be under 340KB, got ' + total);
const manifest = readFileSync('assets/manifest.webmanifest', 'utf8');
for (const src of ['/assets/icons/icon-192.png', '/assets/icons/icon-512.png', '/assets/icons/icon-maskable-512.png'])
  check(manifest.includes(src), 'manifest still references ' + src);
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
