import { translations, type Locale, type TranslationKey } from './translations';
import pocty from '../data/katalog-pocty.json';

/** Počty z katalogu se do textů nepíšou ručně. V překladech stojí značka, například {sily},
 *  a tady se nahradí hodnotou ze src/data/katalog-pocty.json (vyrábí ho obsah/vyrob.sh z katalogu). */
const dosad = (text: string) => text.replace(/\{(\w+)\}/g, (cele, klic) => (klic in pocty ? String((pocty as Record<string, unknown>)[klic]) : cele));

export function useTranslations(locale: string | undefined) {
  const lang = (locale ?? 'cs') as Locale;
  return (key: TranslationKey) => dosad(translations[lang]?.[key] ?? translations['cs'][key]);
}

/** Nezlomitelné mezery pro český text z datových souborů: po jednopísmenné předložce a mezi číslem a jednotkou. */
export function nbsp(text: string, locale: string | undefined) {
  if (locale === 'en') return text;
  return text
    .replace(/(^|[\s(„])([ksvzouaiKSVZOUAI]) /g, '$1$2\u00a0')
    .replace(/(\d) (%|mld\.|mil\.|tis\.|let|Kč|USD|míst|hrdel|km|cm|dní|sil|vazeb)/g, '$1\u00a0$2')
    .replace(/(\d{1,2}\.) (\d{1,2}\.) (\d{4})/g, '$1\u00a0$2\u00a0$3')
    .replace(/(\d) (\d{3})(?!\d)/g, '$1\u00a0$2');
}

export function getAlternatePath(locale: string | undefined, path: string = '/') {
  if (!locale || locale === 'cs') {
    return `/en${path}`;
  }
  return path;
}
