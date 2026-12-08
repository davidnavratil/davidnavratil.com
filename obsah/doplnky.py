# Ruční doplňky, které vznikly až po posledním běhu původního řetězce (22. 11. 2026).
# Spouští se jako poslední krok vyrob.sh. Každá úprava musí najít svou kotvu právě jednou, jinak skript spadne.
import os
S = os.environ['GEN'].rstrip('/') + '/'
p = S + 'astro/src/data/prednasky.html'; h = open(p, encoding='utf8').read()
a = '<p class="mail">Nebo rovnou e-mailem: <a href="mailto:davidxnavratil@gmail.com">davidxnavratil@gmail.com</a></p>\n'
b = a + '          <p class="mail">Podklady pro pořadatele (bio, fotky, úvod pro moderátora): <a href="/pro-poradatele/">na jedné stránce</a></p>\n'
assert h.count(a) == 1, 'kotva pro odkaz na /pro-poradatele nenalezena'
h = h.replace(a, b); open(p, 'w', encoding='utf8').write(h); print('doplňky: odkaz na /pro-poradatele na /prednasky')

# --- Vzhled směr 5 (8. 12. 2026) ---
h = open(p, encoding='utf8').read()
def jednou(h, a, b):
    assert h.count(a) == 1, a[:70]
    return h.replace(a, b)
# „Jak to vypadá na pódiu“ je samostatný světlý pruh, ne pokračování tmavé sekce „Kdo bude mluvit“.
h = jednou(h, '        <div class="stage-head">',
           '      </div>\n    </section>\n\n    <section class="section stage" id="podium" aria-label="Jak to vypadá na pódiu">\n      <div class="wrap">\n        <div class="stage-head">')
# Tlačítko „Pozvat na přednášku“ z úvodní stránky vede na /prednasky#kontakt.
h = jednou(h, '<div class="wrap contact-grid">', '<div class="wrap contact-grid" id="kontakt">')
# Fotka v úvodu je přes celou šířku: větší soubor a záběr, kde je tvář vpravo mimo titulek.
h = jednou(h, '<figure class="hero-photo"><img src="/images/prednasky/foto-regiony.jpg" width="1086" height="724" alt="David Navrátil přednáší o regionech před zaplněným sálem, na plátně Orlová a Jablunkov"></figure>',
           '<figure class="hero-photo"><img src="/images/pro-poradatele/david-navratil-podium-gesto.jpg" width="1086" height="724" alt="David Navrátil při výkladu na pódiu"></figure>')
open(p, 'w', encoding='utf8').write(h)
