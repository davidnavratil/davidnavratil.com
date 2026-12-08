// Obrázky pro sdílení (náhled odkazu na sítích a v chatu), 1200 × 630: node obsah/og/vyrob.mjs
//
// Vyrobí obrázky do public/images/og/ (česky i anglicky) a výchozí public/og-image.png a .webp.
// Vzhled: směr 5, Modrý antracit. Písma bere z node_modules/@fontsource, mapu ze src/data/mapa-hero.svg,
// nasprejovaná slova z public/images/sprej/, počty sil z src/data/katalog-pocty.json (ručně se nepíšou).
// Texty obrázků jsou v poli OBRAZKY níže. Když se změní katalog nebo sprej, stačí skript pustit znovu.
// Potřebuje: prohlížeč Chrome v počítači a balíčky playwright a sharp (npm install).
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const url = (p) => pathToFileURL(path.join(R, p)).href;
const pocty = JSON.parse(fs.readFileSync(path.join(R, 'src/data/katalog-pocty.json'), 'utf8'));
const sprejData = JSON.parse(fs.readFileSync(path.join(R, 'src/data/sprej.json'), 'utf8'));
const mapa = fs.readFileSync(path.join(R, 'src/data/mapa-hero.svg'), 'utf8').replace('<svg ', '<svg width="500" height="500" ');

const pismo = (rodina, balik, soubor, vaha) => ['latin', 'latin-ext'].map((sada) =>
  `@font-face{font-family:'${rodina}';font-weight:${vaha};src:url('${url(`node_modules/@fontsource/${balik}/files/${soubor.replace('SADA', sada)}`)}') format('woff2');unicode-range:${sada === 'latin' ? 'U+0000-00FF,U+2000-206F,U+20AC' : 'U+0100-02FF'}}`).join('\n');
const CSS = `
${pismo('Barlow', 'barlow', 'barlow-SADA-400-normal.woff2', 400)}
${pismo('Barlow', 'barlow', 'barlow-SADA-600-normal.woff2', 600)}
${pismo('Barlow Condensed', 'barlow-condensed', 'barlow-condensed-SADA-700-normal.woff2', 700)}
${pismo('Saira Stencil One', 'saira-stencil-one', 'saira-stencil-one-SADA-400-normal.woff2', 400)}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#0D2436;color:#EEF3F7;font-family:Barlow,sans-serif;overflow:hidden;position:relative}
.text{position:absolute;left:72px;top:78px;width:520px}
.vpravo .text{left:628px;width:510px}
.eyebrow{font-size:22px;font-weight:600;color:#67E8F9}
h1{font-family:'Barlow Condensed',sans-serif;font-weight:700;line-height:.98;margin-top:16px;letter-spacing:-.005em}
h1 .pasek{display:inline-block;margin-top:.1em;padding:.03em .14em .06em;background:#EEF3F7;color:#0D2436;transform:rotate(-1.5deg)}
p{font-size:27px;line-height:1.38;color:#C3CEDA;margin-top:30px}
p b{font-family:'Saira Stencil One';font-weight:400;font-size:38px;color:#EEF3F7}
.url{position:absolute;bottom:54px;left:72px;font-size:23px;font-weight:600;color:#EEF3F7}
.vpravo .url{left:628px}
.url span{font-weight:400;color:#9FB2C2}
.mapa{position:absolute;right:54px;top:50px;width:530px;height:530px;border-radius:50%;background:#0A1D2C;box-shadow:0 0 0 1px rgba(159,178,194,.25);display:flex;align-items:center;justify-content:center}
.mapa .hm-e{stroke-width:1;stroke-opacity:.42}.mapa .hm-s{stroke-width:1.8;stroke-opacity:.75}
.foto{position:absolute;left:0;top:0;width:580px;height:630px;background-size:cover;filter:saturate(.6)}
.prechod{position:absolute;left:330px;top:0;width:251px;height:630px;background:linear-gradient(90deg,rgba(13,36,54,0),#0D2436)}
.pruh{position:absolute;left:0;bottom:0;width:1200px;height:10px;background:#FF8A1F}
.sprej{display:inline-block;position:relative;height:.95em;vertical-align:baseline}
.sprej img{position:absolute;left:0;width:100%;height:auto}
`;
const sprej = (slovo, em) => { const r = sprejData[slovo]; return `<span class="sprej" style="font-size:${em}em;width:${r.sirka_em}em"><img src="${url(`public/images/sprej/${slovo}.webp`)}" style="bottom:${-r.pod_ucarim_em}em"></span>`; };
const sMapou = (o) => `<div class="mapa">${mapa}</div><div class="text"><div class="eyebrow">${o.nad}</div><h1 style="font-size:${o.vel}px">${o.titulek}</h1><p style="margin-top:${o.mezera ?? 30}px">${o.veta}</p></div><div class="url">${o.adresa}</div>${o.titulek.includes('class="sprej"') ? '' : '<div class="pruh"></div>'}`;   // oranžový pruh jen tam, kde není sprej (oranžová je na obrázku jednou)
const sFotkou = (o) => `<div class="vpravo"><div class="foto" style="background-image:url('${url(o.foto)}');background-position:${o.poloha}"></div><div class="prechod"></div><div class="text"><div class="eyebrow">${o.nad}</div><h1 style="font-size:${o.vel}px">${o.titulek}</h1><p>${o.veta}</p></div><div class="url">${o.adresa}</div><div class="pruh"></div></div>`;
const N = '&nbsp;';

