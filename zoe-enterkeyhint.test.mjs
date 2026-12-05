import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
// Zoe chat input: the form submits on Enter (form submit -> ask()), so the
// mobile keyboard action key must read "send" on every page carrying the widget.
const files = ['404.html','custom-songs/index.html','index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
for (const f of files) {
  const t = readFileSync(f, 'utf8');
  check(t.includes('<input id="zoe-input" name="question" autocomplete="off" enterkeyhint="send" maxlength="180"'), f + ' zoe enterkeyhint=send');
  check((t.match(/id="zoe-input"/g) || []).length === 1, f + ' exactly one zoe input');
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
