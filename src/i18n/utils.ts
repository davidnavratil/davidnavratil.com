import { translations, type Locale, type TranslationKey } from './translations';
import pocty from '../data/katalog-pocty.json';

/** Počty z katalogu se do textů nepíšou ručně. V textech stojí značka, například {sily} v překladech
 *  nebo [[sily]] ve stránkách vyráběných ze složky obsah/, a tady se nahradí hodnotou
 *  ze src/data/katalog-pocty.json (vyrábí ho obsah/vyrob.sh z katalogu Megatrendy a nejistoty). */
const MESICE_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function hodnoty(locale: string | undefined): Record<string, string> {
  const en = locale === 'en';
  const tisice = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '\u00a0');
  const [r, m, d] = pocty.verze.split('-').map(Number);
  // „ze 76“, ale „z 85“: předložka podle toho, jak se číslo čte (ze čtyř, ze šesti, ze sedmi, ze sta…)
  const ze = (n: number) => { const t = n >= 100 ? Math.floor(n / 100) : n >= 20 ? Math.floor(n / 10) : n; return n >= 100 && n < 200 ? true : [4, 6, 7, 14, 16, 17].includes(t); };
  return {
    sily: String(pocty.sily), vazby: String(pocty.vazby), trendy: String(pocty.trendy), nejistoty: String(pocty.nejistoty),
    svazky: String(pocty.svazky), vyhled: String(pocty.vyhled),
    tvrzeni: tisice(pocty.tvrzeni_pouzita),
    stav: en ? `${d}\u00a0${MESICE_EN[m - 1]} ${r}` : `${d}.\u00a0${m}.\u00a0${r}`,
    z_sily: `${ze(pocty.sily) ? 'ze' : 'z'}\u00a0${pocty.sily}`,
  };
}
/** Dosadí počty z katalogu do textu nebo do celé stránky. */
export function dosad(text: string, locale?: string) {
  const h = hodnoty(locale);
  return text.replace(/\[\[(\w+)\]\]|\{(\w+)\}/g, (cele, a, b) => h[a ?? b] ?? cele);
}

export function useTranslations(locale: string | undefined) {
  const lang = (locale ?? 'cs') as Locale;
  return (key: TranslationKey) => dosad(translations[lang]?.[key] ?? translations['cs'][key], lang);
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

/** Hlavní čísla na podstránkách: číslice obalí značkou <b>, aby dostaly šablonové písmo (jednotky zůstanou titulkovým).
 *  Týká se karet čísel (.num) a délky formátu (.duration) ve stránkách vyráběných ze složky obsah/. */
export function cislaSablonou(html: string) {
  return html.replace(/(<(strong|span) class="(?:num|duration)[^"]*">)(.*?)(<\/\2>)/g,
    (_c, zac, _t, vnitrek, kon) => zac + vnitrek.replace(/\d[\d,]*/g, (n: string) => `<b>${n}</b>`) + kon);
}
