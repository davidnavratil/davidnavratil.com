/**
 * Single source of truth for all analyses.
 * Used by AnalysesSection (landing page), CZ archive, and EN archive.
 *
 * To add a new analysis:
 * 1. Add an entry here
 * 2. Add translation keys in src/i18n/translations.ts (title, desc, why, cta)
 * 3. Add rsync --exclude in .github/workflows/deploy.yml
 */

export interface Analysis {
  /** Translation key — must match analyses.${key}.title etc. in translations */
  key: string;
  /** URL path. Use object for locale-specific hrefs. */
  href: string | { cs: string; en: string };
  /** Preview image path (relative to public/) */
  image: string;
  /** Translation keys for tag badges */
  tags: readonly string[];
  /** Whether the analysis is deployed and accessible (drives public archive display) */
  live: boolean;
  /**
   * Lifecycle status (drives dashboard display; optional):
   *  - 'published' = hotová a publikovaná (obvykle live:true)
   *  - 'drafting'  = aktivně pracuju na ní (obvykle live:false)
   *  - 'research'  = raná fáze, sběr podkladů
   *  - 'archived'  = slepá ulička / opuštěná — skrýt z veřejných stránek
   * Pokud není vyplněno, dashboard odvozuje z `live` flagu.
   */
  status?: 'published' | 'drafting' | 'research' | 'archived';
  /** Year-month for archive display */
  date: string;
}

export const analyses: Analysis[] = [
  {
    key: 'atlas-2026',
    href: '/atlas-2026/',
    image: '/images/og/uvod.jpg',
    tags: ['tag.maps','tag.czech','tag.psychology'],
    live: true,
    status: 'published',
    date: '2026-12',
  },
  {
    key: 'potravinovy-sok',
    // Jazykový přepínač je uvnitř aplikace (localStorage), URL parametr nečte,
    // proto jeden href pro oba jazyky.
    href: '/analyses/potravinovy-sok-2026-27/',
    image: '/images/preview-potravinovy-sok.png',
    tags: ['tag.food', 'tag.supply', 'tag.geopolitics'],
    live: true,
    status: 'published',
    date: '2026-08',
  },
  {
    key: 'rhine-kaub',
    // EN verze webu zatím neexistuje (přepínač je schovaný za EN_READY),
    // proto zatím jeden href pro oba jazyky. Po EN passu přepnout na ?lang=en.
    href: '/analyses/rhine-kaub/',
    image: '/images/preview-rhine-kaub.webp',
    tags: ['tag.trade', 'tag.supply', 'tag.geopolitics'],
    live: true,
    status: 'published',
    date: '2026-08',
  },
  {
    key: 'opportunity-threat',
    href: { cs: '/analyses/opportunity-vs-threat/', en: '/analyses/opportunity-vs-threat/?lang=en' },
    image: '/images/preview-opportunity-threat.webp',
    tags: ['tag.psychology', 'tag.neuroscience', 'tag.risks'],
    live: true,
    status: 'published',
    date: '2026-04',
  },
  {
    key: 'index-regionu',
    href: '/analyses/index-silnejsich-regionu/',
    image: '/images/preview-index-regionu.webp',
    tags: ['tag.data', 'tag.czech', 'tag.elections'],
    live: true,
    status: 'published',
    date: '2026-04',
  },
  {
    key: 'cesta-nafty',
    href: { cs: '/analyses/cesta-nafty/', en: '/analyses/cesta-nafty/?lang=en' },
    image: '/images/preview-cesta-nafty.webp',
    tags: ['tag.energy', 'tag.supply', 'tag.geopolitics'],
    live: true,
    status: 'published',
    date: '2026-04',
  },
  {
    key: 'fertilizer-crisis',
    href: '/analyses/fertilizer-crisis/',
    image: '/images/preview-fertilizer.webp',
    tags: ['tag.geopolitics', 'tag.supply', 'tag.food'],
    live: false,
    status: 'drafting',
    date: '2026-04',
  },
  {
    key: 'hormuz-simulator',
    href: '/analyses/hormuz-energy-simulator/',
    image: '/images/preview-hormuz-simulator.webp',
    tags: ['tag.energy', 'tag.geopolitics', 'tag.supply'],
    live: true,
    status: 'published',
    date: '2026-04',
  },
  {
    key: 'qatar',
    href: '/analyses/qatar-infrastructure/',
    image: '/images/preview-qatar.webp',
    tags: ['tag.geopolitics', 'tag.energy', 'tag.tech'],
    live: true,
    status: 'published',
    date: '2026-03',
  },
  {
    key: 'trust',
    href: '/analyses/trust-in-society/',
    image: '/images/preview-trust.webp',
    tags: ['tag.psychology', 'tag.data', 'tag.czech'],
    live: false,
    status: 'drafting',
    date: '2026-04',
  },
  {
    key: 'hormuz',
    href: { cs: '/analyses/hormuz/', en: '/analyses/hormuz/en/' },
    image: '/images/preview-hormuz.webp',
    tags: ['tag.geopolitics', 'tag.energy', 'tag.supply'],
    live: true,
    status: 'published',
    date: '2026-03',
  },
  {
    key: 'hormuz-chart',
    href: '/analyses/hormuz-chart/',
    image: '/images/preview-hormuz-chart.webp',
    tags: ['tag.geopolitics', 'tag.energy', 'tag.supply'],
    live: true,
    status: 'published',
    date: '2026-06',
  },
  {
    key: 'ree',
    href: { cs: '/analyses/ree-dashboard/', en: '/analyses/ree-dashboard/en/' },
    image: '/images/preview-ree.webp',
    tags: ['tag.minerals', 'tag.china', 'tag.tech'],
    live: false,
    status: 'drafting',
    date: '2026-03',
  },
  {
    key: 'chokepoints',
    href: { cs: '/analyses/uzka-hrdla/', en: '/analyses/uzka-hrdla/?lang=en' },
    image: '/images/preview-chokepoints.webp',
    tags: ['tag.maps', 'tag.trade', 'tag.risks'],
    live: false,
    status: 'drafting',
    date: '2026-03',
  },
  {
    key: 'chloristan-amonny',
    href: { cs: '/analyses/chloristan-amonny/', en: '/analyses/chloristan-amonny/?lang=en' },
    image: '/images/preview-chloristan-amonny.webp',
    tags: ['tag.chemistry', 'tag.defense', 'tag.supply'],
    live: false,
    status: 'drafting',
    date: '2026-05',
  },
];

/** Resolve href for a given locale */
export function getHref(analysis: Analysis, locale: string): string {
  if (typeof analysis.href === 'string') return analysis.href;
  return locale === 'en' ? analysis.href.en : analysis.href.cs;
}
