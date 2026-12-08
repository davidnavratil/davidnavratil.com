# Obsah stránek /prednasky, /megatrendy a /pro-poradatele

Texty, čísla a mapa na těchto třech stránkách se nepíšou přímo v `src/data/`, ale vyrábějí se z této složky.
Soubory v `src/data/` jsou výstup: když je upravíš ručně, další běh `vyrob.sh` úpravu přepíše.

## Jak upravit text

1. Uprav zdroj (viz tabulka níže), nejčastěji `navrh.html`.
2. Spusť `bash obsah/vyrob.sh`. Vypíše, které soubory v `src/data/` se změnily.
3. `npm run build`, pak náhled `npm run preview` (http://localhost:4321/prednasky/ a další).
4. Commit. **Push do `main` web nasadí** (GitHub Actions, zhruba do minuty).

## Co je kde

| Soubor | Co v něm je | Kam se propíše |
|---|---|---|
| `navrh.html` | celý návrh stránky přednášek: hero, čísla, témata, formáty, poptávka, metoda | `/prednasky`, z části i `/megatrendy` a `/pro-poradatele` |
| `gen_astro.py` | vyřízne obsah z návrhu a přizpůsobí ho webu (barvy, nadpisy) | `src/data/prednasky.html` |
| `trim_prednasky.py` | zkrátí /prednasky (2 karty místo 8, krátký blok o katalogu, tlačítko na mobilu) | `src/data/prednasky.html` |
| `doplnky.py` | pozdější ruční doplňky (odkaz na /pro-poradatele) | `src/data/prednasky.html` |
| `mega/gen_mega.py` | stránka /megatrendy: hero, mapa, čísla, metoda | `src/data/megatrendy.html`, `megatrendy-uvod.html` |
| `mega/gen_mapa.py`, `mega/mapa.json` | kruhová mapa sil a vazeb; veřejné názvy sil jsou přímo ve skriptu | mapa na /megatrendy |
| `mega/vety_navrh.json` | veřejné názvy a věty nových nebo přejmenovaných sil, které čekají na Davidovo schválení | mapa na /megatrendy |
| `pocty.py` | počty z katalogu (síly, trendy, nejistoty, vazby, použitá tvrzení, datum stavu) a malá mapa pro úvod | `src/data/katalog-pocty.json`, `mapa-hero.svg` |
| `mega/vety_verejne.json`, `vety_zdroje.json` | jednověté popisy sil a jejich zdroje v detailu mapy | mapa na /megatrendy |
| `mega/gen_poradatele.py` | bio ve třech délkách, úvod pro moderátora, technika | `src/data/pro-poradatele.html` |
| `video/scenar.json`, `gen_film_data.py` | čísla z filmu a jejich zdroje pod přehrávačem | `src/data/film-cisla.json` |
| `video/render.py`, `prekryvy.js` | výroba původního filmu z listopadu 2026; s dnešním scénářem už nefunguje. Film verze v3 se vyrábí v `keynote-library/video/film-web-2026-12-08/` | nikam |
| `sprej/vyrob.mjs`, `sprej/slova.json` | nasprejovaná slova v titulcích jako obrázky | `public/images/sprej/`, `src/data/sprej.json` |
| `kontrola/*.mjs` | kontroly postaveného webu: `mer` (šířky, písmo, dotykové plochy, odkazy), `kontrast` (text na fotkách), `klavesnice` (rámečky a menu), `hlavicky` (pravidla zabezpečení), `vykon` (váha úvodu a Lighthouse), `formulare` (odeslání proti napodobenému serveru) | jen výpis |
| `og/vyrob.mjs` | obrázky pro sdílení 1200 × 630 | `public/images/og/`, `public/og-image.*` |
| `astro/src/scripts_pr_animace.js`, `mega/mapa.js` | skripty animace a mapy, vkládají se do stránky | /megatrendy |
| `mega/pr_extra.css` | doplňkové styly starého vzhledu; od 8. 12. 2026 se nepoužívají, vzhled je celý v `src/styles/pr.css` | nikam |

Ručně (mimo generátor) se upravují: obálky stránek `src/pages/prednasky.astro`, `megatrendy.astro`,
`pro-poradatele.astro`, styly `src/styles/pr.css`, menu a patička v `src/components/`.

## Počty z katalogu se nepíšou ručně

Kolik je sil, trendů, nejistot, vazeb a použitých tvrzení a ke kterému dni katalog je, se na webu nikde nepíše číslem.
V textech stojí značky `[[sily]]`, `[[trendy]]`, `[[nejistoty]]`, `[[vazby]]`, `[[tvrzeni]]`, `[[stav]]` a `[[z_sily]]`
(číslo i s předložkou, tedy „z 85“ nebo „ze 76“). Hodnoty za ně dosadí stránka při stavbě webu
ze `src/data/katalog-pocty.json`. Ten soubor vyrábí `vyrob.sh` z výtahu katalogu.

Když se katalog změní:

1. `python3 obsah/mega/vytah_mapa.py` udělá nový výtah do `obsah/mega/mapa.json`. Vypíše i nesrovnalosti svazků.
2. `bash obsah/vyrob.sh`. Když v katalogu přibyla síla bez veřejné věty nebo se některá přejmenovala, skript skončí chybou
   a řekne, které síly to jsou. Jejich veřejný název a větu doplň do `mega/vety_navrh.json` a nech schválit.
3. `npm run build` a kontrola: `node obsah/kontrola/mer.mjs`.

## Na co pozor

- **Čísla v kartách na /megatrendy a /prednasky jsou z katalogu Megatrendy a nejistoty** (karta 41,9 °C: říjnová data ČSÚ, tvrzení expiruje 31. 1. 2027).
  Katalog je v `~/pracovni/megatrends`. Když se tam změní číslo, které je v kartě na webu, je potřeba ho přepsat v `navrh.html`.
- **Síla se na mapě řadí do svazku podle seznamu členů svazku.** Když v něm chybí, vezme se svazek uvedený na kartě síly.
  Síla bez svazku skončí ve skupině „Bez svazku“.
- Pravidla textů: bez dlouhých pomlček, nezlomitelné mezery dělá `final_nbsp.py`, zdroj na webu nejmenuje banku
  jako autora katalogu, interní názvy sil zůstávají jen v katalogu.
- Skripty běží v dočasné kopii této složky, takže `obsah/` zůstává čistá.

Složeno 22. 11. 2026 z dílčích archivů `megatrends/04_vystupy/web_navrh_final/v14/generatory_*.tgz`
(původně běžely v cloudovém prostoru konverzace). Ověřeno: `vyrob.sh` vyrobí přesně stejné soubory, jaké byly
nasazené v commitu 7db4ba5.

## Anglická verze (/en/megatrendy, /en/prednasky, /en/pro-poradatele)

`obsah/en/en.sh` (volá ho `vyrob.sh`) přeloží hotové české fragmenty podle slovníků `obsah/en/sl_*.json`
a zapíše `src/data/en/*.html`; obálky `src/pages/en/*.astro` vyrobí `gen_stranky.py` z českých obálek.
Když v češtině přibude nebo se změní text, skript vypíše úseky bez překladu a anglické soubory nechá beze změny:
překlad doplňte do příslušného `sl_*.json` (klíč = český úsek, hodnota = anglický) a spusťte `vyrob.sh` znovu.
Film na /megatrendy je česky, anglická stránka ho nemá.

## Mapa sil z katalogu

`python3 obsah/mega/vytah_mapa.py` vytáhne z `megatrends/02_katalog/db/katalog.json` aktivní síly a svazky
do `obsah/mega/mapa.json`. `git diff obsah/mega/mapa.json` pak ukáže, co se v katalogu změnilo, a `bash obsah/vyrob.sh`
změnu promítne do /megatrendy (i anglické; nové věty pak doplnit do `obsah/en/sl_megatrendy.json`).
