// Vyhledávání v Atlasu myšlenek 2026: node obsah/kontrola/hledani.mjs [slovo ...]
//
// Bez slov ověří, že pády téhož slova najdou stejné eseje, že příbuzná slova drží pohromadě a že se nespojila slova,
// která k sobě nepatří. Se slovy jen vypíše, které eseje najdou. Web není potřeba stavět, na server nic neposílá.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAtlasSearch } from '../../src/scripts/atlas-search.js';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const eseje = JSON.parse(fs.readFileSync(path.join(R, 'src/data/atlas-2026.html'), 'utf8').match(/id="data-atlas">([\s\S]*?)<\/script>/)[1]);
const skript = fs.readFileSync(path.join(R, 'src/scripts/atlas-2026.js'), 'utf8');
const hledej = createAtlasSearch(eseje, JSON.parse(skript.match(/const routes=(\{.*\});/)[1]), JSON.parse(skript.match(/const names=(\{.*?\});/)[1]));
const najdi = (q) => eseje.filter(hledej(q)).map((e) => e.n);

const slova = process.argv.slice(2);
if (slova.length) {
  for (const q of slova) { const n = new Set(najdi(q)); console.log(`${q}: ${n.size}`); for (const e of eseje) if (n.has(e.n)) console.log('   ' + e.title); }
  process.exit();
}
const PADY = ['banka banky bance bankou bankám', 'cena ceny ceně cenu cenou cen', 'důvěra důvěry důvěře důvěru', 'nejistota nejistoty nejistotě nejistotou',
  'investor investora investoři investorů', 'žák žáci žáků žákům', 'trh trhu trhy trzích', 'sazba sazby sazeb', 'továrna továrny továren', 'daň daně daní',
  'problém problému problémy', 'systém systému systémem', 'strach strachu strachem', 'politika politiky politice', 'Evropa Evropy Evropě', 'Čína Číny Čínou',
  'loď lodi lodě loďmi', 'peníze peněz penězi', 'zákazník zákazníci zákazníků', 'hypotéka hypotéky hypoték', 'firma firem firmami'];
const RODINY = ['ekonom ekonomika ekonomie ekonomický', 'svět světový', 'průmysl průmyslový', 'podnik podnikatel', 'kapitál kapitalismus', 'bezpečnost bezpečnostní'];
// Slovo a výraz, který k němu nepatří: [hledané slovo, čísla esejů, které nesmí najít].
const NESPOJIT = [['byt', [13, 129, 145]], ['rada', [3]], ['mír', [44]]];
let chyb = 0;
const chyba = (t) => { chyb++; console.log('CHYBA ' + t); };
for (const r of [...PADY, ...RODINY]) {
  const v = r.split(' ').map((q) => [q, najdi(q)]);
  if (!v[0][1].length || new Set(v.map(([, n]) => n.join())).size > 1) chyba(v.map(([q, n]) => `${q} ${n.length}`).join(', '));
}
for (const [q, ne] of NESPOJIT) { const n = najdi(q).filter((x) => ne.includes(x)); if (n.length || !najdi(q).length) chyba(`${q} najde i nesouvisející eseje ${n}`); }
const prunik = (a, b) => najdi(a).filter((n) => najdi(b).includes(n));
if (prunik('hospoda', 'hospodářství').length) chyba('hospoda se spojila s hospodářstvím');
console.log(chyb ? `Nálezů: ${chyb}` : `Hledání: ${PADY.length + RODINY.length} skupin slov bez nálezů.`);
process.exitCode = chyb ? 1 : 0;
