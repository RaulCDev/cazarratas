// Language: English by default, Spanish as an option in Settings. Changing it reloads the page.
const KEY = 'cazarratas-idioma';
let l = 'en'; try { if (globalThis.localStorage?.getItem(KEY) === 'es') l = 'es'; } catch { /* no storage: stay in English */ }
export const IDIOMA = l, LOCALE = { en: 'en-US', es: 'es-ES' };
export const T = (en, es) => (IDIOMA === 'es' ? es : en);
export function cambiaIdioma(n) { try { localStorage.setItem(KEY, n); } catch { return; } location.reload(); }
// static page: every translatable element carries its Spanish text in data-es / data-es-title
export function traduce() {
  document.documentElement.lang = IDIOMA; if (IDIOMA !== 'es') return;
  for (const o of document.querySelectorAll('[data-es]')) o.textContent = o.dataset.es;
  for (const o of document.querySelectorAll('[data-es-title]')) o.title = o.dataset.esTitle;
  for (const o of document.querySelectorAll('[data-es-aria]')) o.setAttribute('aria-label', o.dataset.esAria);
}
