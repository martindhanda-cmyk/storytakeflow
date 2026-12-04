import { readFileSync, statSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
for (const f of ['index.html', '404.html']) {
  const t = readFileSync(f, 'utf8');
  check(!t.includes('/assets/merry-christmas-baby-in-bethlehem.jpg'), f + ' still references the 245KB JPG album cover');
  check((t.match(/merry-christmas-baby-in-bethlehem-640\.webp/g) || []).length === 1, f + ' must reference the WebP album cover once');
}
const st = statSync('assets/merry-christmas-baby-in-bethlehem-640.webp');
check(st.size < 120000, 'WebP album cover must be under 120KB, got ' + st.size);
const buf = readFileSync('assets/merry-christmas-baby-in-bethlehem-640.webp');
check(buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP', 'album cover file is a real WebP');
check(buf.readUInt16LE(26) === 640 && buf.readUInt16LE(28) === 640, 'album cover is 640x640');
// The original JPG stays in place (other surfaces may reference it).
check(statSync('assets/merry-christmas-baby-in-bethlehem.jpg').size > 200000, 'original JPG kept in place');
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
