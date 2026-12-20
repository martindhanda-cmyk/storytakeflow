import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const manifest = JSON.parse(readFileSync('assets/manifest.webmanifest', 'utf8'));
check(Array.isArray(manifest.shortcuts), 'manifest must declare shortcuts as an array');
check(manifest.shortcuts?.length === 2, 'manifest must declare exactly 2 shortcuts');
const byUrl = Object.fromEntries((manifest.shortcuts || []).map(s => [s.url, s]));
check(!!byUrl['/lyrics/'], 'shortcuts must include /lyrics/');
check(byUrl['/lyrics/']?.name === 'Lyrics', 'lyrics shortcut name must be "Lyrics"');
check(!!byUrl['/custom-songs/'], 'shortcuts must include /custom-songs/');
check(byUrl['/custom-songs/']?.name === 'Custom Songs', 'custom songs shortcut name must be "Custom Songs"');
for (const s of manifest.shortcuts || []) {
  check(typeof s.short_name === 'string' && s.short_name.length > 0, `shortcut ${s.url} must carry a short_name`);
  check(Array.isArray(s.icons) && s.icons[0]?.src === '/assets/icons/icon-192.png' && s.icons[0]?.sizes === '192x192', `shortcut ${s.url} must use the existing 192 icon`);
}
check(JSON.stringify(manifest.categories) === JSON.stringify(['entertainment']), 'manifest categories must stay ["entertainment"]');
check(manifest.dir === 'ltr', 'manifest dir must stay "ltr"');
check(manifest.lang === 'en', 'manifest lang must stay "en"');
check(manifest.id === '/', 'manifest id must stay "/"');
check(manifest.scope === '/', 'manifest scope must stay "/"');
check(manifest.start_url === '/', 'manifest start_url must stay "/"');
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
