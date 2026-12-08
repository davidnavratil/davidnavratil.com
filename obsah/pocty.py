# Počty z katalogu pro web: python3 pocty.py <mapa.json> <mapa_frag.json> <výstupní složka>
#
# Zapíše dva soubory, které web čte při stavbě:
#   katalog-pocty.json  kolik je sil, trendů, nejistot, vazeb a použitých tvrzení a ke kterému dni katalog je.
#                       Z něj se dosazují značky [[sily]], [[vazby]] a další v textech stránek i počty na úvodu.
#   mapa-hero.svg       malá mapa sil pro úvodní stránku.
# Spouští ho obsah/vyrob.sh. Ručně se počty nikam nepíšou; mění se tím, že se znovu udělá výtah z katalogu
# (python3 obsah/mega/vytah_mapa.py) a pustí vyrob.sh.
import json, sys, collections

mapa = json.load(open(sys.argv[1], encoding='utf8'))
frag = json.load(open(sys.argv[2], encoding='utf8'))
out = sys.argv[3].rstrip('/') + '/'

p = dict(frag['pocty'])                       # síly, trendy, nejistoty, vazby, svazky tak, jak je kreslí mapa
p['verze'] = mapa['verze']                    # den, ke kterému katalog je (RRRR-MM-DD)
p['tvrzeni_pouzita'] = mapa['pocty']['tvrzeni_pouzita']   # tvrzení použitá v kartách (rozhodnutí Davida z 8. 12. 2026)
p['vyhled'] = 2031
# Síly podle oblastí pro animaci „pole karet“ na /megatrendy: [oblast, trendů, nejistot], pořadí jako v animaci.
c = collections.Counter((f['oblast'], f['typ'] == 'trend') for f in mapa['faktory'])
PORADI = ['Společnost', 'Ekonomika', 'Technologie', 'Regulace a politika', 'Fyzický svět']
assert {o for o, _ in c} == set(PORADI), 'nová nebo přejmenovaná oblast v katalogu: %s' % ({o for o, _ in c} ^ set(PORADI))
p['oblasti'] = [[o, c[(o, True)], c[(o, False)]] for o in PORADI]
p['neschvalene'] = frag.get('neschvalene', [])   # síly, jejichž veřejný název a věta čekají na schválení
assert p['sily'] == mapa['pocty']['faktory_aktivni'] == p['trendy'] + p['nejistoty']
json.dump(p, open(out + 'katalog-pocty.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
open(out + 'katalog-pocty.json', 'a', encoding='utf8').write('\n')
open(out + 'mapa-hero.svg', 'w', encoding='utf8').write(frag['svg_hero'].replace('[[sily]]', str(p['sily'])) + '\n')
print('počty:', {k: v for k, v in p.items() if k not in ('oblasti', 'neschvalene')})
