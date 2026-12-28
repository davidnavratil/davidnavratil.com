// Hlavičky zabezpečení proti postavenému webu: node obsah/kontrola/hlavicky.mjs
//
// Vezme pravidla ze server/snippets/security-headers.conf, doplní otisky vložených skriptů stejně jako
// scripts/update-csp.mjs při nasazení a s touto hlavičkou otevře všechny stránky z dist/.
// Hlásí všechno, co by prohlížeč kvůli pravidlům zablokoval (skript, styl, písmo, obrázek, video).
// Na server nic neposílá. Nejdřív web postavte (npm run build).
import { chromium } from 'playwright';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const D = path.join(R, 'dist');
const CESTY = ['/', '/en/', '/megatrendy/', '/en/megatrendy/', '/prednasky/', '/en/prednasky/', '/pro-poradatele/', '/en/pro-poradatele/', '/analyses/', '/en/analyses/', '/atlas-2026/', '/404.html'];
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp4': 'video/mp4' };
const soubor = (p) => { let f = path.join(D, decodeURIComponent(p)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); return fs.existsSync(f) ? f : null; };

// Hlavička stejně, jak ji skládá scripts/update-csp.mjs: pravidla ze souboru a otisky vložených skriptů ze stránek.
const pravidla = fs.readFileSync(path.join(R, 'server/snippets/security-headers.conf'), 'utf8').match(/add_header\s+Content-Security-Policy\s+"([^"]+)"/)[1];
const otisky = new Set();
for (const c of CESTY) {
  for (const m of fs.readFileSync(soubor(c), 'utf8').matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    const a = m[1] ?? ''; if (/\ssrc=/.test(a)) continue;
    const typ = a.match(/\stype="([^"]+)"/); if (typ && !['module', 'text/javascript'].includes(typ[1])) continue;
    otisky.add(`'sha256-${createHash('sha256').update(m[2], 'utf8').digest('base64')}'`);
  }
}
const CSP = pravidla.replace("script-src 'self'", `script-src 'self' ${[...otisky].sort().join(' ')}`);
console.log(`Hlavička má ${otisky.size} otisků vložených skriptů.`);

const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
let chyb = 0;
for (const cesta of CESTY) {
  for (const w of [1440, 390]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    const nalezy = new Set();
    await p.exposeFunction('__csp', (t) => nalezy.add(t));
    await p.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => window.__csp(`${e.violatedDirective}: ${e.blockedURI || 'vložený kód'}${e.sourceFile ? ' (' + e.sourceFile.split('/').slice(-2).join('/') + ')' : ''}`)));
    p.on('pageerror', (e) => nalezy.add('chyba skriptu: ' + e.message));
    await p.route('**/*', (r) => {
      const u = new URL(r.request().url());
      if (u.host !== 'web.test') return r.fulfill({ status: 200, body: '', contentType: 'image/png' });   // cizí server: jen ať prohlížeč rozhodne, jestli ho pravidla pustí
      const f = soubor(u.pathname); if (!f) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream', headers: f.endsWith('.html') ? { 'Content-Security-Policy': CSP } : {} });
    });
    await p.goto('http://web.test' + cesta); await p.waitForTimeout(500);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 700) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(40); }
    // Vyzkoušet ovládací prvky, které spouštějí skripty a načítají další soubory.
    for (const v of ['.menu-toggle', '[data-film-play]', '.pohyb-btn', '.zed-zdroj summary', '.mapa-leg button', '.filter-tag:nth-child(2)', '.topics summary', '#motion-toggle', '.copy']) {
      const el = p.locator(v).first();
      if (await el.count() && await el.isVisible()) { await el.click({ force: true, timeout: 2000 }).catch(() => {}); await p.waitForTimeout(120); }
    }
    await p.waitForTimeout(1200);
    if (nalezy.size) { chyb += nalezy.size; console.log(`${cesta} @ ${w}px:`); [...nalezy].forEach((n) => console.log('   - ' + n)); }
    await p.close();
  }
}
await b.close();
console.log(chyb ? `Nálezů: ${chyb}` : 'Pravidla zabezpečení nic neblokují.');
process.exit(chyb ? 1 : 0);
