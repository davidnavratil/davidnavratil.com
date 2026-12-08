# Z scenar.json vyrobí data pro seznam „Čísla z filmu a jejich zdroje“ pod přehrávačem (src/data/film-cisla.json).
# Scénář je kopie z keynote-library/video/film-web-2026-12-08/scenar.json (film verze v3). Film se z něj vyrábí tam (film.py),
# tady se z něj bere jen seznam čísel, aby text pod přehrávačem odpovídal tomu, co ve filmu zazní.
import json, re, sys, os
V = os.path.dirname(os.path.abspath(__file__)) + '/'
D = json.load(open(V + 'scenar.json', encoding='utf8'))
NB = ' '
def nb(s):
    s = re.sub(r'(?<![\w])([kKsSvVzZoOuUaAiI]) ', r'\1' + NB, s)
    s = re.sub(r'(\d) (%|mld\.|mil\.|tis\.|tisíc|let|Kč|°C|USD|m³|p\. b\.|nm|roku|míst|hrdel|loď|dní)', r'\1' + NB + r'\2', s)
    s = re.sub(r'(\d{1,2}\.) (\d{1,2}\.) (\d{4})', r'\1' + NB + r'\2' + NB + r'\3', s)
    s = re.sub(r'(\d) (\d{3})(?!\d)', r'\1' + NB + r'\2', s)
    return s
out = []
for s in D['sceny']:
    if not s.get('cislo'): continue
    # Číslo je ve scénáři po částech: "c" číslice, "j" jednotka nebo spojka, "s" šipka (jen u změny v čase).
    cislo = ''.join(' → ' if druh == 's' else text for text, druh in s['cislo']).strip()
    out.append({'oblast': s['oblast'], 'cislo': nb(cislo), 'popis': nb(' '.join(s['veta'])), 'zdroj': nb(s['zdroj'])})
json.dump(out, open(sys.argv[1], 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(out), 'čísel ve filmu')
