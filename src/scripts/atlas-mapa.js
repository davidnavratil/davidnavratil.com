// Mapa z nití na úvodu Atlasu myšlenek: kreslení, úvodní animace a panel vedle mapy.
// Mapa je pro oči a myš. Bez nich poslouží tlačítka témat a měsíců, panel a seznam všech esejů níže.
import { PLATNA, nite, bilaMista, spojka, nejblizsi } from './atlas-geometrie.js';

const NS = 'http://www.w3.org/2000/svg';
const MESICE = ['Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen', 'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'];
const MESICE_2 = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
const TRVANI = 4200;

const svg = (jmeno, atributy, rodic) => {
  const el = document.createElementNS(NS, jmeno);
  for (const [k, v] of Object.entries(atributy)) el.setAttribute(k, v);
  rodic?.append(el);
  return el;
};
const esc = (s) => String(s).replace(/[&<>"']/g, (z) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]));
// Jednopísmenné předložky a spojky nezůstávají na konci řádku.
const veta = (s) => esc(s).replace(/(^|\s)([ksvzouai])\s/gi, '$1$2&nbsp;');
const pocetEseji = (n) => n + (n === 1 ? ' esej' : n > 1 && n < 5 ? ' eseje' : ' esejů');
const datum = (e) => Number(e.date.slice(-2)) + '. ' + MESICE_2[e.m - 1];

/**
 * @param koren   element #mapa-niti
 * @param priZmene zavolá se, když čtenář přejde na jiný pohled než dvojici (stránka pak uklidí adresu)
 */
export function vytvorMapu({ koren, eseje, nazvy, dvojice, priZmene, kopirujDvojici }) {
  const $ = (s) => koren.querySelector(s);
  const platno = $('.am-platno'), kresba = $('.am-kresba'), panel = $('#am-panel'), popisek = $('.am-popisek');
  const tlacitka = new Map([...koren.querySelectorAll('.am-tema')].map((b) => [b.dataset.tema, b]));
  const mesice = [...koren.querySelectorAll('.am-roky button')];
  const mista = $('#bila-mista'), zpet = $('.am-zpet');
  const podle = new Map(eseje.map((e) => [e.n, e]));
  const celkem = (t) => eseje.filter((e) => e.t.includes(t)).length;
  const uzke = matchMedia('(max-width: 640px)');
  const klid = matchMedia('(prefers-reduced-motion: reduce)');
  let P, linky, prazdna, vrstvaNiti, vrstvaMist, vrstvaPointy, najeta = null;
  let rezim = '', aktualni = null, posledni = dvojice[0], zbyva = dvojice.slice(), bezi = 0;

  function nakresli() {
    P = uzke.matches ? PLATNA.uzke : PLATNA.siroke;
    kresba.replaceChildren();
    kresba.setAttribute('viewBox', `0 0 ${P.sirka} ${P.vyska}`);
    vrstvaNiti = svg('g', {}, kresba); vrstvaMist = svg('g', {}, kresba); vrstvaPointy = svg('g', {}, kresba);
    linky = nite(eseje, P);
    for (const nit of linky.values()) nit.el = svg('path', { class: 'am-nit', d: nit.d, pathLength: 1 }, vrstvaNiti);
    prazdna = new Map(bilaMista(eseje, P).map((m) => [m.a + '|' + m.b, m]));
  }

  function uklid(novy, oranzovy = false) {
    dokonci();
    rezim = novy;
    zrusNajeti();
    vrstvaMist.replaceChildren(); vrstvaPointy.replaceChildren();
    platno.classList.toggle('am-ticho', novy !== '');
    platno.classList.toggle('am-mista', novy === 'mista');
    for (const nit of linky.values()) nit.el.classList.remove('am-videt');
    for (const b of tlacitka.values()) { b.classList.remove('am-pointa'); b.setAttribute('aria-pressed', 'false'); }
    for (const b of mesice) b.setAttribute('aria-pressed', 'false');
    mista.setAttribute('aria-pressed', String(novy === 'mista'));
    zpet.hidden = !['tema', 'mesic', 'esej'].includes(novy);
    panel.classList.toggle('am-panel-pointa', oranzovy);
    if (novy !== 'dvojice') { aktualni = null; priZmene(novy); }
  }
  const ukaz = (podminka) => { for (const [n, nit] of linky) nit.el.classList.toggle('am-videt', podminka(podle.get(n))); };
  const oznac = (temata) => temata.forEach((t) => tlacitka.get(t).classList.add('am-pointa'));
  const odkaz = (e) => `<a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${esc(e.title)}&nbsp;↗</a>`;
  const pristup = (e) => (e.free ? 'Volně' : 'Předplatné');

  function rozsvit(n, animace, zpozdeni = 0) {
    const el = svg('path', { class: 'am-svetlo' + (animace ? ' am-kresli' : ''), d: linky.get(n).d, pathLength: 1 }, vrstvaPointy);
    if (animace) el.style.animationDelay = zpozdeni + 's';
    oznac(podle.get(n).t);
  }

  function dvojiceEseji(d, animace = true) {
    uklid('dvojice', true);
    aktualni = posledni = d;
    zbyva = zbyva.filter((x) => x !== d);
    animace &&= !klid.matches;
    d.pair.forEach((n, i) => rozsvit(n, animace, i * 0.7));
    const [a, b] = d.pair.map((n) => linky.get(n));
    svg('path', { class: 'am-spojka' + (animace ? ' am-objev' : ''), d: spojka(a, b, P) }, vrstvaPointy);
    panel.innerHTML = `<h2>${veta(d.title)}</h2><p>${veta(d.text)}</p><ul class="am-eseje">${d.pair.map((n) => { const e = podle.get(n); return `<li>${odkaz(e)}<small>${datum(e)} · ${pristup(e)}</small></li>`; }).join('')}</ul><button type="button" class="am-odkaz" data-kopirovat>Kopírovat odkaz na dvojici</button>`;
  }
  // Druhé kliknutí na totéž téma nebo měsíc, případně tlačítko v rohu mapy, vrátí mapu celého roku s naposledy ukázanou dvojicí.
  function celyRok() {
    const zapnute = koren.querySelector('.am-mapa [aria-pressed="true"]') ?? tlacitka.get(eseje[0].t[0]);
    dvojiceEseji(posledni, false);
    zapnute.focus({ preventScroll: true });
  }
  const zapnuto = (b) => b.getAttribute('aria-pressed') === 'true';
  function dalsiDvojice() {
    if (!zbyva.length) zbyva = dvojice.filter((x) => x !== aktualni);
    const d = zbyva[Math.floor(Math.random() * zbyva.length)];
    dvojiceEseji(d);
    return d;
  }

  function esej(n) {
    uklid('esej', true);
    rozsvit(n, false);
    const e = podle.get(n);
    panel.innerHTML = `<h2>${odkaz(e)}</h2><p class="am-meta">${datum(e)} · ${pristup(e)} · ${e.t.map((t) => esc(nazvy[t])).join(' a ')}</p><p>${veta(e.thesis)}</p>`;
  }

  // Tlačítka s data-pair, data-other a data-month obsluhuje stránka: otevřou seznam esejů s nastaveným filtrem.
  function tema(t) {
    if (zapnuto(tlacitka.get(t))) return celyRok();
    uklid('tema');
    tlacitka.get(t).setAttribute('aria-pressed', 'true');
    ukaz((e) => e.t.includes(t));
    const sousede = new Map();
    for (const e of eseje) if (e.t.includes(t)) { const s = e.t.find((x) => x !== t); sousede.set(s, (sousede.get(s) ?? 0) + 1); }
    const rada = [...sousede].sort((a, b) => b[1] - a[1] || nazvy[a[0]].localeCompare(nazvy[b[0]], 'cs'));
    panel.innerHTML = `<h2>${esc(nazvy[t])}</h2><p>S čím téma v esejích spojuji:</p><div class="am-sousede">${rada.map(([s, n]) => `<button type="button" data-pair="${esc(t)}" data-other="${esc(s)}">${esc(nazvy[s])} <b>${n}</b></button>`).join('')}</div><button type="button" class="am-odkaz" data-pair="${esc(t)}">Všechny eseje k tématu (${celkem(t)}) ↓</button>`;
  }

  function mesic(m) {
    if (zapnuto(mesice[m - 1])) return celyRok();
    uklid('mesic');
    mesice[m - 1].setAttribute('aria-pressed', 'true');
    ukaz((e) => e.m === m);
    const vydane = eseje.filter((e) => e.m === m);
    // Téma, které má v tomto měsíci největší část svých esejů za celý rok (aspoň tři, jinak nic netvrdíme).
    const [nej] = [...tlacitka.keys()].map((t) => [t, vydane.filter((e) => e.t.includes(t)).length]).filter(([, n]) => n >= 3).sort((a, b) => b[1] / celkem(b[0]) - a[1] / celkem(a[0]));
    panel.innerHTML = `<h2>${MESICE[m - 1]}: ${pocetEseji(vydane.length)}</h2>${nej ? `<p>Nejvíc vyčnívá ${esc(nazvy[nej[0]])}: ${pocetEseji(nej[1])} v tomto měsíci, ${celkem(nej[0])} za celý rok.</p>` : ''}<button type="button" class="am-odkaz" data-pair="" data-month="${m}">Seznam esejů z tohoto měsíce ↓</button>`;
  }

  const adresa = 'davidxnavratil@gmail.com';
  let vybrana = 'AI|Energie';
  const par = (m) => nazvy[m.a] + ' × ' + nazvy[m.b];
  function vyberMisto(klic) {
    const m = prazdna.get(klic);
    if (!m) return;
    vybrana = klic;
    zrusNajeti();
    vrstvaPointy.replaceChildren();
    for (const b of tlacitka.values()) b.classList.remove('am-pointa');
    oznac([m.a, m.b]);
    svg('path', { class: 'am-prazdna am-prazdna-hlavni', d: m.d }, vrstvaPointy);
    if (klic === 'AI|Energie') {
      const [x, y] = m.body[m.body.length >> 1], s = P.sirka * (P === PLATNA.uzke ? 0.24 : 0.15);
      svg('image', { href: '/images/sprej/nic.webp', x: x - s / 2, y: y - s * 0.34, width: s, height: s * 0.68 }, vrstvaPointy);
    }
    $('#am-namet').value = klic;
    const predmet = 'Atlas 2027 · ' + par(m);
    const text = 'Dobrý den, Davide,\r\n\r\nnavrhuji, abyste příští rok propojil tato dvě témata – ' + par(m) + '.\r\n\r\n';
    $('#am-poslat').href = 'mailto:' + adresa + '?subject=' + encodeURIComponent(predmet) + '&body=' + encodeURIComponent(text);
  }
  function bila() {
    uklid('mista', true);
    for (const m of prazdna.values()) svg('path', { class: 'am-prazdna', d: m.d }, vrstvaMist);
    const moznosti = [...prazdna].sort((a,b) => par(a[1]).localeCompare(par(b[1]), 'cs'));
    panel.innerHTML = `<h2>Kterou dvojicí mám začít rok 2027?</h2>
      <p>Každé eseji jsem přiřadil dvě hlavní témata. Z 66 možných dvojic zbývá ${prazdna.size}. Na mapě je poznáte podle tečkovaných čar.</p>
      <label class="am-vyber" for="am-namet">Vyberte čáru na mapě nebo dvojici ze seznamu.</label>
      <select id="am-namet">${moznosti.map(([k,m]) => `<option value="${esc(k)}">${esc(par(m))}</option>`).join('')}</select>
      <a class="am-odkaz" id="am-poslat">Navrhnout dvojici e-mailem ↗</a>
      <p class="am-meta">Dvojici do e-mailu doplním za vás. Můžete připsat i konkrétní otázku.</p>
      <p class="am-meta">${adresa}</p>`;
    $('#am-namet').addEventListener('change', (e) => vyberMisto(e.target.value));
    vyberMisto(prazdna.has(vybrana) ? vybrana : moznosti[0][0]);
  }

  // Úvodní animace: nitě přibývají v pořadí, v jakém eseje vycházely. Jakýkoli zásah čtenáře ji dokončí.
  const rozsvitMesic = (m) => mesice.forEach((b, i) => b.classList.toggle('am-ted', i + 1 === m));
  function dokonci() {
    if (bezi) cancelAnimationFrame(bezi);
    bezi = 0;
    koren.classList.remove('am-uvod');
    rozsvitMesic(0);
    for (const nit of linky.values()) nit.el.classList.add('am-je');
    panel.setAttribute('aria-live', 'polite');
  }
  function prehraj(prvni) {
    if (klid.matches) { dvojiceEseji(prvni, false); return; }
    const rada = [...eseje].sort((a, b) => a.n - b.n), start = performance.now();
    let hotovo = 0;
    koren.classList.add('am-uvod');
    panel.innerHTML = '<p class="am-pocitadlo" aria-hidden="true"><b>0</b> <span></span></p>';
    const cislo = panel.querySelector('b'), jednotka = panel.querySelector('span');
    const krok = (cas) => {
      const cil = Math.min(rada.length, Math.round(Math.max(0, cas - start) / TRVANI * rada.length));
      for (; hotovo < cil; hotovo++) linky.get(rada[hotovo].n).el.classList.add('am-je');
      if (hotovo) { const m = rada[hotovo - 1].m; cislo.textContent = hotovo; jednotka.textContent = MESICE[m - 1].toLowerCase(); rozsvitMesic(m); }
      if (cas - start < TRVANI + 900) bezi = requestAnimationFrame(krok);
      else dvojiceEseji(prvni);
    };
    bezi = requestAnimationFrame(krok);
  }

  // Myš nad nití ukáže název, kliknutí nebo klepnutí otevře esej v panelu.
  function zrusNajeti() { najeta?.remove(); najeta = null; popisek.hidden = true; }
  function podUkazatelem(ev) {
    const bod = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(kresba.getScreenCTM().inverse());
    const dosah = ev.pointerType === 'mouse' ? 9 : 14;
    return nejblizsi(rezim === 'mista' ? prazdna : linky, bod.x, bod.y, dosah);
  }
  platno.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse' || bezi) return;
    zrusNajeti();
    if (ev.target.closest('.am-tema, .am-zpet')) return;
    const id = podUkazatelem(ev);
    if (id === null) return;
    const e = podle.get(id), cil = e ? linky.get(id) : prazdna.get(id);
    najeta = svg('path', { class: 'am-najeta', d: cil.d }, kresba);
    popisek.innerHTML = e ? `${esc(e.title)}<small>${datum(e)} · ${pristup(e)}</small>` : `${esc(nazvy[cil.a])} a ${esc(nazvy[cil.b])}<small>Žádná esej</small>`;
    popisek.hidden = false;
    const r = platno.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    popisek.style.left = Math.max(0, x > r.width - popisek.offsetWidth - 20 ? x - popisek.offsetWidth - 14 : x + 16) + 'px';
    popisek.style.top = (y > r.height - popisek.offsetHeight - 20 ? y - popisek.offsetHeight - 12 : y + 16) + 'px';
  });
  platno.addEventListener('pointerleave', zrusNajeti);
  platno.addEventListener('click', (ev) => {
    const b = ev.target.closest('.am-tema');
    if (b) return tema(b.dataset.tema);
    if (ev.target.closest('.am-zpet')) return celyRok();
    const n = podUkazatelem(ev);
    if (rezim === 'mista') {
      if (n !== null) {
        vyberMisto(n);
        if (panel.getBoundingClientRect().top > innerHeight - 240) mista.scrollIntoView({block:'start'});
      }
      return;
    }
    if (n !== null) esej(n);
  });
  mesice.forEach((b, i) => b.addEventListener('click', () => mesic(i + 1)));
  mista.addEventListener('click', () => {
    if (rezim !== 'mista') return bila();
    dvojiceEseji(dvojice[0]);
    priZmene('uvod');
  });
  panel.addEventListener('click', (ev) => { if (ev.target.closest('[data-kopirovat]')) kopirujDvojici(aktualni); });

  // Přechod přes hranici telefonu (otočení, změna okna): stejná data, jiné rozložení.
  uzke.addEventListener('change', () => { const d = aktualni ?? dvojice[0]; dokonci(); nakresli(); if (rezim === 'mista') bila(); else dvojiceEseji(d, false); });

  nakresli();
  return { dvojice: dvojiceEseji, dalsi: dalsiDvojice, prehraj, bila, ukazuje: () => rezim !== '' };
}
