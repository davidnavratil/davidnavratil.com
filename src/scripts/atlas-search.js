import { kmeny } from './cesky-kmen.js';

export function createAtlasSearch(articles, routes = {}, names = {}) {
  // Doplňky k veřejným anotacím. Čísla odkazují na eseje v ročníku 2026.
  const keywords = {
    5: 'polovodiče litografie', 11: 'cla USA', 20: 'stablecoin',
    31: 'Hormuzský průliv tanker', 33: 'Hormuzský průliv ropa plyn Katar',
    37: 'měnová politika sazby', 40: 'Hormuz ropa',
    41: 'Hormuzský průliv Katar nábytek síra helium hnojiva čipy lepidlo',
    44: 'Hormuz Katar QatarEnergy LNG výměník tepla', 45: 'Hormuz Katar LNG čipy',
    46: 'Hormuzský průliv LNG', 48: 'Hormuz ropa nafta',
    50: 'Silnější regiony', 54: 'rodičovství', 67: 'Pearl Harbor USA embargo sankce ropa',
    73: 'Komenský Bílá hora', 79: 'vedra spánek', 90: 'Homér', 91: 'Homér Achilles',
    92: 'Haber Bosch hnojiva', 93: 'Haber Bosch hnojiva', 94: 'Hormuz dodavatelský řetězec',
    96: 'Rýn Kaub sucho', 98: 'Carlo Cordasco reinvence testování nápadů hypotézy utopené náklady',
    100: 'Homér Sirény Odysseus', 112: 'Adam Smith neviditelná ruka',
    113: 'Duna Frank Herbert', 132: 'školní jídelny stravování',
    136: 'reinvence kariéra', 138: 'de Cos', 139: 'Philip Lane de Cos Rada guvernérů',
    140: 'Jocelyn Bell Burnell Herbert Simon pozornost pulsar kvasar astronomie',
    144: 'George Loewenstein zvědavost',
    145: 'americká prohibice USA alkohol hospoda vynálezy patenty rekombinace inovace Martin Weitzman Michael Andrews',
    146: 'porodnost rodičovství dětské skupiny'
  };
  const words = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').match(/[\p{L}\p{N}]+/gu) || [];
  // Pádové tvary spojuje cesky-kmen.js. Tady jsou nepravidelná slova a výrazy, které mají najít totéž (Hormuz, hormuzský).
  // Slova hledáme celá, aby se nespojila např. hospoda s hospodářstvím.
  const aliases = new Map();
  for (const forms of [
    'hospoda hospody hospodě hospodu hospodo hospodou hospod hospodám hospodách hospodami hostinec hostinci',
    'hospodářský hospodářské hospodářská hospodářskou hospodářských hospodářství',
    'prohibice prohibici prohibicí', 'americká americké americký americkou amerických americkým amerického', 'vynález vynálezy vynálezu vynálezů vynálezem vynálezce vynálezci',
    'patent patenty patentu patentem patentech', 'rekombinace rekombinací rekombinaci',
    'skříň skříni skříně skříním skříních skříněmi skříní', 'nábytek nábytku nábytkem',
    'metanol methanol metanolu metanolem', 'lepidlo lepidla lepidlem lepidel',
    'ropa ropy ropě ropu ropou ropný ropné ropná ropném ropného',
    'nafta naftu nafty naftě naftou', 'plyn plynu plynem', 'hnojivo hnojiva hnojiv hnojivům hnojivy', 'čip čipu čipy čipům čipech',
    'Hormuz Hormuzu Hormuzem hormuzský hormuzská hormuzské hormuzském hormuzským hormuzského',
    'Katar Kataru Katarem katarský katarské katarského katarskou katarském Qatar',
    'výměník výměníku výměníkem výměníky výměnících', 'Japonsko Japonska Japonsku Japonskem japonský japonské japonská',
    'Odysseus Odyssea Odysseovi Odysseem Odyseus Odysea Odysseji Odysseou Odysseův',
    'Siréna Sirény Sirén Sirénám', 'stěžeň stěžně stěžni stěžněm',
    'pulsar pulsaru pulsarem pulsary pulzar pulzaru pulzarem pulzary', 'Bell Bellová Bellové Bellovou',
    'reinvence reinvenci reinvencí reinvention', 'nápad nápady nápadů nápadem nápadech',
    'umělá umělé umělou', 'inteligence inteligenci inteligencí', 'čipový čipová čipové čipového',
    'hypotéka hypotéky hypotéku hypoték hypotéce hypotékou', 'rodič rodiče rodičů rodičům',
    'dítě dítěte dítěti dítětem děti dětí dětem dětmi dětech', 'školka školky školku školce školek školkách',
    'škola školy školu škole školou škol školách', 'jídelna jídelny jídelně jídelnách',
    'firma firmy firmu firem firmě firmou firmám firmách firmami', 'práce práci prací',
    'ekonomika ekonomiky ekonomiku ekonomice ekonomikou', 'rozhodování úsudek úsudku úsudkem',
    'vzdělání vzdělávání', 'inflace inflaci inflací',
    'mzda mzdy mzdě mzdu mzdou mezd mzdám mzdách mzdami', 'dům domu dome domem domy domů domům domech',
    'peníze peněz penězům penězi penězích', 'den dne dni dnu dnem dny dnů dnech', 'hra hry hru hře hrou her hrám hrách',
    'přítel přítele příteli přátelé přátel', 'válka války válku válce válkou válek', 'řád řádu řádem řádů',
    'rada rady radě radou', 'výrobce výrobci výrobců výrobcem výrobcům výrobcích',
    'loď lodi lodě lodí lodím lodích loďmi', 'lidé lidi lidí lidem lidech lidmi', 'Česko Česka Česku ČR český česká české českou českých českým českého'
  ]) {
    const group = words(forms);
    for (const word of group) aliases.set(word, group[0]);
  }
  // Příbuzná slova: stačí jeden tvar od každého, pády si program odvodí.
  const families = new Map();
  for (const family of [
    'ekonom ekonomika ekonomie ekonomický', 'svět světový', 'průmysl průmyslový', 'podnik podnikání podnikat podnikatel',
    'kapitál kapitalismus kapitalista', 'bezpečnost bezpečnostní', 'obchod obchodní obchodník', 'politika politický politik',
    'technologie technologický', 'energie energetický energetika', 'demografie demografický', 'věda vědecký vědec',
    'výzkum výzkumný výzkumník', 'krize krizový', 'stát státní', 'trh tržní', 'banka bankovní bankéř', 'daň daňový',
    'region regionální', 'Evropa evropský', 'Čína čínský', 'Amerika americký USA', 'Rusko ruský Rus',
    'Španěl španělský Španělsko', 'rodina rodinný', 'dítě dětský', 'škola školní', 'test testování testovat', 'plán plánování plánovat',
    'mír mírový', 'vítěz vítězství', 'elita elitářství'
  ]) {
    const members = words(family);
    for (const word of members) for (const key of baseKeys(word)) families.set(key, '#' + members[0]);
  }
  function baseKeys(word) { return aliases.has(word) ? ['=' + aliases.get(word)] : kmeny(word); }
  const keys = word => baseKeys(word).flatMap(key => families.has(key) ? [key, families.get(key)] : [key]);
  const index = new Map();
  for (const a of articles) {
    const notes = Object.values(routes).filter(c => c.steps.includes(a.n))
      .map(c => c.label + ' ' + c.notes[c.steps.indexOf(a.n)]);
    const terms = new Set(words([a.title, a.thesis, a.series, ...notes,
      ...a.t, ...a.t.map(t => names[t]), a.t.includes('AI') ? 'umělá inteligence' : '', keywords[a.n]].join(' ')
      // Bez háčků a čárek by se tyto výrazy pletly s bytem, radou a mírem.
      .replace(/(^|[^\p{L}])(být|řada|na míru)(?!\p{L})/giu, '$1 ')));
    index.set(a.n, { terms, keys: new Set([...terms].flatMap(keys)) });
  }
  const known = new Set([...index.values()].flatMap(entry => [...entry.keys]));
  return query => {
    const tokens = words(query);
    const important = tokens.filter(q => !/^(a|i|v|ve|s|se|z|ze|o|od|na|do|k|ke|u|pro|po)$/.test(q));
    const filters = (important.length ? important : tokens)
      .map(q => {
        if (!aliases.has(q) && (q.length < 3 || /^\d+$/.test(q))) return entry => entry.terms.has(q);
        const wanted = keys(q);
        if (aliases.has(q) || wanted.some(key => known.has(key))) return entry => wanted.some(key => entry.keys.has(key));
        // Nedopsané nebo neznámé slovo hledáme podle začátku.
        return entry => { for (const word of entry.terms) if (word.startsWith(q)) return true; return false; };
      });
    return a => filters.every(match => match(index.get(a.n)));
  };
}
