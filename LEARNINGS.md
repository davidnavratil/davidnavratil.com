# Přestavba vzhledu obalu webu, prosinec 2026: co se při stavbě ukázalo jinak než v návrhu

Zápis z 8. 12. 2026. Zadání: `~/pracovni/keynote-library/_design/web-2026-12-08/ZADANI-CLAUDE-CODE.md`.
Stav: kroky 0 až 7 hotové ve větvi `vzhled-smer5`, náhled lokálně, nasazení čeká na Davidovo ano.

## Co bylo jinak než v návrhu

- **Katalog se od návrhu změnil víc, než zadání čekalo.** Kromě devíti nových sil se šest dosavadních přejmenovalo
  a jedna z nich (SP-16) změnila téma. Generátor mapy na to upozornil chybou, takže nic neprošlo potichu.
  Příště: po každém výtahu z katalogu porovnat i názvy a věty dosavadních sil, ne jen hledat nové.
- **Podstránky se nepřepisovaly celé.** Návrh kreslil nové značky s řádkovými styly. Web ale vyrábí podstránky řetězem
  skriptů z jednoho starého návrhu a anglická verze visí na českých úsecích textu. Nový vzhled proto vznikl
  přepsáním stylů nad stávajícími značkami a několika cílenými úpravami stavby. Texty tím zůstaly beze změny.
- **Graf regionů zůstal čárový na tmavé kartě.** Návrh kreslí světlou kartu se sloupci, to by znamenalo graf překreslit.
- **Témata na Přednáškách zůstala rozbalovací**, návrh je kreslí jako dvousloupcový seznam.
- **Seznam analýz ukazuje i pět rozpracovaných** se štítkem Připravujeme (zadání: jako dnes), návrh kreslil jen devět zveřejněných.
- **Počty pod mapou v úvodu dostaly vlastní tmavý podklad.** Na světlé části fotky neprošly kontrastem.
- **Tlačítko „Zastavit pohyb“ je pod mapou, ne v rohu úvodu.** V rohu na nižším notebooku zakrývalo počty.
- **Video v podkladu je jen na širší obrazovce.** Na telefonu je fotka, kvůli spotřebě dat a výkonu.
- **Fotka v úvodu Přednášek** je jiný soubor než v návrhu (větší rozlišení) a zabírá pravých 55 % úvodu, aby tvář nebyla pod titulkem.
- **Náhled je lokální**, ne na soukromé adrese na Cloudflare. David to tak zvolil. Skutečný telefon proto vzhled neviděl,
  jen telefonní šířka v panelu prohlížeče.

## Chyby, které jsem udělal, a co je chytilo

- **Smazaný název základní barvy textu.** Při úklidu stylů jsem odebral staré názvy barev a přehlédl, že na jeden z nich
  ještě odkazuje základ stránky. Text bez vlastní barvy zčernal. Měření to nechytilo, protože tyto texty nehlídalo;
  všiml jsem si až na snímku anglické stránky. Oprava: texty bez vlastní barvy jsou teď v kontrole kontrastu.
  Poučení: po úklidu proměnných hledat jejich použití ve všech souborech včetně toho, ze kterého se mažou.
- **Měření výkonu zablokovalo samo sebe.** Dočasný server a Lighthouse běžely v jednom procesu a první verze skriptu
  server po dobu měření zastavila. Stálo to deset minut čekání.
- **Kontroly kontrastu a klávesnice hlásily falešné nálezy** (výřez na zlomku pixelu, sousední titulek, obsah zavřených bloků).
  Každý nález jsem nejdřív ověřil na snímku, teprve pak opravoval web nebo skript.

## Co se osvědčilo

- **Počty z katalogu jako značky** (`[[sily]]`), které se dosazují při stavbě. Anglické slovníky tím přestaly záviset na číslech.
- **Kontroly jako skripty v repozitáři** (`obsah/kontrola/`), ne jednorázová měření. Každý krok šel ověřit znovu.
- **Předání po krocích se třemi bloky.** David rozhodoval jen tam, kde to zadání chtělo (názvy sil, náhled).

## Spotřeba a efektivita

Spotřeba za tuto práci není v místním součtu změřena, zapisuji jen pozorování.

- **Rezerva:** opakované focení celých stránek a čtení dlouhých snímků. Doklad: Megatrendy se fotily a četly pětkrát.
  Příště měřit skriptem a snímek číst až u nálezu. Odhad úspory: nízké desítky procent kontextu u podobné stavby, jistota střední.
  Riziko pro kvalitu: vizuální chyba, kterou měření nevidí (takto se našla černá barva textu). Ověření: jeden snímek každé stránky na konci kroku zůstává povinný.
- **Rezerva:** čtení starého souboru stylů (42 kB), který se stejně celý přepsal. Stačil výpis použitých tříd ze stránek.

## Otevřené

- Texty: David 8. 12. 2026 řekl, že bude potřeba je upravit, ale později.
- Hlídání dat `zkontrolovat_do` u zdi čísel není napojené na týdenní kontrolu.
- Zkušební vodorovná varianta zdi (`?zed=vodorovne`) čeká na rozhodnutí.
