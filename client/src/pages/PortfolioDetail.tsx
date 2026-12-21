import { ArrowRight } from "lucide-react";
import { Link, useRoute } from "wouter";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useLocale } from "@/contexts/LocaleContext";
import {
  getProjectBySlugLocalized,
  getProjects,
  getServices,
} from "@/data/localizedSiteContent";
import { usePageMeta } from "@/hooks/usePageMeta";
import { getProjectPageMeta } from "@/seo/pageMeta";
import { SHOP_ENABLED } from "@/siteConfig";

export default function PortfolioDetail() {
  const { locale, getPortfolioDetailPath, getServicePath, getStaticPath } = useLocale();
  const [, plParams] = useRoute("/portfolio/:slug");
  const [, enParams] = useRoute("/en/portfolio/:slug");
  const slug = plParams?.slug || enParams?.slug;
  const project = slug ? getProjectBySlugLocalized(locale, slug) : undefined;
  const projects = getProjects(locale);
  const services = getServices(locale);

  const meta = project
    ? getProjectPageMeta(project)
    : {
        title: locale === "en" ? "Project | DatiVe Design" : "Projekt | DatiVe Design",
        description:
          locale === "en"
            ? "DatiVe Design case study with project background, goal, final effect and real-world application."
            : "Szczegóły realizacji DatiVe Design: opis projektu, cel, efekt końcowy i zastosowanie.",
      };
  usePageMeta(meta.title, meta.description, {
    locale,
    path: slug ? `${getStaticPath("portfolio")}/${slug}` : getStaticPath("portfolio"),
    /* ukryta albo nieistniejąca realizacja nie trafia do wyszukiwarki */
    robots: project ? "index, follow" : "noindex, follow",
  });

  if (!project) {
    return (
      <SiteLayout>
        <section className="container py-24">
          <SectionHeading
            eyebrow="Portfolio"
            title={locale === "en" ? "Project not found" : "Nie znaleziono projektu"}
            description={
              locale === "en"
                ? "Check the full portfolio and choose the case study you want to review."
                : "Sprawdź pełne portfolio i wybierz case study, które chcesz przejrzeć."
            }
          />
          <div className="mt-8">
            <Link href={getStaticPath("portfolio")} className="text-sm font-bold uppercase tracking-wider text-gold">
              {locale === "en" ? "Back to portfolio" : "Wróć do portfolio"}
            </Link>
          </div>
        </section>
      </SiteLayout>
    );
  }

  const similarProjects = projects
    .filter((item) => item.slug !== project.slug && item.category === project.category)
    .slice(0, 3);
  const suggestedServices = services.filter((service) => service.portfolioSlugs.includes(project.slug));
  const projectMeta =
    locale === "en"
      ? [
          ["Client", project.client],
          ["Category", project.category],
          ["Use case", project.application],
        ]
      : [
          ["Klient", project.client],
          ["Kategoria", project.category],
          ["Zastosowanie", project.application],
        ];

  return (
    <SiteLayout>
      <section className="container py-20 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <div className="section-label mb-4">{project.category}</div>
            <h1 className="leading-[1.15] font-display text-4xl font-black text-white sm:text-5xl lg:text-6xl">
              {project.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/68 sm:text-lg">
              {project.summary}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {project.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-white/10 bg-card px-4 py-2 text-xs text-white/50">
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {projectMeta.map(([label, value]) => (
                <div key={label} className="rounded-sm border border-white/5 bg-card p-5">
                  <div className="section-label mb-2">{label}</div>
                  <div className="text-sm leading-relaxed text-white/72">{value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-sm border border-gold/15 bg-card">
            {/* data-vt: cel płynnego przejścia (View Transition) z karty realizacji w koncepcie strony głównej */}
            <img src={project.image} alt={project.title} data-vt="project-hero" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      <section className="container py-16">
        <div className="mb-10 max-w-3xl">
          <Reveal>
            <SectionHeading
              eyebrow="Case study"
              title={
                locale === "en"
                  ? "The thinking behind the project"
                  : "Co stoi za tym projektem"
              }
              description={
                locale === "en"
                  ? "More than one nice mockup – the context, the goal and the real outcome behind the work."
                  : "Więcej niż jeden ładny mockup – kontekst, cel i realny efekt, które stoją za realizacją."
              }
            />
          </Reveal>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {[
            [locale === "en" ? "Project goal" : "Cel projektu", project.goal],
            [locale === "en" ? "Final result" : "Efekt końcowy", project.outcome],
            [locale === "en" ? "Application" : "Zastosowanie", project.application],
          ].map(([title, text], index) => (
            <Reveal key={title} delay={(index % 3) * 80} as="article" className="rounded-sm border border-white/5 bg-card p-8">
              <h2 className="font-display text-2xl font-black text-white">{title}</h2>
              <p className="mt-4 text-sm leading-relaxed text-white/65">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Tryb wizytówki (SHOP_ENABLED = false): brak sekcji z linkami do usług / sklepu. */}
      {SHOP_ENABLED ? (
      <section className="container py-16">
        <Reveal>
          <SectionHeading
            eyebrow={locale === "en" ? "Related services" : "Powiązane usługi"}
            title={locale === "en" ? "Services connected to this type of project" : "Usługi powiązane z tym typem realizacji"}
            description={
              locale === "en"
                ? "Want a similar result? These are the services behind a project like this one."
                : "Chcesz podobny efekt? To usługi, które stoją za realizacją tego typu."
            }
          />
        </Reveal>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {suggestedServices.map((service, index) => (
            <Reveal key={service.slug} delay={(index % 3) * 80}>
            <Link href={getServicePath(service.slug)} className="block overflow-hidden rounded-sm border border-white/5 bg-card gold-border-hover">
              <div className="aspect-[16/10] overflow-hidden border-b border-white/5">
                <img src={service.coverImage ?? "/blog-cover.svg"} alt={service.name} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div className="p-6">
                <div className="section-label mb-3">{service.category}</div>
                <h3 className="font-display text-2xl font-black text-white">{service.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/65">{service.shortDescription}</p>
                <div className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-gold">
                  {locale === "en" ? "See service" : "Zobacz usługę"}
                  <ArrowRight size={16} />
                </div>
              </div>
            </Link>
            </Reveal>
          ))}
        </div>
      </section>
      ) : null}

      {similarProjects.length > 0 ? (
        <section className="container py-16">
          <Reveal>
            <SectionHeading
              eyebrow={locale === "en" ? "More from this category" : "Więcej z tej kategorii"}
              title={locale === "en" ? "Similar projects" : "Podobne realizacje"}
              description={
                locale === "en"
                  ? "Additional examples from the same category or service direction."
                  : "Dalsze przykłady projektów dla tego samego typu usługi lub branży."
              }
            />
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {similarProjects.map((item, index) => (
              <Reveal key={item.slug} delay={(index % 3) * 80}>
              <Link href={getPortfolioDetailPath(item.slug)} className="group block overflow-hidden rounded-sm border border-white/5 bg-card gold-border-hover">
                <div className="aspect-square overflow-hidden">
                  <img src={item.image} alt={item.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-6">
                  <div className="section-label mb-2">{item.category}</div>
                  <h3 className="font-display text-xl font-black text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{item.summary}</p>
                </div>
              </Link>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}
    </SiteLayout>
  );
}
