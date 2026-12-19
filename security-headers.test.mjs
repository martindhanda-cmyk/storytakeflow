/**
 * Security policy meta tags (headers pass — Martin, Dec 19, 2026).
 *
 * storytakeflow.com is served by GitHub Pages, which cannot send custom
 * response headers (live probe Dec 19, 2026: no CSP, no HSTS, nothing).
 * The repo-side part of the pass is a Content-Security-Policy + referrer
 * meta tag on every page — the same pattern CTAS uses. The CSP is
 * written against what the pages actually load: gtag (GTM), AdSense
 * (googlesyndication / doubleclick / googleadservices), Google Fonts,
 * self-hosted audio and images, and the inline Zoe/gtag scripts
 * ('unsafe-inline'). frame-ancestors, HSTS, X-Frame-Options, nosniff,
 * Permissions-Policy and COOP cannot be expressed as meta tags — those
 * wait on a header-capable proxy in front of Pages (flagged for Martin).
 *
 * These checks pin the meta tags on all nine pages so they cannot
 * silently drop out of a future page edit.
 * Run: node security-headers.test.mjs
 */
import { readFileSync } from 'node:fs';
let fail = 0;
const check = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };
const pages = ['index.html','404.html','custom-songs/index.html','lyrics/index.html','lyrics/breathe/index.html','lyrics/excellent/index.html','lyrics/keep-walking/index.html','lyrics/kuzolunga/index.html','lyrics/you-can-do-it/index.html'];
for (const f of pages) {
  const t = readFileSync(f, 'utf8');
  const metas = [...t.matchAll(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/g)];
  check(metas.length === 1, f + ' exactly one CSP meta tag');
  if (!metas.length) continue;
  const csp = metas[0][1];
  // The policy must appear before the first script it governs.
  check(t.indexOf('Content-Security-Policy') < t.indexOf('<script'), f + ' CSP meta precedes first script');
  check(csp.includes("default-src 'self'"), f + ' default-src self');
  check(csp.includes("object-src 'none'"), f + ' object-src none');
  check(csp.includes("base-uri 'self'"), f + ' base-uri self');
  // Surfaces the pages depend on must stay allowed.
  check(csp.includes('https://www.googletagmanager.com'), f + ' GTM allowed');
  check(csp.includes('https://*.googlesyndication.com'), f + ' AdSense syndication allowed');
  check(csp.includes('https://*.doubleclick.net'), f + ' AdSense doubleclick allowed');
  check(csp.includes('https://fonts.googleapis.com'), f + ' Google Fonts CSS allowed');
  check(csp.includes('https://fonts.gstatic.com'), f + ' Google Fonts files allowed');
  check(csp.includes('https://www.google-analytics.com'), f + ' GA beacons allowed');
  check(csp.includes("'unsafe-inline'"), f + ' inline scripts (gtag/Zoe) allowed');
  // Meta tags cannot carry these — they must NOT be faked here.
  check(!csp.includes('frame-ancestors'), f + ' no frame-ancestors in meta CSP (header-only)');
  check((t.match(/<meta name="referrer" content="strict-origin-when-cross-origin">/g) || []).length === 1, f + ' exactly one referrer meta');
}
console.log(fail === 0 ? 'ALL PASS' : fail + ' FAILURES');
process.exit(fail ? 1 : 0);
