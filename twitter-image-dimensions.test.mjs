import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const pages = ['index.html','404.html','custom-songs/index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
// The shared card really is JPEG 1200x630: JPEG magic bytes + SOF0 dimensions.
const card = readFileSync('assets/og-card.jpg');
check(card[0] === 0xff && card[1] === 0xd8, 'og-card.jpg has JPEG magic bytes');
let sof = null;
for (let i = 2; i < card.length - 9; i++) {
  if (card[i] === 0xff && (card[i+1] === 0xc0 || card[i+1] === 0xc2)) { sof = { h: card.readUInt16BE(i+5), w: card.readUInt16BE(i+7) }; break; }
}
check(sof && sof.w === 1200 && sof.h === 630, 'og-card.jpg is really 1200x630');
for (const f of pages) {
  const t = readFileSync(f,'utf8');
  const img = t.match(/<meta name="twitter:image" content="([^"]+)">/);
  check(img && img[1].endsWith('.jpg'), f+' twitter:image is a JPEG file');
  for (const [prop, val] of [['twitter:image:type','image/jpeg'],['twitter:image:width','1200'],['twitter:image:height','630']]) {
    const m = t.match(new RegExp('<meta name="'+prop+'" content="([^"]+)">','g'));
    check(m && m.length === 1 && m[0].includes('content="'+val+'"'), f+' has exactly one '+prop+' = '+val);
    check(t.indexOf(prop) > t.indexOf('twitter:image"'), f+' '+prop+' follows twitter:image');
    check(t.indexOf(prop) < t.indexOf('twitter:image:alt'), f+' '+prop+' precedes twitter:image:alt');
  }
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
