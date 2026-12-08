// Výkon a přístupnost: node obsah/kontrola/vykon.mjs [cesta ...]
//
// 1) Spočítá, kolik dat stáhne úvodní stránka při prvním zobrazení (cíl: do 1,5 MB bez videa) a ověří,
//    že se video ani film nenačtou dřív, než je stránka zobrazená (film až po kliknutí).
// 2) Pustí Lighthouse v telefonním režimu (cíl: přístupnost aspoň 95, výkon aspoň 80).
// Web si skript na chvíli sám vystaví na tomto počítači (jen po dobu měření) a pak ho zase vypne.
// Lighthouse se stáhne přes npx při prvním spuštění. Nejdřív web postavte (npm run build).
import { chromium } from 'playwright';
import http from 'node:http';
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const spust = promisify(execFile);   // Lighthouse musí běžet vedle, ne místo dočasného serveru
import { fileURLToPath } from 'node:url';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const D = path.join(R, 'dist');
const CESTY = process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/megatrendy/', '/prednasky/', '/pro-poradatele/', '/analyses/', '/en/'];
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp4': 'video/mp4', '.xml': 'text/xml' };
const soubor = (p) => { let f = path.join(D, decodeURIComponent(p.split('?')[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); return fs.existsSync(f) ? f : null; };

// Dočasný server: jako ostrý web komprimuje text a posílá obrázky a písma s dlouhou platností.
const server = http.createServer((req, res) => {
  const f = soubor(req.url); if (!f) { res.writeHead(404); return res.end(); }
  const pripona = path.extname(f); let telo = fs.readFileSync(f);
  const h = { 'Content-Type': MIME[pripona] || 'application/octet-stream', 'Cache-Control': pripona === '.html' ? 'no-cache' : 'public, max-age=31536000' };
  if (pripona === '.mp4' && req.headers.range) {   // přehrávač videa si říká o části souboru
    const [od, doKdy] = req.headers.range.replace('bytes=', '').split('-').map((x) => (x === '' ? null : Number(x)));
    const konec = doKdy ?? telo.length - 1;
    res.writeHead(206, { ...h, 'Content-Range': `bytes ${od}-${konec}/${telo.length}`, 'Accept-Ranges': 'bytes', 'Content-Length': konec - od + 1 });
    return res.end(telo.subarray(od, konec + 1));
  }
  if (/html|css|javascript|svg|json|xml/.test(h['Content-Type']) && /gzip/.test(req.headers['accept-encoding'] || '')) { telo = zlib.gzipSync(telo); h['Content-Encoding'] = 'gzip'; }
  res.writeHead(200, { ...h, 'Content-Length': telo.length }); res.end(telo);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const ZAKLAD = `http://127.0.0.1:${server.address().port}`;
let chyb = 0;

// 1) Váha úvodu a načítání videa
const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
for (const [nazev, w, h] of [['počítač', 1440, 900], ['telefon', 390, 800]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const stazeno = []; let zobrazeno = false; const videaPredem = [];
  await p.route('**/*', (r) => (new URL(r.request().url()).host.startsWith('127.0.0.1') ? r.continue() : r.abort()));   // náhledy ze Substacku se do váhy webu nepočítají
  p.on('response', async (odp) => { const u = new URL(odp.url()); const d = Number(odp.headers()['content-length'] || 0); stazeno.push([u.pathname, d]); if (u.pathname.endsWith('.mp4') && !zobrazeno) videaPredem.push(u.pathname); });
  await p.goto(ZAKLAD + '/', { waitUntil: 'load' }); zobrazeno = true;
  await p.waitForTimeout(2500);
  const bezVidea = stazeno.filter(([u]) => !u.endsWith('.mp4')).reduce((s, [, d]) => s + d, 0);
  const videa = stazeno.filter(([u]) => u.endsWith('.mp4')).map(([u]) => path.basename(u));
  const nejvetsi = stazeno.filter(([u]) => !u.endsWith('.mp4')).sort((a, c) => c[1] - a[1]).slice(0, 4).map(([u, d]) => `${path.basename(u) || 'index.html'} ${Math.round(d / 1024)} kB`).join(', ');
  console.log(`Úvod, ${nazev}: ${(bezVidea / 1048576).toFixed(2)} MB bez videa (${stazeno.length} souborů; největší: ${nejvetsi})`);
  console.log(`   video před zobrazením stránky: ${videaPredem.length ? videaPredem.join(', ') + '  <-- CHYBA' : 'žádné'}; po zobrazení: ${videa.length ? [...new Set(videa)].join(', ') : 'žádné'}`);
  if (bezVidea > 1.5 * 1048576 || videaPredem.length || videa.some((v) => v.includes('kapitolach'))) chyb++;
  await p.close();
}
await b.close();

// 2) Lighthouse v telefonním režimu
for (const cesta of CESTY) {
  const vystup = path.join(R, 'dist', '.lighthouse.json');
  try {
    await spust('npx', ['-y', 'lighthouse@12', ZAKLAD + cesta, '--quiet', '--form-factor=mobile', '--only-categories=performance,accessibility', '--output=json', `--output-path=${vystup}`, '--chrome-flags=--headless=new'], { timeout: 180000, maxBuffer: 1 << 26 });
    const z = JSON.parse(fs.readFileSync(vystup, 'utf8')); fs.unlinkSync(vystup);
    const pr = Math.round(z.categories.accessibility.score * 100), vy = Math.round(z.categories.performance.score * 100);
    const a = z.audits;
    console.log(`Lighthouse ${cesta}: přístupnost ${pr}${pr < 95 ? '  <-- POD 95' : ''}, výkon ${vy}${vy < 80 ? '  <-- POD 80' : ''}  (největší prvek ${a['largest-contentful-paint'].displayValue}, blokování ${a['total-blocking-time'].displayValue}, posun ${a['cumulative-layout-shift'].displayValue})`);
    if (pr < 95 || vy < 80) chyb++;
    for (const ref of z.categories.accessibility.auditRefs) { const au = a[ref.id]; if (au.score !== null && au.score < 1) console.log(`   přístupnost: ${au.title} (${(au.details?.items || []).length} míst)` + ((au.details?.items || []).slice(0, 3).map((i) => '\n      ' + (i.node?.snippet || '').slice(0, 130)).join(''))); }
  } catch (e) { chyb++; console.log(`Lighthouse ${cesta}: nepodařilo se spustit (${String(e.stderr || e.message).split('\n')[0].slice(0, 160)})`); }
}
server.close();
console.log(chyb ? `Nálezů: ${chyb}` : 'Výkon a přístupnost: bez nálezů.');
process.exit(chyb ? 1 : 0);
