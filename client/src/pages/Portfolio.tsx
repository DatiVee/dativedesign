import { useState } from "react";
import {
  categories,
  categoryName,
  portfolioItems,
  WorkGrid,
} from "@/components/ServiceWork";
import {
  ConceptPage,
  PageCta,
  PageHero,
} from "@/components/concept/ConceptPage";

import { useLocale } from "@/contexts/LocaleContext";

import { usePageMeta } from "@/hooks/usePageMeta";
import { getStaticPageMeta } from "@/seo/pageMeta";

export default function Portfolio() {
  const { locale, getStaticPath } = useLocale();
  const en = locale === "en";
  const [active, setActive] = useState(() => {
    const key = new URLSearchParams(location.search).get("category") || "";
    return categories.includes(key) ? key : "";
  });
  const filtered = portfolioItems(en).filter(
    item => !active || item.category === active
  );
  const count = filtered.length;
  const unit =
    locale === "en"
      ? count === 1
        ? "project"
        : "projects"
      : (
          {
            one: "realizacja",
            few: "realizacje",
            many: "realizacji",
            other: "realizacji",
          } as Record<string, string>
        )[new Intl.PluralRules("pl").select(count)];

  const meta = getStaticPageMeta("portfolio", locale);
  usePageMeta(meta.title, meta.description, {
    locale,
    path: getStaticPath("portfolio"),
  });

  const t =
    locale === "en"
      ? {
          title: "Selected",
          accent: "work",
          lede: "Explore logos, packaging and campaigns. Select a category or open an image to see the details.",
          filter: "Filter by category",
          open: "View project",
        }
      : {
          title: "Wybrane",
          accent: "realizacje",
          lede: "Od znaku marki po opakowania i kampanie. Wybierz kategorię lub otwórz zdjęcie, żeby zobaczyć detale.",
          filter: "Filtruj według kategorii",
          open: "Zobacz projekt",
        };

  return (
    <ConceptPage>
      <PageHero
        kicker="Portfolio"
        title={t.title}
        accent={t.accent}
        lede={t.lede}
      >
        <div className="c-filters" role="group" aria-label={t.filter}>
          {["", ...categories].map(key => (
            <button
              key={key}
              type="button"
              className="c-filter"
              aria-pressed={key === active}
              onClick={() => {
                setActive(key);
                const url = new URL(window.location.href);
                if (key) url.searchParams.set("category", key);
                else url.searchParams.delete("category");
                history.replaceState(history.state, "", url);
              }}
            >
              {key ? categoryName(key, en) : en ? "All" : "Wszystkie"}
            </button>
          ))}
          <span className="c-filters__count" aria-live="polite">
            {count} {unit}
          </span>
        </div>
      </PageHero>

      <section className="c-section c-section--tight portfolio-grid">
        <div className="container">
          <WorkGrid key={active} items={filtered} portfolio />
        </div>
      </section>
      <PageCta />
    </ConceptPage>
  );
}
