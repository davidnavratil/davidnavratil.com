// Ovládání klávesnicí: node obsah/kontrola/klavesnice.mjs
//
// Na každé stránce z dist/ mačká klávesu Tab, dokud neprojde všechny odkazy, tlačítka a pole, a u každého ověří,
// že je vidět rámeček (obrys aspoň 2 px) a že prvek není schovaný mimo obrazovku. Na telefonní šířce navíc
// otevře a zavře menu klávesnicí. Nejdřív web postavte (npm run build).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const D = path.join(R, 'dist');
const CESTY = process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/en/', '/megatrendy/', '/prednasky/', '/pro-poradatele/', '/analyses/', '/404.html'];
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
const soubor = (p) => { let f = path.join(D, decodeURIComponent(p)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); return fs.existsSync(f) ? f : null; };
const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const otevri = async (cesta, w) => {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.route('**/*', (r) => { const u = new URL(r.request().url()); const f = u.host === 'web.test' ? soubor(u.pathname) : null; if (!f || f.endsWith('.mp4')) return r.abort(); r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream' }); });
  await p.goto('http://web.test' + cesta); await p.waitForTimeout(300);
  return p;
};
let chyb = 0;
for (const cesta of CESTY) {
  const p = await otevri(cesta, 1440);
  const celkem = await p.evaluate(() => [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter((e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return e.tabIndex >= 0 && !e.disabled && r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && !e.closest('[hidden]') && !(e.closest('details:not([open])') && e.tagName !== 'SUMMARY'); }).length);   // obsah zavřeného rozbalovacího bloku se nepočítá
  const videno = new Set(); const spatne = [];
  for (let i = 0; i < celkem + 15; i++) {
    await p.keyboard.press('Tab');
    const stav = await p.evaluate(() => {
      const e = document.activeElement; if (!e || e === document.body) return null;
      const c = getComputedStyle(e), r = e.getBoundingClientRect();
      if (!e.dataset.kl) e.dataset.kl = String(Math.random());
      return { id: e.dataset.kl, popis: `<${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : ''}> „${(e.innerText || e.getAttribute('aria-label') || e.name || '').trim().replace(/\s+/g, ' ').slice(0, 40)}“`,
        obrys: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2, videt: r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth, svg: !!e.closest('svg') };
    });
    if (!stav) continue;
    if (videno.has(stav.id)) break;   // kolečko se uzavřelo
    videno.add(stav.id);
    if (!stav.videt) spatne.push(stav.popis + ': prvek je mimo obrazovku');
    else if (!stav.obrys && !stav.svg) spatne.push(stav.popis + ': bez viditelného rámečku');
  }
  console.log(`${cesta}: klávesou Tab dosažitelných ${videno.size} z ${celkem} prvků${spatne.length ? '' : ', všechny s rámečkem'}`);
  if (videno.size < celkem) { chyb++; console.log('   POZOR: některé prvky nejsou klávesnicí dosažitelné'); }
  spatne.slice(0, 10).forEach((s) => console.log('   - ' + s)); chyb += spatne.length;
  await p.close();
}
// Menu na telefonu: otevřít klávesou Enter, zavřít klávesou Escape, kurzor se vrátí na tlačítko.
const t = await otevri('/', 390);
await t.focus('.menu-toggle'); await t.keyboard.press('Enter');
const otevrene = await t.getAttribute('.menu-toggle', 'aria-expanded');
await t.keyboard.press('Tab'); const vMenu = await t.evaluate(() => !!document.activeElement.closest('#mobile-nav'));
await t.keyboard.press('Escape');
const zavrene = await t.getAttribute('.menu-toggle', 'aria-expanded'); const zpet = await t.evaluate(() => document.activeElement.classList.contains('menu-toggle'));
const menuOk = otevrene === 'true' && vMenu && zavrene === 'false' && zpet;
console.log(`Menu na telefonu klávesnicí: ${menuOk ? 'otevře se, Tab vejde do menu, Escape zavře a vrátí kurzor' : 'NEFUNGUJE (' + [otevrene, vMenu, zavrene, zpet].join(', ') + ')'}`);
if (!menuOk) chyb++;
await b.close();
console.log(chyb ? `Nálezů: ${chyb}` : 'Klávesnice: bez nálezů.');
process.exit(chyb ? 1 : 0);
