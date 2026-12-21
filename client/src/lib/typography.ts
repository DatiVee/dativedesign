/*
 * Polska typografia w tekstach ciągłych:
 * - jednoliterowe spójniki i przyimki (a, i, o, u, w, z) nie zostają na końcu wiersza – twarda spacja po nich,
 * - półpauza nie zaczyna nowego wiersza – twarda spacja przed nią.
 * Działa na zwykłych napisach; obiekty i tablice przechodzi rekurencyjnie (funkcje zostawia bez zmian).
 */

const NBSP = " ";
const SINGLE_LETTER = /(?<=^|[\s („"])([aiouwzAIOUWZ]) /g;
const DASH = / (–|—)/g;

/** Pola, których nie zmieniamy: identyfikatory, adresy plików i klucze używane w API (np. tytuł realizacji w reakcjach). */
const SKIP_KEYS = new Set(["slug", "id", "image", "coverImage", "portfolioSlugs", "title", "href", "src"]);

export function polishText(text: string) {
  return text.replace(SINGLE_LETTER, `$1${NBSP}`).replace(DASH, `${NBSP}$1`);
}

export function polishDeep<T>(value: T): T {
  if (typeof value === "string") return polishText(value) as T;
  if (Array.isArray(value)) return value.map((item) => polishDeep(item)) as T;
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      result[key] = SKIP_KEYS.has(key) ? entry : polishDeep(entry);
    }
    return result as T;
  }
  return value;
}
