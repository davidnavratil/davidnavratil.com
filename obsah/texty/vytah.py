# Výtah všech českých textů obalu webu do jednoho souboru k úpravě: python3 obsah/texty/vytah.py
#
# Zapíše obsah/texty/TEXTY.md (soubor, který upravuje David) a obsah/texty/texty-zdroj.json (odkud který text je
# a jeho přesné původní znění včetně značek). Texty se do webu nevracejí samy: po úpravě se TEXTY.md porovná
# s uloženou kopií TEXTY_00_puvodni.md a změny se přenesou do zdrojů (translations.ts, obsah/navrh.html,
# generátory v obsah/, zed-cisel.json) a do anglických slovníků.
import json, re, html, os, sys, io
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(R, 'obsah', 'en'))
import preloz

def cisty(t):
    t = re.sub(r'<span aria-hidden="true">[^<]*</span>', '', t)
    t = re.sub(r'<span class="sprej".*?<img[^>]*></span>', lambda m: '[sprej: ' + re.search(r'data-text="([^"]*)"', m.group(0)).group(1) + ']', t)
    t = re.sub(r'<[^>]+>', '', t)
    t = html.unescape(t).replace(' ', ' ').replace('‑', '-')
    return re.sub(r'\s+', ' ', t).strip()

polozky = []   # (id, stránka, místo, text, zdroj, surový text)
def pridej(pid, stranka, misto, surovy, zdroj):
    t = cisty(surovy)
    if t and re.search(r'[A-Za-zÀ-ž]', t.replace('[[', '').replace(']]', '')):
        polozky.append({'id': pid, 'stranka': stranka, 'misto': misto, 'text': t, 'zdroj': zdroj, 'surovy': surovy})

# 1) Úvodní stránka, seznam analýz: src/i18n/translations.ts (česká část)
ts = io.open(os.path.join(R, 'src/i18n/translations.ts'), encoding='utf8').read()
cs = ts[:ts.index('  en: {')]
T = {}
for m in re.finditer(r"^\s+'([\w.-]+)':\s*('(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\"),?\s*$", cs, re.M):
    v = m.group(2)[1:-1]
    v = re.sub(r'\\u([0-9a-fA-F]{4})', lambda x: chr(int(x.group(1), 16)), v).replace("\\'", "'").replace('\\"', '"')
    T[m.group(1)] = v
U = 'Úvodní stránka'
PORADI = [
 ('Titulek stránky ve vyhledávači a v záložce', ['meta.title']), ('Popis stránky ve vyhledávači', ['meta.description']),
 ('Lišta nahoře', ['nav.analyses', 'nav.speaking', 'nav.newsletter', 'nav.subscribe']),
 ('Úvod: popisek nad titulkem', ['hero.eyebrow']), ('Úvod: titulek (za ním je nasprejované slovo „přehledný“)', ['hero.title']),
 ('Úvod: odstavec', ['hero.sub']), ('Úvod: řádek s rolí', ['hero.identity']), ('Úvod: tlačítka', ['hero.cta.map', 'hero.cta.invite']),
 ('Úvod: počty pod mapou', ['hero.count.forces', 'hero.count.links', 'hero.count.horizon']), ('Úvod: tlačítko pohybu', ['motion.stop', 'motion.start']),
 ('Troje dveře: Prozkoumat', ['doors.explore.kicker', 'doors.explore.title', 'doors.explore.text']),
 ('Troje dveře: Pozvat', ['doors.invite.kicker', 'doors.invite.title', 'doors.invite.text']),
 ('Troje dveře: Číst', ['doors.read.kicker', 'doors.read.title', 'doors.read.text']),
 ('Výčet médií: popisek', ['trust.label']),   # za popisek se níže vloží samotný výčet
 ('Film', ['film.eyebrow', 'film.title', 'film.sources']),
 ('Zeď čísel: titulek, věta a odkaz', ['wall.title', 'wall.lead', 'wall.cta']),
 ('Analýzy: titulek a věta', ['analyses.title', 'analyses.subtitle', 'analyses.open', 'archive.explore.all']),
 ('Newsletter (oranžový pruh)', ['newsletter.title', 'newsletter.desc', 'newsletter.value1', 'newsletter.value2', 'newsletter.value3', 'newsletter.cta', 'newsletter.note']),
 ('Z posledních vydání', ['articles.title', 'articles.subtitle', 'articles.read', 'articles.cta']),
 ('O mně', ['about.title', 'about.lead', 'about.text', 'about.text2', 'about.text3', 'about.stat1', 'about.stat2']),
 ('Přednášky na úvodu', ['speaking.title', 'speaking.desc', 'speaking.case1', 'speaking.case2', 'speaking.case3', 'speaking.tags', 'speaking.cta', 'speaking.organisers']),
 ('Kontakt', ['contact.title', 'contact.desc', 'form.name', 'form.email', 'form.company', 'form.message', 'form.submit', 'form.sending', 'form.success', 'form.error']),
 ('Patička', ['footer.disclaimer']),
]
for misto, klice in PORADI:
    for k in klice:
        pridej('uvod:' + k, U, misto, T[k], 'src/i18n/translations.ts, klíč ' + k)

