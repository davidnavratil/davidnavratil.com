// Formuláře: node obsah/kontrola/formulare.mjs
//
// Vyplní kontaktní formulář na úvodu a poptávkový formulář na /prednasky (česky i anglicky) a odešle je.
// Server se jen napodobuje: skript zachytí, co by stránka poslala na /api/poptavka, a odpoví za něj.
// Ověřuje se tedy stránka (pole, adresa, potvrzení, chybová hláška), ne skutečné doručení e-mailu.
// Skutečné odeslání jde vyzkoušet až na živém webu. Nejdřív web postavte (npm run build).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const D = path.join(R, 'dist');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
const soubor = (p) => { let f = path.join(D, decodeURIComponent(p)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); return fs.existsSync(f) ? f : null; };
const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
let chyb = 0;
const zkus = async (cesta, formular, vypln, stavServeru) => {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  let poslano = null; const chyby = [];
  p.on('pageerror', (e) => chyby.push(e.message));
  p.on('dialog', (d) => d.dismiss());
  await p.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === '/api/poptavka') { poslano = { metoda: r.request().method(), telo: r.request().postData() || '' }; return r.fulfill({ status: stavServeru, contentType: 'application/json', body: stavServeru === 200 ? '{"ok":true}' : '{"ok":false}' }); }
    const f = u.host === 'web.test' ? soubor(u.pathname) : null; if (!f || f.endsWith('.mp4')) return r.abort();
    r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream' });
  });
  await p.goto('http://web.test' + cesta); await p.waitForTimeout(300);
  for (const [pole, hodnota] of Object.entries(vypln)) await p.fill(`${formular} [name="${pole}"]`, hodnota);
  await p.click(`${formular} button[type=submit]`); await p.waitForTimeout(900);
  const zprava = (await p.locator(`${formular} [role=status]`).first().innerText().catch(() => '')).trim();
  const pole = poslano ? [...poslano.telo.matchAll(/name="([^"]+)"/g)].map((m) => m[1]) : [];
  const jsonPole = poslano && poslano.telo.trim().startsWith('{') ? Object.keys(JSON.parse(poslano.telo)) : [];
  const past = poslano ? (/name="(_gotcha|web)"\r?\n\r?\n\r?\n/.test(poslano.telo) || (jsonPole.length && !JSON.parse(poslano.telo).web && !JSON.parse(poslano.telo)._gotcha)) : false;
  const ok = poslano && poslano.metoda === 'POST' && zprava.length > 5 && !chyby.length;
  console.log(`${cesta} ${formular}, server odpoví ${stavServeru}: ${poslano ? 'odesláno ' + poslano.metoda + ' s poli ' + [...new Set([...pole, ...jsonPole])].join(', ') : 'NEODESLÁNO'}; past na roboty ${past ? 'prázdná' : 'NEZJIŠTĚNO'}; hláška: „${zprava.slice(0, 90)}“${chyby.length ? '; chyby skriptu: ' + chyby.join(' | ') : ''}`);
  if (!ok) chyb++;
  await p.close();
};
const kontakt = { name: 'Zkouška Kontroly', email: 'zkouska@example.com', company: 'Zkušební firma', message: 'Zkušební zpráva z kontroly formuláře.' };
for (const c of ['/', '/en/']) { await zkus(c, '.contact-form', kontakt, 200); }
await zkus('/', '.contact-form', kontakt, 500);
for (const c of ['/prednasky/', '/en/prednasky/']) { await zkus(c, '#inquiry', { ...kontakt, date: 'jaro 2027' }, 200); }
await zkus('/prednasky/', '#inquiry', { ...kontakt, date: 'jaro 2027' }, 500);
// Prázdný poptávkový formulář se odeslat nesmí.
{ const p = await b.newPage(); let poslano = false;
  await p.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/api/poptavka') { poslano = true; return r.fulfill({ status: 200, body: '{}' }); } const f = u.host === 'web.test' ? soubor(u.pathname) : null; if (!f || f.endsWith('.mp4')) return r.abort(); r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream' }); });
  await p.goto('http://web.test/prednasky/'); await p.click('#inquiry button[type=submit]'); await p.waitForTimeout(500);
  console.log(`/prednasky/ prázdný formulář: ${poslano ? 'ODESLAL SE  <-- CHYBA' : 'neodeslal se'}; hláška: „${(await p.locator('#sent').innerText()).trim().slice(0, 80)}“`); if (poslano) chyb++; await p.close(); }
await b.close();
console.log(chyb ? `Nálezů: ${chyb}` : 'Formuláře: bez nálezů (doručení e-mailu ověřit až na živém webu).');
process.exit(chyb ? 1 : 0);
