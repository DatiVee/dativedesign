/*
 * Po `vite build`: osobny HTML dla każdej podstrony + mapa strony.
 *
 * Strona jest aplikacją React (SPA), więc bez tego każdy adres dostawał ten sam index.html
 * z tytułem i canonical strony głównej – aż do uruchomienia JavaScriptu. Wyszukiwarki
 * radzą sobie z tym gorzej, a podglądy linków (Facebook, Messenger, LinkedIn) wcale.
 *
 * Skrypt bierze zbudowany dist/public/index.html i dla każdej trasy zapisuje kopię
 * z właściwym <html lang>, <title>, opisem, canonical, hreflang i og:/twitter:.
 * Treść strony nadal renderuje React. Serwer (server/index.ts) wysyła te pliki po ścieżce.
 *
 * Tytuły i opisy: client/src/seo/pageMeta.ts (te same, których używają strony w przeglądarce).
 * Uruchamiane przez `npm run build`; ręcznie: `npx tsx scripts/prerender.ts [katalog]`.
 */
import fs from "node:fs";
import path from "node:path";
import { getBlogPosts, getProjects, getServices } from "@/data/localizedSiteContent";
import {
  getBlogPostPath,
  getPortfolioDetailPath,
  getServicePath,
  getStaticPath,
  switchLocalePath,
  type Locale,
} from "@/lib/localeRoutes";
import {
  getBlogPostPageMeta,
  getProjectPageMeta,
  getServicePageMeta,
  getStaticPageMeta,
  type PageMeta,
  type StaticMetaKey,
} from "@/seo/pageMeta";
import { SERVICE_PAGE_SLUGS } from "@/siteConfig";

const SITE_URL = "https://dativedesign.com";
const LOCALES: Locale[] = ["pl", "en"];
const STATIC_KEYS: StaticMetaKey[] = ["home", "about", "portfolio", "reviews", "faq", "blog", "privacy"];

type RouteEntry = PageMeta & {
  path: string;
  locale: Locale;
  /** priorytet w sitemap.xml */
  priority: number;
};

function collectRoutes(): RouteEntry[] {
  const routes: RouteEntry[] = [];

  for (const locale of LOCALES) {
    const localeWeight = locale === "pl" ? 0 : 0.1;

    for (const key of STATIC_KEYS) {
      const base = key === "home" ? 1 : key === "privacy" ? 0.3 : 0.8;
      routes.push({ ...getStaticPageMeta(key, locale), path: getStaticPath(locale, key), locale, priority: base - localeWeight });
    }

    const services = getServices(locale);
    for (const slug of SERVICE_PAGE_SLUGS) {
      const service = services.find((entry) => entry.slug === slug);
      if (!service) throw new Error(`Brak usługi "${slug}" w danych (${locale}).`);
      routes.push({ ...getServicePageMeta(service, locale), path: getServicePath(locale, slug), locale, priority: 0.9 - localeWeight });
    }

    for (const project of getProjects(locale)) {
      routes.push({ ...getProjectPageMeta(project), path: getPortfolioDetailPath(locale, project.slug), locale, priority: 0.6 - localeWeight });
    }

    for (const post of getBlogPosts(locale)) {
      routes.push({ ...getBlogPostPageMeta(post), path: getBlogPostPath(locale, post.slug), locale, priority: 0.7 - localeWeight });
    }
  }

  const seen = new Set<string>();
  for (const route of routes) {
    if (seen.has(route.path)) throw new Error(`Zduplikowana trasa: ${route.path}`);
    seen.add(route.path);
  }
  return routes;
}