# Výčet médií je seznam přímo v komponentě; v souboru je jako jeden řádek oddělený čárkami.
tb = io.open(os.path.join(R, 'src/components/TrustBar.astro'), encoding='utf8').read()
media = re.findall(r"'([^']+)'", tb[tb.index('const media = ['):tb.index('];', tb.index('const media = ['))])
polozky.insert([i for i, p in enumerate(polozky) if p['id'] == 'uvod:trust.label'][0] + 1,
               {'id': 'uvod:media', 'stranka': U, 'misto': 'Výčet médií: popisek', 'text': ', '.join(m.replace('\\u00a0', ' ') for m in media), 'zdroj': 'src/components/TrustBar.astro, seznam media', 'surovy': ', '.join(media)})

# 2) Zeď čísel
Z = json.load(open(os.path.join(R, 'src/data/zed-cisel.json'), encoding='utf8'))
for p in Z['pole']:
    c = p['cs']; cislo = ''.join(x[0] for x in c['cislo'])
    for pole, nazev in (('oblast', 'oblast'), ('doba', 'doba'), ('veta', 'věta pod číslem'), ('zdroj', 'krátký zdroj'), ('zdroj_plny', 'plný zdroj po rozbalení')):
        pridej(f"zed:{p['id']}:{pole}", 'Zeď čísel (úvod i Megatrendy)', f"Pole {c['oblast']}, číslo „{cislo}“: {nazev}", c[pole], 'src/data/zed-cisel.json')

# 3) Karty analýz (úvod a seznam analýz)
A = 'Seznam analýz'
for k in ('archive.title', 'archive.subtitle', 'archive.newsletter.title', 'archive.newsletter.cta', 'archive.status.coming'):
    pridej('uvod:' + k, A, 'Stránka se seznamem', T[k], 'src/i18n/translations.ts, klíč ' + k)
ob = io.open(os.path.join(R, 'src/data/obalky.ts'), encoding='utf8').read()
ob = ob[ob.index('const cs'):ob.index('const en')]
OB = {m.group(1): (m.group(2), m.group(3)) for m in re.finditer(r"'([\w-]+)': \{ n: '([^']*)', t: '([^']*)'", ob)}
an = io.open(os.path.join(R, 'src/data/analyses.ts'), encoding='utf8').read()
for key in re.findall(r"key: '([\w-]+)'", an):
    nazev = cisty(T.get(f'analyses.{key}.title', key))
    if key in OB:
        pridej(f'obalka:{key}:n', A, f'Karta „{nazev}“: číslo na obálce', OB[key][0], 'src/data/obalky.ts')
        pridej(f'obalka:{key}:t', A, f'Karta „{nazev}“: věta na obálce', OB[key][1], 'src/data/obalky.ts')
    for cast, co in (('title', 'název'), ('desc', 'popis'), ('why', 'pointa')):
        if f'analyses.{key}.{cast}' in T:
            pridej(f'uvod:analyses.{key}.{cast}', A, f'Karta „{nazev}“: {co}', T[f'analyses.{key}.{cast}'], f'src/i18n/translations.ts, klíč analyses.{key}.{cast}')

# 4) Megatrendy, Přednášky, Pro pořadatele: úseky z vyrobených stránek (bez mapy a seznamu sil, ty jsou z katalogu)
NAZVY = {'mapa': 'Mapa sil', 'sily': 'Všechny síly podle svazků', 'cisla': 'Karty čísel', 'metoda': 'Jak katalog funguje', 'rozcesti': 'Příklad rozcestí', 'pruh-cta': 'Oranžový pruh na konci',
         'mega-hero': 'Úvod stránky', 'hero': 'Úvod stránky', 'kdo': 'Kdo bude mluvit', 'podium': 'Jak to vypadá na pódiu', 'temata': 'Témata', 'formaty': 'Dva formáty', 'poptavka': 'Poptávkový formulář',
         'org-hero': 'Úvod stránky', 'bio': 'Bio', 'uvod': 'Úvod pro moderátora', 'fotky': 'Fotky', 'video': 'Video', 'technika': 'Technika', 'novinari': 'Pro novináře', 'kontakt': 'Kontakt',
         'stagebar': 'Kde vystoupil (pruh pod úvodem)', 'slide-dialog': 'Zvětšený snímek', 'cta-dock': 'Tlačítko dole na telefonu'}
