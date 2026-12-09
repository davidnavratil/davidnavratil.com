# Úprava textů webu

**Cíl:** upravit české texty obalu webu na jednom místě, bez hledání ve zdrojových souborech.

**Kroky:**

1. David upravuje `TEXTY.md`. Mění jen řádky s textem, řádky se `###` a `<!--` nechává.
2. `TEXTY_00_puvodni.md` je kopie znění před úpravou. Nemění se, slouží k porovnání.
3. Claude porovná oba soubory, změny přenese do zdrojů webu, připraví anglický překlad změněných vět,
   postaví web, pustí kontroly a ukáže náhled. Nasazení až po Davidově ano.

**Podrobnosti:**

- `texty-zdroj.json` říká u každého textu, ze kterého souboru pochází a jak přesně tam zní (včetně značek).
- `vytah.py` soubor `TEXTY.md` vyrobí znovu z aktuálního webu. Pozor: přepíše rozpracované úpravy,
  proto ho pouštět až po přenesení změn.
- Před každým zásahem Clauda do `TEXTY.md` vznikne očíslovaná kopie (`TEXTY_01_...md`), stejně jako u draftů textů.
