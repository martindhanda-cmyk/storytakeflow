import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const html = readFileSync('index.html', 'utf8');
// FYREWORD "Very Good" — official video published public on YouTube on
// Dec 24, 2026 (https://youtu.be/RoYlGB9NEgc) at Martin's word; the
// releases catalogue must carry it so the site stays current.
check(html.includes("id: 'very-good'"), 'music catalog carries the very-good entry');
check(html.includes("title: 'Very Good', artist: 'FYREWORD'"), 'very-good entry is titled Very Good by FYREWORD');
check(html.includes("label: 'Storytakeflow', releaseDate: 'December 24, 2026'"), 'very-good entry carries the Storytakeflow label and Dec 24, 2026 date');
check(html.includes('https://www.youtube.com/watch?v=RoYlGB9NEgc'), 'very-good entry links the official YouTube video');
check((html.match(/id: 'very-good'/g) || []).length === 1, 'very-good entry appears exactly once');
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
