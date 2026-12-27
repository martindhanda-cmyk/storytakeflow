import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const html = readFileSync('games/perigee/index.html', 'utf8');
const desc = 'Perigee is an original browser game in which you play the Moon. Drag the moon to pull the ocean, lift a small paper boat over reefs, lower it under stone bridges and fling it into the air for stars. It has ten story nights and an endless open ocean mode, painted as a glowing night sea with aurora, storms and dawn. A physics puzzle adventure for touch, mouse or keyboard.';
check(html.includes('<meta name="description" content="' + desc + '">'), 'perigee meta description matches the page search description');
check(html.includes('<link rel="canonical" href="https://storytakeflow.com/games/perigee/">'), 'perigee canonical is its own URL');
check(html.includes('<meta property="og:title" content="Perigee — a physics puzzle adventure by Storytakeflow">'), 'perigee og:title present');
check(html.includes('<meta property="og:description" content="' + desc + '">'), 'perigee og:description matches description');
check(html.includes('<meta name="twitter:card" content="summary_large_image">'), 'perigee twitter card present');
const blocks = [...html.matchAll(/<script type="application\/ld\+json">\n([\s\S]*?)\n  <\/script>/g)];
check(blocks.length === 1, 'perigee exactly one static JSON-LD block');
if (blocks.length) {
  let d; try { d = JSON.parse(blocks[0][1]); } catch (e) { check(false, 'perigee JSON-LD parses: ' + e.message); }
  if (d) {
    check(d['@context'] === 'https://schema.org', 'perigee @context schema.org');
    const types = (d['@graph'] || []).map(n => n['@type']);
    check(types.includes('Organization') && types.includes('WebSite') && types.includes('WebPage') && types.includes('VideoGame'), 'perigee graph has Organization/WebSite/WebPage/VideoGame');
    const wp = d['@graph'].find(n => n['@type'] === 'WebPage');
    check(wp && wp.url === 'https://storytakeflow.com/games/perigee/', 'perigee WebPage url matches canonical');
    check(wp && wp.name === 'Perigee — a physics puzzle adventure by Storytakeflow', 'perigee WebPage name matches og:title');
    const game = d['@graph'].find(n => n['@type'] === 'VideoGame');
    check(game && game.name === 'Perigee' && game.url === 'https://storytakeflow.com/games/perigee/', 'perigee VideoGame name/url');
    check(game && game.description === desc, 'perigee VideoGame description matches meta description');
    check(game && !('offers' in game) && !('price' in game), 'perigee VideoGame claims no price or offer (paywall is foundation)');
  }
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
