// Nasprejovaná slova pro web: node obsah/sprej/vyrob.mjs
//
// Co dělá: každé slovo ze slova.json vykreslí stejným receptem jako na slidech (písmo Rubik Spray Paint,
// každé písmeno trochu pootočené, kapky stékající z písmen, cákance kolem, přestřik a zrnitý okraj)
// a uloží ho jako průhledný obrázek do public/images/sprej/. Rozměry zapíše do src/data/sprej.json,
// podle nich web obrázek usadí na řádek titulku. Písmo Rubik Spray Paint se na web nenačítá,
// je potřeba jen tady při výrobě (balíček @fontsource/rubik-spray-paint).
//
// Každé slovo vypadá jinak, ale při opakovaném spuštění stejně: náhoda se odvozuje z textu slova.
// Potřebuje: prohlížeč Chrome v počítači a balíčky playwright a sharp (npm install).
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SLOVA = JSON.parse(fs.readFileSync(path.join(R, 'obsah/sprej/slova.json'), 'utf8'));
const BARVA = '#FF8A1F';   // oranžová pointa
const F = 100;             // velikost písma při kreslení v px; 1 em ve výstupu = F px
const HUSTOTA = 2;         // obrázek je dvakrát jemnější, aby byl ostrý i na telefonu
const NATOCENI = -3;       // stupně, stejně jako na slidech
const FONTY = path.join(R, 'node_modules/@fontsource/rubik-spray-paint/files');

// Náhoda odvozená z textu: stejné slovo dá vždy stejný obrázek.
function nahoda(text) {
  let h = 1779033703 ^ text.length;
  for (const ch of text) { h = Math.imul(h ^ ch.codePointAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  const r = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { mezi: (od, po) => od + (po - od) * r(), vyber: (pole) => pole[Math.floor(r() * pole.length)], zamichej: (pole) => { for (let i = pole.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pole[i], pole[j]] = [pole[j], pole[i]]; } return pole; } };
}

function sprej(text) {
  const n = nahoda(text); const znaky = [...text]; let pismena = ''; let navic = '';
  for (const ch of znaky) {
    if (ch === ' ') { pismena += '<span style="display:inline-block;width:.28em"></span>'; continue; }
    pismena += `<span style="display:inline-block;transform:rotate(${n.mezi(-4, 4).toFixed(1)}deg) translateY(${n.mezi(-0.04, 0.04).toFixed(3)}em)">${ch}</span>`;
  }
  // Kapky stékají jen z písmen, která mají dole dřík nebo oblouk.
  const kde = n.zamichej(znaky.map((c, i) => ('ilthkdbnmuravoz'.includes(c.toLowerCase()) ? i : -1)).filter((i) => i >= 0));
  const pocet = Math.max(2, Math.min(3, Math.floor(znaky.length / 4)));
  for (const i of kde.slice(0, pocet).sort((a, b) => a - b)) {
    const x = ((i + 0.5) / znaky.length) * 100 + n.mezi(-2, 2); const d = n.mezi(0.25, 0.6); const w = n.mezi(0.04, 0.06);
    navic += `<span style="position:absolute;left:${x.toFixed(1)}%;top:66%;width:${w.toFixed(3)}em;height:${d.toFixed(2)}em;border-radius:0 0 1em 1em;background:${BARVA}"></span>`;
    navic += `<span style="position:absolute;left:calc(${x.toFixed(1)}% - ${(w * 0.3).toFixed(3)}em);top:calc(66% + ${(d - w * 0.9).toFixed(2)}em);width:${(w * 1.6).toFixed(3)}em;height:${(w * 1.6).toFixed(3)}em;border-radius:50%;background:${BARVA}"></span>`;
  }
  for (let k = 0; k < 7; k++) {   // cákance nad slovem a pod ním
    const s = n.mezi(0.025, 0.07); const y = n.vyber([n.mezi(-10, 6), n.mezi(92, 112)]);
    navic += `<span style="position:absolute;left:${n.mezi(-6, 104).toFixed(0)}%;top:${y.toFixed(0)}%;width:${s.toFixed(3)}em;height:${s.toFixed(3)}em;border-radius:50%;background:${BARVA};opacity:${n.mezi(0.55, 0.95).toFixed(2)}"></span>`;
  }
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(BARVA.slice(i, i + 2), 16));
  return `<span id="slovo" style="position:relative;font-family:'Rubik Spray Paint';font-weight:400;color:${BARVA};line-height:.9;display:inline-block;transform:rotate(${NATOCENI}deg);padding:0 .08em;white-space:nowrap"><span style="display:inline-block;filter:url(#jemna) drop-shadow(0 0 .07em rgba(${r},${g},${b},.5))">${pismena}</span>${navic}</span>`;
}

