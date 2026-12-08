// Kontrola postaveného webu: node obsah/kontrola/mer.mjs [cesta ...]
//
// Nejdřív web postavte (npm run build). Skript otevře stránky ze složky dist/ v prohlížeči Chrome
// na šířkách 1440, 768 a 390 px a u každé změří:
//   - jestli je stránka stejně široká jako okno a žádný prvek nemá obsah širší než sebe,
//   - nejmenší písmo (aspoň 14 px),
//   - dotykové plochy odkazů a tlačítek (aspoň 44 px),
//   - odkazy, které vedou na "#" nebo na stránku či kotvu, která v dist/ není,
//   - na úvodu: jestli jsou role a tlačítka vidět bez rolování na oknech 1366 × 650 a 1536 × 730,
//   - co se načítá z cizích serverů.
// Vzor: keynote-library/_design/web-2026-12-08/navrh/kontrola/mer.py. Snímky ukládá do složky z proměnné SNIMKY (když je zadaná).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const D = path.join(R, 'dist');
const CESTY = process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/en/', '/megatrendy/', '/en/megatrendy/', '/prednasky/', '/en/prednasky/', '/pro-poradatele/', '/en/pro-poradatele/', '/analyses/', '/en/analyses/', '/404.html'];
const SIRKY = [1440, 768, 390];
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp4': 'video/mp4', '.xml': 'text/xml' };
const soubor = (p) => { let f = path.join(D, decodeURIComponent(p)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); return fs.existsSync(f) ? f : null; };

const MERENI = () => {
  const W = document.documentElement.clientWidth;
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const popis = (el) => { const r = el.getBoundingClientRect(); return `<${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''}> „${(el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 50)}“ y=${Math.round(r.top + scrollY)} ${Math.round(r.width)}×${Math.round(r.height)}`; };
  const out = { sirka: document.documentElement.scrollWidth, okno: W, vyska: document.documentElement.scrollHeight, pretek: [], sirsi: [], male: [], cile: [], odkazy: [] };
  for (const el of [...document.body.querySelectorAll('*')].filter(vis)) {
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    const schovane = el.closest('.sr-only, [aria-hidden="true"], .hero-map, .mapa-wrap, svg');
    if ((r.right > W + 1 || r.left < -1) && cs.position !== 'absolute' && cs.position !== 'fixed' && !schovane) out.pretek.push(popis(el));
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && !schovane && !/^(HTML|BODY)$/.test(el.tagName) && cs.display !== 'inline') out.sirsi.push(popis(el) + ` obsah ${el.scrollWidth} > ${el.clientWidth}`);
    const maText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
    if (maText && parseFloat(cs.fontSize) < 14 && !schovane) out.male.push(popis(el) + ` ${cs.fontSize}`);
    if (el.matches('a,button,input:not([type=hidden]),select,textarea,summary') && !el.closest('.sr-only, .form-honeypot, .hp, svg') && !el.matches('.form-honeypot')) {
      // Odkaz uvnitř věty má plochu danou řádkem textu; hlídáme samostatné odkazy a ovládací prvky.
      const veVete = el.matches('a') && cs.display === 'inline';
      if (!veVete && (r.height < 43.5 || r.width < 43.5)) out.cile.push(popis(el));
    }
    if (el.matches('a[href]')) out.odkazy.push(el.getAttribute('href'));
  }
  out.kotvy = [...document.querySelectorAll('[id]')].map((e) => e.id);
  return out;
};

const prohlizec = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const cizi = new Set(); let chyb = 0;
const otevri = async (cesta, w, h = 900) => {
  const p = await prohlizec.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await p.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.host !== 'web.test') { cizi.add(u.host + ' (' + cesta + ')'); return r.abort(); } const f = soubor(u.pathname); if (!f) return r.fulfill({ status: 404, body: '' }); r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream' }); });
  await p.goto('http://web.test' + cesta); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  return p;
};
const kotvyStranek = {};
const hlas = (nadpis, pole, max = 8) => { if (!pole.length) return; chyb += pole.length; console.log(`   ${nadpis}: ${pole.length}`); pole.slice(0, max).forEach((x) => console.log('     - ' + x)); };

for (const cesta of CESTY) {
  if (!soubor(cesta)) { console.log(`${cesta}: v dist/ není`); chyb++; continue; }
  for (const w of SIRKY) {
    const p = await otevri(cesta, w);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 700) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(40); }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(150);
    const m = await p.evaluate(MERENI);
    console.log(`${cesta} @ ${w}px: výška ${m.vyska}, šířka stránky ${m.sirka}${m.sirka > m.okno ? '  <-- ŠIRŠÍ NEŽ OKNO' : ''}`);
    if (m.sirka > m.okno) chyb++;
    hlas('prvky přes okraj okna', m.pretek); hlas('obsah širší než prvek', m.sirsi); hlas('písmo menší než 14 px', m.male); hlas('dotyková plocha pod 44 px', m.cile);
    if (w === 1440) {
      kotvyStranek[cesta] = m.kotvy;
      const spatne = [];
      for (const h of new Set(m.odkazy)) {
        if (h === '#' || h === '') { spatne.push(`${h || '(prázdný)'}`); continue; }
        if (/^(https?:|mailto:|tel:)/.test(h)) continue;
        const [cil, kotva] = h.split('#'); const kam = cil ? cil.split('?')[0] : cesta;
        if (cil && !soubor(kam) && !kam.startsWith('/analyses/')) spatne.push(`${h} (stránka není v dist/)`);
        else if (kotva && soubor(kam) && kam.endsWith('/') ) { const html = fs.readFileSync(soubor(kam), 'utf8'); if (!new RegExp(`id=["']?${kotva}["'\\s>]`).test(html)) spatne.push(`${h} (kotva na stránce není)`); }
      }
      hlas('odkazy, které nikam nevedou', spatne);
    }
    if (process.env.SNIMKY) await p.screenshot({ path: path.join(process.env.SNIMKY, `${cesta.replace(/\W+/g, '_') || '_'}-${w}.png`), fullPage: true });
    await p.close();
  }
  if (cesta === '/' || cesta === '/en/') {
    for (const [w, h] of [[1366, 650], [1536, 730]]) {
      const p = await otevri(cesta, w, h);
      const dno = await p.evaluate(() => { const e = document.querySelector('.hero-cta'); return e ? Math.round(e.getBoundingClientRect().bottom) : null; });
      const ok = dno !== null && dno <= h;
      console.log(`${cesta} první obrazovka ${w} × ${h}: tlačítka končí na ${dno} px ${ok ? '(vejdou se)' : ' <-- NEVEJDOU SE'}`); if (!ok) chyb++;
      if (process.env.SNIMKY) await p.screenshot({ path: path.join(process.env.SNIMKY, `prvni-${cesta.replace(/\W+/g, '_')}-${w}.png`) });
      await p.close();
    }
  }
}
await prohlizec.close();
console.log(cizi.size ? 'Cizí servery: ' + [...cizi].join(', ') : 'Z cizích serverů se nenačítá nic.');
console.log(chyb ? `Nálezů: ${chyb}` : 'Bez nálezů.');
process.exit(chyb ? 1 : 0);
