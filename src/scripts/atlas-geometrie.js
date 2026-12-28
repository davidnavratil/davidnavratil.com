// Rozložení mapy z nití na úvodu Atlasu myšlenek. Každá esej má dvě témata a kreslí se jako jedna nit mezi nimi.
// Čisté výpočty bez prohlížeče: stejný soubor používá stránka (atlas-mapa.js) i výroba obrázku pro sdílení (obsah/og/vyrob.mjs).
// Poloha témat je volba kvůli čitelnosti, nic neměří. Plocha kruhu roste s počtem esejů.

export const PORADI = ['Rozhodování', 'Společnost', 'Ekonomika', 'Firmy', 'AI', 'Obchod', 'Škola', 'Energie', 'Konflikty', 'Zdraví', 'Rodina', 'Bydlení'];

export const PLATNA = {
  siroke: {
    sirka: 880, vyska: 640, krok: 14, zaklad: 13, rust: 3.5,
    mista: { 'Rozhodování': [272, 290], 'Společnost': [545, 222], 'Ekonomika': [428, 430], 'Firmy': [195, 540], 'AI': [52, 415], 'Obchod': [805, 430], 'Škola': [100, 90], 'Energie': [660, 555], 'Konflikty': [790, 232], 'Zdraví': [32, 250], 'Rodina': [710, 55], 'Bydlení': [385, 55] },
  },
  uzke: {
    sirka: 360, vyska: 462, krok: 5.5, zaklad: 6.5, rust: 1.75,
    mista: { 'Rozhodování': [118, 184], 'Společnost': [238, 150], 'Ekonomika': [197, 286], 'Firmy': [96, 378], 'AI': [28, 280], 'Obchod': [322, 300], 'Škola': [50, 52], 'Energie': [262, 398], 'Konflikty': [312, 192], 'Zdraví': [28, 160], 'Rodina': [308, 46], 'Bydlení': [182, 38] },
  },
};

export const klic = (temata) => [...temata].sort((a, b) => PORADI.indexOf(a) - PORADI.indexOf(b)).join('|');
export const polomer = (platno, pocet) => platno.zaklad + Math.sqrt(pocet) * platno.rust;

function oblouk([x1, y1], [x2, y2], vyklon) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy);
  return [x1, y1, (x1 + x2) / 2 - (dy / l) * vyklon, (y1 + y2) / 2 + (dx / l) * vyklon, x2, y2];
}
export const cesta = (c) => `M${c[0]} ${c[1]}Q${c[2].toFixed(1)} ${c[3].toFixed(1)} ${c[4]} ${c[5]}`;
function body(c) {
  const out = [];
  for (let s = 0.06; s < 0.95; s += 0.04) {
    const u = 1 - s;
    out.push([u * u * c[0] + 2 * u * s * c[2] + s * s * c[4], u * u * c[1] + 2 * u * s * c[3] + s * s * c[5]]);
  }
  return out;
}
const delka = (platno, a, b) => Math.hypot(platno.mista[a][0] - platno.mista[b][0], platno.mista[a][1] - platno.mista[b][1]);

/** Jedna nit pro každou esej: Map z čísla eseje na { d, body }. */
export function nite(eseje, platno) {
  const svazky = new Map(), out = new Map();
  for (const e of eseje) { const k = klic(e.t); if (!svazky.has(k)) svazky.set(k, []); svazky.get(k).push(e); }
  for (const [k, clanky] of svazky) {
    const [a, b] = k.split('|'), stred = delka(platno, a, b) * 0.09;
    clanky.forEach((e, i) => {
      const c = oblouk(platno.mista[a], platno.mista[b], stred + (i - (clanky.length - 1) / 2) * platno.krok);
      out.set(e.n, { d: cesta(c), body: body(c) });
    });
  }
  return out;
}

/** Dvojice témat, které se nepotkaly v žádné eseji. */
export function bilaMista(eseje, platno) {
  const mame = new Set(eseje.map((e) => klic(e.t)));
  return PORADI.flatMap((a, i) => PORADI.slice(i + 1).filter((b) => !mame.has(klic([a, b]))).map((b) => {
    const c = oblouk(platno.mista[a], platno.mista[b], delka(platno, a, b) * 0.07);
    return { a, b, d: cesta(c), body: body(c) };
  }));
}

/** Tečkovaný oblouk mezi prostředky dvou nití: souvislost, kterou odhaluje dvojice esejů. */
export function spojka(prvni, druha, platno) {
  const [x1, y1] = prvni.body[prvni.body.length >> 1], [x2, y2] = druha.body[druha.body.length >> 1];
  return cesta([x1, y1, (x1 + x2) / 2, (y1 + y2) / 2 - platno.vyska * 0.055, x2, y2]);
}

/** Nejbližší prvek k bodu, nebo null. */
export function nejblizsi(prvky, x, y, dosah) {
  let nej = null;
  for (const [id, { body: b }] of prvky) for (let i = 0; i < b.length - 1; i++) {
    const [ax, ay] = b[i], dx = b[i + 1][0] - ax, dy = b[i + 1][1] - ay;
    const s = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    const d = Math.hypot(x - ax - s * dx, y - ay - s * dy);
    if (d < dosah) { dosah = d; nej = id; }
  }
  return nej;
}
