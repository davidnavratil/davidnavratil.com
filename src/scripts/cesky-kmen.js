// České pády pro vyhledávání: slovo zkrátí o pádovou koncovku, takže „banka“, „banky“ i „bankou“ vedou ke stejnému kmeni.
// Pracuje se slovy bez diakritiky a s malými písmeny. Není to úplná čeština: nepravidelná slova patří
// do ručních seznamů v atlas-search.js a sporná slova do VYJIMKY. Po změně spusťte node obsah/kontrola/hledani.mjs.

const KONCOVKY = ['ech', 'ich', 'ach', 'ych', 'ami', 'emi', 'ymi', 'imi', 'eho', 'emu', 'iho', 'imu', 'ovi', 'am', 'um', 'em', 'im', 'ym', 'ou', 'a', 'e', 'i', 'o', 'u', 'y'];
// Slova, jejichž zakončení jen vypadá jako pádová koncovka (problém, strach).
const ZAKLADY = ['problem', 'system', 'objem', 'program', 'vyzkum', 'pojem', 'extrem', 'tandem', 'album', 'fenomen', 'strach', 'uspech', 'neuspech'];
// Slova, která by se bez výjimky přidala k nesouvisejícímu slovu: měna a méně, daň a daný, část a často, siréna a šíření.
const VYJIMKY = new Set('mene meni dany danych casto porad poradi radi sireni tezi teze dava zapada snaze vedel mira miry mire predem nemu nemela'.split(' '));

/** Všechny kmeny, pod kterými se má slovo hledat. Většinou jeden, u měkčení (bance) a vkladného e (sazeb) dva. */
export function kmeny(slovo) {
  if (slovo.length < 4 || /\d/.test(slovo) || VYJIMKY.has(slovo)) return [slovo];
  const zaklad = ZAKLADY.find((z) => slovo === z || (slovo.startsWith(z) && KONCOVKY.includes(slovo.slice(z.length))));
  if (zaklad) return [zaklad];
  const koncovka = KONCOVKY.find((k) => slovo.endsWith(k) && slovo.length - k.length >= 3) ?? '';
  let kmen = slovo.slice(0, slovo.length - koncovka.length);
  kmen = kmen.replace(/^(.{2,}[^aeiouy])e([kc])$/, '$1$2');                                   // výsledek, výsledku
  const vse = [kmen];
  if (['e', 'i', 'ich'].includes(koncovka) && /[^s]c$/.test(kmen)) vse.push(kmen.slice(0, -1) + 'k');   // bance, žáci
  if ((koncovka === 'e' && /[aeiouy]z$/.test(kmen)) || (koncovka === 'ich' && /z$/.test(kmen))) vse.push(kmen.slice(0, -1) + 'h');   // Praze, trzích
  const vkladne = !koncovka && kmen.match(/^(.{2,}[^aeiouy])e([^aeiouykcjt])$/);
  if (vkladne) vse.push(vkladne[1] + vkladne[2]);                                              // sazeb, továren
  if (slovo.endsWith('ove') && slovo.length >= 7) vse.push(slovo.slice(0, -3));                // ekonomové
  return vse;
}