mega = set()
for soubor, stranka in (('megatrendy-uvod.html', 'Megatrendy'), ('megatrendy.html', 'Megatrendy'), ('prednasky.html', 'Přednášky'), ('pro-poradatele.html', 'Pro pořadatele')):
    raw = io.open(os.path.join(R, 'src/data', soubor), encoding='utf8').read()
    for vzor in (r'<svg.*?</svg>', r'<script.*?</script>', r'<ul class="mapa-leg">.*?</ul>', r'<div class="mapa-seznam">.*?</details>\s*</div>'):
        raw = re.sub(vzor, '', raw, flags=re.S)
    r = preloz.rozbor(raw)
    # kde která sekce začíná (značka section, případně pojmenovaný pruh), aby šel každý text přiřadit k místu na stránce
    zacatky = []
    for m in re.finditer(r'<(?:section|dialog|div class="stagebar"|a class="cta-dock")[^>]*>', raw):
        t = m.group(0); i = re.search(r'id="([\w-]+)"', t); c = re.search(r'class="([^"]+)"', t)
        zacatky.append((m.start(), i.group(1) if i and i.group(1) in NAZVY else (c.group(1).split()[-1] if c else (i.group(1) if i else ''))))
    def misto(pos):
        k = [z for z in zacatky if z[0] <= pos]
        return NAZVY.get(k[-1][1], k[-1][1]) if k else 'Úvod stránky'
    def zacatek(pos):
        k = [z for z in zacatky if z[0] <= pos]
        return k[-1][0] if k else 0
    vse = [(a, t, False) for a, b, t in r.useky + r.volne] + [(a, html.unescape(t), True) for a, b, t in r.atributy]
    # v každé sekci nejdřív viditelné texty v pořadí na stránce, na konci popisy pro čtečky
    for n, (pos, u, atribut) in enumerate(sorted(vse, key=lambda x: (zacatek(x[0]), x[2], x[0]))):
        t = cisty(u)
        if len(t) < 2: continue
        if stranka == 'Megatrendy': mega.add(t)
        elif stranka == 'Přednášky' and t in mega: continue   # společný text (karty čísel, pravidla): upravuje se jednou, u Megatrendů
        pridej(f'{soubor[:-5]}:{n:03d}', stranka, misto(pos) + (' · popisy obrázků a tlačítek pro čtečky' if atribut else ''), u, f'src/data/{soubor} (vyrábí obsah/vyrob.sh)')

# 5) Stránka 404
e = io.open(os.path.join(R, 'src/pages/404.astro'), encoding='utf8').read()
for n, m in enumerate(re.finditer(r'<(h1|p class="chyba-text"|a [^>]*)>([^<{]+)</', e)):
    pridej(f'404:{n}', 'Stránka 404', 'Stránka nenalezena', m.group(2), 'src/pages/404.astro')

# zápis
out = ['# Texty webu davidnavratil.com k úpravě', '',
       'Stav: výtah z živého webu, 9. 12. 2026. Upravuj jen řádky s textem. Řádky začínající `###` a `<!--` nech být, podle nich změny dohledám.',
       'Co nechceš měnit, nech beze změny. Značky v hranatých závorkách (například `[[sily]]`) jsou počty z katalogu a doplní se samy.',
       'Číslo v závorce u místa je dnešní délka textu ve znacích: delší text se nemusí vejít, hlavně na telefonu.',
       'Anglickou verzi připravím ke každé změněné větě já a ukážu ti ji.', '',
       'V souboru nejsou: názvy a věty 85 sil v mapě (jsou z katalogu), čísla ve filmu (mění se s filmem), texty jednotlivých analýz a anglické texty.',
       'Karty čísel a tři pravidla katalogu jsou na Megatrendech i na Přednáškách stejné. V souboru jsou jednou, u Megatrendů.', '']
stranka = misto = None
for p in polozky:
    if p['stranka'] != stranka:
        stranka = p['stranka']; misto = None; out += ['', '---', '', '## ' + stranka, '']
    if p['misto'] != misto:
        misto = p['misto']; out += ['', '### ' + misto, '']
    out += [f"<!-- {p['id']} ({len(p['text'])}) -->", re.sub(r'\{(\w+)\}', r'[[\1]]', p['text']), '']
io.open(os.path.join(R, 'obsah/texty/TEXTY.md'), 'w', encoding='utf8').write('\n'.join(out).rstrip() + '\n')
json.dump(polozky, io.open(os.path.join(R, 'obsah/texty/texty-zdroj.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(polozky), 'textů;', {s: sum(1 for p in polozky if p['stranka'] == s) for s in dict.fromkeys(p['stranka'] for p in polozky)})
assert '—' not in '\n'.join(out) and '–' not in '\n'.join(out), 'dlouhá pomlčka v textech'
