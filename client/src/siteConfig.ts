/**
 * Tryb działania strony.
 *
 * SHOP_ENABLED = false  -> wizytówka: portfolio, o nas, opinie, blog, kontakt.
 *                          Sklep, koszyk, konfigurator, zapytania o wycenę są ukryte,
 *                          a ich trasy przekierowują na stronę główną.
 * SHOP_ENABLED = true   -> pełna wersja ze sklepem i ścieżką zapytania o wycenę.
 *
 * Zmiana tej jednej stałej przełącza cały serwis (nawigacja, trasy, CTA, sekcje).
 */
export const SHOP_ENABLED = false;

/**
 * Animacja znaku DatiVe w sekcji startowej strony głównej.
 *
 * "vector"    -> konstrukcja wektora: linie pomocnicze, kontur z węzłami, ramka zaznaczenia, wypełnienie;
 *                kursor zaznacza najbliższy węzeł (uchwyty + współrzędne).
 * "particles" -> złote cząsteczki WebGL pod całą stroną (wersja zapisana w commicie ebb1802).
 *
 * Do porównania bez przebudowy: dopisz do adresu ?znak=wektor albo ?znak=czasteczki.
 */
export const HERO_VISUAL: "vector" | "particles" | "ribbon" = "ribbon";

/**
 * Usługi z własną podstroną (strony docelowe reklam i wyszukiwarki).
 * Linkuje do nich stopka i strona główna, a skrypt budowania dodaje je do mapy strony.
 */
export const SERVICE_PAGE_SLUGS = [
  "projekt-logo",
  "branding",
  "projekt-etykiety",
  "projekt-opakowania",
  "projekt-wizytowki",
  "projekt-ulotki",
  "projekt-banera",
  "social-media",
  "projekt-menu",
  "projekt-vouchera",
] as const;
