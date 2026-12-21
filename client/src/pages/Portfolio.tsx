import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { ConceptPage, PageCta, PageHero } from "@/components/concept/ConceptPage";
import { SelectionFrame } from "@/components/concept/SelectionFrame";
import { useLocale } from "@/contexts/LocaleContext";
import { getProjects } from "@/data/localizedSiteContent";
import { usePageMeta } from "@/hooks/usePageMeta";
import { getStaticPageMeta } from "@/seo/pageMeta";

export default function Portfolio() {
  const { locale, getPortfolioDetailPath, getStaticPath } = useLocale();
  const projects = getProjects(locale);
  const allLabel = locale === "en" ? "All" : "Wszystkie";
  const categories = useMemo(
    () => [allLabel, ...Array.from(new Set(projects.map((project) => project.category)))],
    [allLabel, projects],
  );
  const [activeCategory, setActiveCategory] = useState(allLabel);

  const filteredProjects = useMemo(
    () => (activeCategory === allLabel ? projects : projects.filter((project) => project.category === activeCategory)),
    [activeCategory, allLabel, projects],
  );

  const count = filteredProjects.length;
  const unit = locale === "en"
    ? (count === 1 ? "project" : "projects")
    : ({ one: "realizacja", few: "realizacje", many: "realizacji", other: "realizacji" } as Record<string, string>)[new Intl.PluralRules("pl").select(count)];

  const meta = getStaticPageMeta("portfolio", locale);
  usePageMeta(meta.title, meta.description, { locale, path: getStaticPath("portfolio") });

  const t =
    locale === "en"
      ? {
          title: "Selected",
          accent: "work",
          lede: "Each case study describes the goal, the result and where the project is used – not just how it looks.",
          filter: "Filter by category",
          open: "View project",
        }
      : {
          title: "Wybrane",
          accent: "realizacje",
          lede: "Od wizytówek po billboardy. Zobacz, czego potrzebował klient i jak wykorzystał gotowy projekt.",
          filter: "Filtruj według kategorii",
          open: "Zobacz projekt",
        };

  return (
    <ConceptPage>
      <PageHero kicker="Portfolio" title={t.title} accent={t.accent} lede={t.lede}>
        <div className="c-filters" role="group" aria-label={t.filter}>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className="c-filter"
              aria-pressed={category === activeCategory}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
          <span className="c-filters__count" aria-live="polite">
            {count} {unit}
          </span>
        </div>
      </PageHero>

      <section className="c-section c-section--tight">
        <div className="container">
          <div className="c-pgrid">
            {filteredProjects.map((project) => (
              <Link key={project.slug} href={getPortfolioDetailPath(project.slug)} className="c-pcard c-glass c-glow">
                <div className="c-pcard__media">
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    onLoad={(event) => {
                      const image = event.currentTarget;
                      image
                        .closest(".c-pcard")
                        ?.querySelector(".c-select")
                        ?.setAttribute("data-label", `${image.naturalWidth} × ${image.naturalHeight} px`);
                    }}
                  />
                  <SelectionFrame />
                </div>
                <div className="c-pcard__body">
                  <div className="c-label">
                    <span className="c-label__n">{project.client}</span>
                    {project.category}
                  </div>
                  <h2 className="c-pcard__title">{project.title}</h2>
                  <p className="c-pcard__summary">{project.summary}</p>
                  <span className="c-card__cta">
                    {t.open}
                    <ArrowUpRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <PageCta />
    </ConceptPage>
  );
}