const OBRAZKY = {
  'uvod': sMapou({ nad: 'Megatrendy · přednášky · analýzy', vel: 68, mezera: 58, titulek: `Mapa světa, který přestal být ${sprej('prehledny', 1.12)}`, veta: `<b>${pocty.sily}</b>${N}sil do roku ${pocty.vyhled}. U${N}každého čísla zdroj, u${N}každé nejistoty test, podle kterého poznám, že se mýlím.`, adresa: 'David Navrátil <span>· davidnavratil.com</span>' }),
  'megatrendy': sMapou({ nad: 'Katalog · výhled do roku 2031', vel: 92, mezera: 70, titulek: `Megatrendy a${N}${sprej('nejistoty', 1.1)}`, veta: `<b>${pocty.trendy}</b>${N}trendů a${N}<b>${pocty.nejistoty}</b>${N}nejistot na jedné mapě. Každé číslo má zdroj.`, adresa: 'davidnavratil.com/megatrendy' }),
  'analyzy': sMapou({ nad: 'Interaktivní analýzy', vel: 80, titulek: 'Analýzy, ve kterých si čísla posunete sami', veta: `Každá začíná otázkou, kterou přineslo dění, a${N}končí tím, co sledovat dál.`, adresa: 'davidnavratil.com/analyses' }),
  'prednasky': sFotkou({ foto: 'public/images/pro-poradatele/david-navratil-podium-gesto.jpg', poloha: '38% 30%', nad: 'Přednášky a debaty s vedením firem', vel: 66, titulek: 'Nevíme, co přijde. <span class="pasek">Víme, podle čeho to poznáme.</span>', veta: `K${N}prognóze i${N}několik scénářů budoucnosti a${N}kroky, které se vyplatí skoro v${N}každém z${N}nich.`, adresa: 'davidnavratil.com/prednasky' }),
  'pro-poradatele': sFotkou({ foto: 'public/images/pro-poradatele/david-navratil-praha.jpg', poloha: '72% 30%', nad: 'Pro pořadatele a média', vel: 66, titulek: 'Co po řečníkovi obvykle sháníte <span style="white-space:nowrap">e-mailem</span>', veta: `Bio ve třech délkách, úvod pro moderátora, fotky a${N}technické nároky. Na jedné stránce.`, adresa: 'davidnavratil.com/pro-poradatele' }),
  // Anglické verze (stránky /en/...)
  'en-uvod': sMapou({ nad: 'Megatrends · talks · analyses', vel: 70, mezera: 58, titulek: `A map for a world that stopped ${sprej('making-sense', 0.9)}`, veta: `<b>${pocty.sily}</b>${N}forces to ${pocty.vyhled}. A source for every number, and for every uncertainty a test that shows when I am wrong.`, adresa: 'David Navrátil <span>· davidnavratil.com/en</span>' }),
  'en-megatrendy': sMapou({ nad: 'Catalogue · outlook to 2031', vel: 88, mezera: 62, titulek: `Megatrends and ${sprej('uncertainties', 0.76)}`, veta: `<b>${pocty.trendy}</b>${N}trends and <b>${pocty.nejistoty}</b>${N}uncertainties on one map. Every number has a source.`, adresa: 'davidnavratil.com/en/megatrendy' }),
  'en-analyzy': sMapou({ nad: 'Interactive analyses', vel: 76, titulek: 'Analyses where you move the numbers yourself', veta: 'Each one starts with a question raised by events and ends with what to watch next.', adresa: 'davidnavratil.com/en/analyses' }),
  'en-prednasky': sFotkou({ foto: 'public/images/pro-poradatele/david-navratil-podium-gesto.jpg', poloha: '38% 30%', nad: 'Keynotes and leadership sessions', vel: 62, titulek: 'We don’t know what’s coming. <span class="pasek">We know how we’ll tell.</span>', veta: 'Alongside the forecast, several scenarios of the future and the steps that pay off in almost all of them.', adresa: 'davidnavratil.com/en/prednasky' }),
  'en-pro-poradatele': sFotkou({ foto: 'public/images/pro-poradatele/david-navratil-praha.jpg', poloha: '72% 30%', nad: 'For organisers and press', vel: 62, titulek: 'What you usually chase a speaker for by e-mail', veta: 'Bio in several lengths, an introduction for the host, photos and technical needs. On one page.', adresa: 'davidnavratil.com/en/pro-poradatele' }),
};

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
const prohlizec = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const list = await prohlizec.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
fs.mkdirSync(path.join(R, 'public/images/og'), { recursive: true });
for (const [jmeno, telo] of Object.entries(OBRAZKY)) {
  const f = path.join(tmp, jmeno + '.html');
  fs.writeFileSync(f, `<!doctype html><html lang="${jmeno.startsWith('en-') ? 'en' : 'cs'}"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${telo}</body></html>`);
  await list.goto(pathToFileURL(f).href); await list.evaluate(() => document.fonts.ready); await list.waitForTimeout(300);
  for (const rodina of ['Barlow', 'Barlow Condensed']) if (!(await list.evaluate((r) => document.fonts.check(`28px '${r}'`), rodina))) throw new Error('Nenačetlo se písmo ' + rodina);
  // Nic nesmí přetéct přes okraj obrázku.
  const pres = await list.evaluate(() => [...document.querySelectorAll('.text, .url')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > 1200 || r.bottom > 630; }).length);
  const kolize = await list.evaluate(() => { const t = document.querySelector('.text').getBoundingClientRect(), u = document.querySelector('.url').getBoundingClientRect(); return t.bottom > u.top - 8; });
  // Při ladění velikostí lze pustit s proměnnou NAHLED=1: obrázky se vyrobí i s chybou a ta se jen vypíše.
  if (pres || kolize) { const zprava = `${jmeno}: text se do obrázku nevejde (zmenšete písmo v poli OBRAZKY)`; if (process.env.NAHLED) console.log('POZOR, ' + zprava); else throw new Error(zprava); }
  const png = await list.screenshot({ type: 'png' });
  await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(R, 'public/images/og', jmeno + '.jpg'));
  if (jmeno === 'uvod') { await sharp(png).png({ compressionLevel: 9, palette: false }).toFile(path.join(R, 'public/og-image.png')); await sharp(png).webp({ quality: 84 }).toFile(path.join(R, 'public/og-image.webp')); }
  console.log(jmeno, Math.round(fs.statSync(path.join(R, 'public/images/og', jmeno + '.jpg')).size / 1024) + ' kB');
}
await prohlizec.close(); fs.rmSync(tmp, { recursive: true, force: true });