const stranka = (text) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:'Rubik Spray Paint';src:url('${pathToFileURL(path.join(FONTY, 'rubik-spray-paint-latin-400-normal.woff2'))}') format('woff2');unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:'Rubik Spray Paint';src:url('${pathToFileURL(path.join(FONTY, 'rubik-spray-paint-latin-ext-400-normal.woff2'))}') format('woff2');unicode-range:U+0100-02FF}
html,body{margin:0;background:transparent}
body{padding:${F}px;font-size:${F}px;line-height:1}
</style>
<svg width="0" height="0" style="position:absolute"><filter id="jemna" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3"/></filter></svg>
<div style="white-space:nowrap"><span id="ucari" style="display:inline-block;width:0;height:0"></span>${sprej(text)}</div>`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sprej-'));
const prohlizec = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const list = await prohlizec.newPage({ viewport: { width: 2000, height: 500 }, deviceScaleFactor: HUSTOTA });
const rozmery = {};
for (const { soubor, text } of SLOVA) {
  const f = path.join(tmp, soubor + '.html'); fs.writeFileSync(f, stranka(text));
  await list.goto(pathToFileURL(f).href); await list.evaluate(() => document.fonts.ready); await list.waitForTimeout(300);
  if (!(await list.evaluate(() => document.fonts.check("100px 'Rubik Spray Paint'")))) throw new Error('Písmo Rubik Spray Paint se nenačetlo.');
  const m = await list.evaluate(() => { const b = document.getElementById('slovo').getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, ucari: document.getElementById('ucari').getBoundingClientRect().top }; });
  // Výřez s rezervou na cákance, kapky a přestřik; prázdný okraj se pak ořízne.
  const okraj = { x: Math.floor(m.x - 0.3 * F), y: Math.floor(m.y - 0.35 * F), width: Math.ceil(m.w + 0.6 * F), height: Math.ceil(m.h + 1.0 * F) };
  const png = await list.screenshot({ clip: okraj, omitBackground: true });
  const { data, info } = await sharp(png).trim({ threshold: 8 }).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toBuffer({ resolveWithObject: true });
  fs.writeFileSync(path.join(R, 'public/images/sprej', soubor + '.webp'), data);
  const vlevo = -info.trimOffsetLeft / HUSTOTA; const nahore = -info.trimOffsetTop / HUSTOTA;
  const z = (v) => Math.round((v / F) * 1000) / 1000;   // přepočet na em
  rozmery[soubor] = { text, sirka_px: info.width, vyska_px: info.height, sirka_em: z(info.width / HUSTOTA), vyska_em: z(info.height / HUSTOTA), pod_ucarim_em: z(okraj.y + nahore + info.height / HUSTOTA - m.ucari) };
  console.log(soubor, `${info.width} × ${info.height} px`, `${Math.round(data.length / 1024)} kB`);
}
await prohlizec.close(); fs.rmSync(tmp, { recursive: true, force: true });
fs.writeFileSync(path.join(R, 'src/data/sprej.json'), JSON.stringify(rozmery, null, 2) + '\n');
