# Vygeneruje stránku /megatrendy (vlajková loď webu) z hotových dílů:
#  - mapa vazeb z katalogu (gen_mapa.py -> mapa_frag.json),
#  - sekce „Čísla“ a „Metoda“ (animace, tři pravidla, ukázka rozcestí) z vygenerované /prednasky,
#  - zeď čísel a film vkládá obálka stránky src/pages/megatrendy.astro (upravuje se ručně) na místa značek <!--ZED--> a <!--FILM-->.
import json, re
import os; S = os.environ['GEN'].rstrip('/') + '/'  # kořen generátoru, nastavuje vyrob.sh
pr = open(S + 'astro/src/data/prednasky.html', encoding='utf8').read()
M = json.load(open(S + 'mega/mapa_frag.json', encoding='utf8'))
anim = open(S + 'astro/src/scripts_pr_animace.js', encoding='utf8').read()
mapjs = open(S + 'mega/mapa.js', encoding='utf8').read()


def sekce(sid):
    i = pr.index(f'<section class="section' + ('' if sid == 'cisla' else ' method') + f'" id="{sid}"')
    return pr[i:pr.index('</section>', i) + len('</section>')]


def nahrad(s, a, b):
    assert s.count(a) == 1, a[:70]
    return s.replace(a, b)


N = ' '
# Počty z katalogu se do textu nepíšou číslem. Stojí tu značky [[sily]], [[vazby]], [[trendy]], [[nejistoty]],
# [[tvrzeni]] a [[stav]]; hodnoty za ně dosadí stránka při stavbě webu ze src/data/katalog-pocty.json
# (ten vyrábí obsah/pocty.py z katalogu). [[z_sily]] je číslo i s předložkou („z 85“, „ze 76“).
SPREJ = json.load(open(os.environ['REPO'].rstrip('/') + '/src/data/sprej.json', encoding='utf8'))


def sprej(slovo, em):
    """Nasprejované slovo jako obrázek (vyrábí obsah/sprej/vyrob.mjs); text slova zůstává v HTML pro čtečky a vyhledávače."""
    r = SPREJ[slovo]
    return (f'<span class="sprej" data-text="{r["text"]}" style="font-size:{em}em;--sirka:{r["sirka_em"]}em;--pod:{r["pod_ucarim_em"]}em;--pomer:{r["sirka_px"]} / {r["vyska_px"]}">'
            f'<span class="sr-only">{r["text"]}</span><img src="/images/sprej/{slovo}.webp" alt="" aria-hidden="true" width="{r["sirka_px"]}" height="{r["vyska_px"]}" decoding="async"></span>')


cisla = sekce('cisla')
cisla = cisla.replace('čím David chodí na pódium', 'čím chodím na pódium')
assert 'čím chodím na pódium' in cisla
# Výzva pod čísly se na této stránce stěhuje do oranžového pruhu na konci (za film).
m = re.search(r'\s*<p class="wow-cta">.*?</p>', cisla, re.S)
assert m and 'Ve vašem oboru budou rozhodovat jiná čísla' in m.group(0), 'výzva pod čísly'
cisla = cisla[:m.start()] + cisla[m.end():]
assert '#poptavka' not in cisla

metoda = sekce('metoda')
metoda = nahrad(metoda, '<p class="eyebrow">Co stojí za každým vystoupením</p>', '<p class="eyebrow">Jak katalog funguje</p>')
metoda = nahrad(metoda, '<h2 id="metoda-title">Mapa [[sily]]&nbsp;sil <em>s&nbsp;výhledem do roku 2032</em></h2>',
                '<h2 id="metoda-title">Podle čeho poznáme, <em>která budoucnost přichází</em></h2>')
metoda = nahrad(metoda, '<p>O&nbsp;stárnutí, AI, klimatu i&nbsp;geopolitice se píšou samostatné knihy a&nbsp;pořádají samostatné konference. Katalog Megatrendy a&nbsp;nejistoty je dává na jednu mapu, protože firma je potkává všechny najednou.</p>',
                '<p>Každá [[z_sily]]&nbsp;sil má v&nbsp;katalogu vlastní kartu s&nbsp;ověřenými čísly, hypotézami a&nbsp;ukazateli. Karty vznikají podle tří pravidel.</p>')
# Příklad rozcestí je na této stránce samostatný světlý pruh, ne součást tmavé sekce o metodě.
i = metoda.index('<div class="fork-ex">')
j = metoda.rindex('</div>', 0, metoda.rindex('</div>', 0, metoda.rindex('</section>')))
fork = metoda[i:j + len('</div>')]
assert fork.count('<div') == fork.count('</div>'), 'příklad rozcestí: nesedí značky'
metoda = metoda[:i].rstrip() + '\n      </div>\n    </section>'
assert metoda.count('<div') == metoda.count('</div>'), 'metoda: nesedí značky'
rozcesti = f"""<section class="section rozcesti" id="rozcesti" aria-label="Příklad rozcestí">
      <div class="wrap">
        {fork}
      </div>
    </section>"""

