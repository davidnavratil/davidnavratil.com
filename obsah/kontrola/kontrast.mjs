// Kontrast textu na fotkách: node obsah/kontrola/kontrast.mjs
//
// U textů, které leží na fotce nebo videu, skryje písmo, vyfotí podklad pod nimi a změří kontrast barvy písma
// proti nejsvětlejšímu místu podkladu. Pravidlo: aspoň 4,5 : 1 (u velkých titulků stačí 3 : 1).
// Nejdřív web postavte (npm run build). Seznam hlídaných textů je v poli TEXTY níže.
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const D = path.join(R, 'dist');
const TEXTY = {
  '/': ['.hero-eyebrow', '.hero-title', '.hero-sub', '.hero-identity', '.hero-counts', '.zed h2', '.zed-lead', '.zed-veta', '.zed-cta a', '.pred h2', '.pred-lead', '.pred-kde', '.karta-veta', '.karta-cislo', '.omne-text > p', '.contact-info > p', '.footer-note'],
  // Titulek s bílým páskem a řádek s fotkou autora se neměří celé (pásek a fotka by dávaly falešný nález).
  '/prednasky/': ['.hero .eyebrow', '.hero-copy', '.hero-person > div', '.hero-actions .text-link'],
  '/megatrendy/': ['.zed h2', '.zed-lead', '.zed-veta', '.zed-cta a', '.mega-lead p', '.vsechny-lead'],
  '/en/': ['.hero-eyebrow', '.hero-title', '.hero-sub', '.hero-identity', '.hero-counts', '.zed h2', '.zed-lead', '.zed-veta', '.omne-text > p', '.contact-info > p', '.pred h2', '.pred-lead', '.pred-kde'],
};
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
const soubor = (p) => {
  let f = path.join(D, decodeURIComponent(p));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  return fs.existsSync(f) ? f : null;
};
const lum = (c) => {
  const a = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
};

const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
let chyb = 0;
for (const [cesta, vybery] of Object.entries(TEXTY)) {
  for (const w of [1440, 390]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
    await p.route('**/*', (r) => {
      const u = new URL(r.request().url());
      const f = u.host === 'web.test' ? soubor(u.pathname) : null;
      if (!f || f.endsWith('.mp4')) return r.abort();
      r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream' });
    });
    await p.goto('http://web.test' + cesta);
    await p.evaluate(() => document.fonts.ready);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 700) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(60); }
    await p.addStyleTag({ content: '*{animation:none!important;transition:none!important} .bez-pisma *{color:transparent!important;text-shadow:none!important} .bez-pisma .sprej img{visibility:hidden!important}' });
    for (const v of vybery) {
      for (const el of await p.$$(v)) {
        const info = await el.evaluate((e) => {
          const cs = getComputedStyle(e);
          return { barva: cs.color, fs: parseFloat(cs.fontSize), fw: parseInt(cs.fontWeight), text: e.innerText.trim().replace(/\s+/g, ' ').slice(0, 40) };
        });
        // Schovat všechno písmo na stránce (i sousední titulky, které do výřezu zasahují), vyfotit podklad, písmo vrátit.
        await p.evaluate(() => document.documentElement.classList.add('bez-pisma'));
        await el.scrollIntoViewIfNeeded();
        // Výřez o 2 px menší než prvek: okraj na zlomku pixelu jinak přibere kus okolí.
        const o = await el.boundingBox();
        const png = await p.screenshot({ clip: { x: Math.ceil(o.x) + 2, y: Math.ceil(o.y) + 2, width: Math.max(1, Math.floor(o.width) - 4), height: Math.max(1, Math.floor(o.height) - 4) } });
        await p.evaluate(() => document.documentElement.classList.remove('bez-pisma'));
        const { data } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        let max = 0;
        for (let k = 0; k < data.length; k += 3) { const L = lum([data[k], data[k + 1], data[k + 2]]); if (L > max) max = L; }
        const fg = lum(info.barva.match(/\d+/g).slice(0, 3).map(Number));
        const k = (Math.max(fg, max) + 0.05) / (Math.min(fg, max) + 0.05);
        const lim = info.fs >= 24 || (info.fs >= 18.66 && info.fw >= 700) ? 3 : 4.5;
        if (k < lim) { chyb++; console.log(`${cesta} @ ${w}: ${v} „${info.text}“ kontrast ${k.toFixed(2)} : 1, potřeba ${lim}`); }
      }
    }
    await p.close();
  }
}
await b.close();
console.log(chyb ? `Nálezů: ${chyb}` : 'Kontrast textů na fotkách je v pořádku.');
process.exit(chyb ? 1 : 0);