function escapeAttr(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeText(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Podmienia dokładnie jedno wystąpienie – inaczej przerywa budowanie (zmieniony szablon = błąd, nie cicha usterka). */
function replaceOnce(html: string, pattern: RegExp, replacement: string, label: string) {
  const matches = html.match(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`));
  if (!matches || matches.length !== 1) {
    throw new Error(`index.html: oczekiwano jednego znacznika "${label}", znaleziono ${matches?.length ?? 0}.`);
  }
  return html.replace(pattern, () => replacement);
}

function alternates(route: RouteEntry) {
  const pl = route.locale === "pl" ? route.path : switchLocalePath(route.path, "pl");
  const en = route.locale === "en" ? route.path : switchLocalePath(route.path, "en");
  return { pl: `${SITE_URL}${pl}`, en: `${SITE_URL}${en}` };
}

function renderPage(template: string, route: RouteEntry) {
  const url = `${SITE_URL}${route.path}`;
  const alt = alternates(route);
  const ogLocale = route.locale === "en" ? "en_US" : "pl_PL";
  const ogLocaleAlt = route.locale === "en" ? "pl_PL" : "en_US";
  const title = escapeAttr(route.title);
  const description = escapeAttr(route.description);

  let html = template;
  html = replaceOnce(html, /<html lang="[^"]*">/, `<html lang="${route.locale}">`, "html lang");
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeText(route.title)}</title>`, "title");
  html = replaceOnce(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`, "description");
  html = replaceOnce(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`, "og:title");
  html = replaceOnce(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`, "og:description");
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`, "og:url");
  html = replaceOnce(html, /<meta property="og:locale" content="[^"]*" \/>/, `<meta property="og:locale" content="${ogLocale}" />`, "og:locale");
  html = replaceOnce(html, /<meta property="og:locale:alternate" content="[^"]*" \/>/, `<meta property="og:locale:alternate" content="${ogLocaleAlt}" />`, "og:locale:alternate");
  html = replaceOnce(html, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${title}" />`, "twitter:title");
  html = replaceOnce(html, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${description}" />`, "twitter:description");
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`, "canonical");
  html = replaceOnce(html, /<link rel="alternate" hreflang="pl" href="[^"]*" \/>/, `<link rel="alternate" hreflang="pl" href="${alt.pl}" />`, "hreflang pl");
  html = replaceOnce(html, /<link rel="alternate" hreflang="en" href="[^"]*" \/>/, `<link rel="alternate" hreflang="en" href="${alt.en}" />`, "hreflang en");
  html = replaceOnce(html, /<link rel="alternate" hreflang="x-default" href="[^"]*" \/>/, `<link rel="alternate" hreflang="x-default" href="${alt.pl}" />`, "hreflang x-default");
  if (route.path !== "/" && route.path !== "/en") {
    html = html.replaceAll("og-dative-ribbon-v1.jpg", "og-image.jpg");
    html = html.replace(/^    <meta property="og:image:(?:width|height|alt)"[^\n]*\n/gm, "");
  }
  return html;
}

function outputFile(outDir: string, routePath: string) {
  if (routePath === "/") return path.join(outDir, "index.html");
  return path.join(outDir, ...routePath.split("/").filter(Boolean), "index.html");
}

function renderSitemap(routes: RouteEntry[]) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = routes.map((route) => {
    const alt = alternates(route);
    return [
      "  <url>",
      `    <loc>${SITE_URL}${route.path}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      `    <priority>${route.priority.toFixed(1)}</priority>`,
      `    <xhtml:link rel="alternate" hreflang="pl" href="${alt.pl}" />`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${alt.en}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${alt.pl}" />`,
      "  </url>",
    ].join("\n");
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}

function main() {
  const outDir = path.resolve(process.argv[2] ?? "dist/public");
  const templatePath = path.join(outDir, "index.html");
  if (!fs.existsSync(templatePath)) throw new Error(`Brak ${templatePath} – najpierw uruchom vite build.`);

  const template = fs.readFileSync(templatePath, "utf-8");
  const routes = collectRoutes();

  for (const route of routes) {
    const file = outputFile(outDir, route.path);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, renderPage(template, route), "utf-8");
  }
  fs.writeFileSync(path.join(outDir, "sitemap.xml"), renderSitemap(routes), "utf-8");

  console.log(`[prerender] ${routes.length} stron + sitemap.xml w ${path.relative(process.cwd(), outDir) || "."}`);
}

main();