hero = f"""<section class="hero mega-hero" aria-labelledby="mega-title">
      <div class="wrap mega-top">
        <div class="mega-text">
          <p class="eyebrow">Katalog · horizont 2032 · stav [[stav]]</p>
          <h1 id="mega-title">Megatrendy a&nbsp;{sprej('nejistoty', 1.12)}</h1>
          <div class="mega-lead one">
            <p>Katalog sleduje, co se do roku 2032 stane s&nbsp;penězi, prací, technologiemi a&nbsp;státem, a&nbsp;předem říká, podle čeho poznáme, že se směr působení mění. Každé číslo má zdroj, každá teze podmínku, za které neplatí.</p>
            <p>O&nbsp;stárnutí, AI, klimatu i&nbsp;geopolitice se píšou samostatné knihy a&nbsp;pořádají samostatné konference. Katalog je dává na jednu mapu, protože firma je potkává všechny najednou.</p>
          </div>
          <div class="hero-actions"><a class="button" href="#mapa">Prohlédnout mapu</a><a class="button ghost" href="/prednasky/">Přednášky a&nbsp;debaty nad katalogem</a></div>
          <div class="hero-person"><img src="/images/prednasky/foto-gesto.jpg" width="46" height="46" alt=""><div><strong>David Navrátil</strong><span>Hlavní ekonom České spořitelny · katalog sestavuje a&nbsp;pravidelně aktualizuje</span></div></div>
        </div>
        <dl class="mega-stats">
          <div><dt>[[sily]]</dt><dd>sil s&nbsp;výhledem do roku 2032</dd></div>
          <div><dt>[[trendy]]</dt><dd>trendů: směr známe</dd></div>
          <div><dt>[[nejistoty]]</dt><dd>nejistot: rozhodnou data</dd></div>
          <div><dt>[[tvrzeni]]</dt><dd>tvrzení se zdrojem a&nbsp;stupněm spolehlivosti</dd></div>
        </dl>
      </div>
    </section>"""

mapa = f"""<section class="section method mapa" id="mapa" aria-labelledby="mapa-title">
      <div class="wrap">
        <div class="mapa-grid">
          <div class="mapa-box" id="mapa-box">
{M['svg']}
          </div>
          <div class="mapa-side">
            <div class="section-top"><div><p class="eyebrow">Celá mapa · [[sily]]&nbsp;sil · [[vazby]]&nbsp;vazeb</p><h2 id="mapa-title">Nic nestojí <em>samo.</em></h2></div><p>Barva ukazuje tematický svazek, tvar druh síly: plné kolečko je trend, kosočtverec nejistota. Čáry jsou vazby z&nbsp;karet katalogu. Plná čára znamená, že jedna síla druhou posiluje nebo podmiňuje, přerušovaná, že ji oslabuje. Jak silný ten vliv je, čáry neříkají.</p></div>
            <p class="mapa-keys"><span><i class="kt"></i>trend</span><span><i class="kn"></i>nejistota</span><span><i class="ks"></i>posiluje, podmiňuje</span><span><i class="ko"></i>oslabuje</span></p>
            {M['legenda']}
            <div class="mapa-info" id="mapa-info" aria-live="polite"><p class="mapa-hint">Najeďte myší na bod nebo na svazek a&nbsp;uvidíte, s&nbsp;čím souvisí. Kliknutím na bod otevřete jeho detail. Na telefonu klepněte na svazek a&nbsp;pak na sílu v&nbsp;seznamu. Katalog vznikal s&nbsp;důrazem na peníze a&nbsp;rozhodování firem, proto je financím věnována velká část mapy.</p></div>
          </div>
        </div>
        <p class="source">Vazby mezi silami podle karet katalogu Megatrendy a&nbsp;nejistoty, stav [[stav]]. Síla, která patří do víc svazků, je v&nbsp;mapě u&nbsp;prvního z&nbsp;nich. Velikost bodu odpovídá počtu vazeb.</p>
      </div>
      <script type="application/json" id="mapa-data">{M['data']}</script>
    </section>"""

vsechny = f"""<section class="section method vsechny" id="sily" aria-labelledby="sily-title">
      <div class="wrap">
        <h2 id="sily-title">Všech [[sily]]&nbsp;sil podle svazků</h2>
        <p class="vsechny-lead">Každý svazek má jednu zastřešující otázku. Kolečko značí trend, kosočtverec nejistotu.</p>
{M['seznam']}
      </div>
    </section>"""

# Oranžový pruh na konci stránky (za filmem): výzva, která byla dřív pod kartami čísel.
pruh = """<section class="pruh-cta" aria-label="Pozvánka">
      <div class="wrap">
        <p class="pruh-cta-veta">Ve vašem oboru budou rozhodovat jiná čísla. Chcete vědět, která?</p>
        <a class="button ink" href="/prednasky/#kontakt">Domluvit vystoupení</a>
      </div>
    </section>"""

markup_hero = '<div class="pr">\n    ' + hero + '\n</div>\n'
# Stránka se skládá ze tří dílů. Mezi ně obálka (src/pages/megatrendy.astro) vloží zeď čísel a film.
ZED, FILM = '<!--ZED-->', '<!--FILM-->'
markup = ('<div class="pr">\n    ' + '\n\n    '.join([mapa, vsechny]) + '\n</div>\n' + ZED + '\n'
          + '<div class="pr">\n    ' + '\n\n    '.join([cisla, metoda, rozcesti]) + '\n</div>\n' + FILM + '\n'
          + '<div class="pr">\n    ' + pruh + '\n</div>\n')
open(S + 'astro/src/data/megatrendy-uvod.html', 'w', encoding='utf8').write(markup_hero)
assert '—' not in markup + markup_hero and '–' not in markup + markup_hero, 'pomlčka'
bez = re.sub(r'<svg.*?</svg>|<script.*?</script>', '', markup + markup_hero, flags=re.S)
assert not re.search(r'(?<![\d,])(76|276|1&nbsp;902)(?![\d,])', bez), 'ručně psaný počet z katalogu'
open(S + 'astro/src/data/megatrendy.html', 'w', encoding='utf8').write(markup)
print(len(markup), 'B obsah')
