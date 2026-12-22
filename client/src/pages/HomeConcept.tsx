import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { ArrowRight, Star } from "lucide-react";
import { Link } from "wouter";
import { CommandPalette } from "@/components/concept/CommandPalette";
import { ConceptCursor } from "@/components/concept/ConceptCursor";
import { ConceptDock } from "@/components/concept/ConceptDock";
import { CopyEmail } from "@/components/concept/CopyEmail";
import { GlassRibbon } from "@/components/concept/GlassRibbon";
import { IntroCurtain } from "@/components/concept/IntroCurtain";
import { ParticleScene } from "@/components/concept/ParticleScene";
import { ServiceBento } from "@/components/concept/ServiceBento";
import { VectorBackdrop } from "@/components/concept/VectorBackdrop";
import { VectorMark } from "@/components/concept/VectorMark";
import { ArtboardRulers } from "@/components/concept/ArtboardRulers";
import { prefersReducedMotion, scrollToSection, useFinePointer, useInView, useReducedMotion } from "@/components/concept/fx";
import { ContactSection } from "@/components/site/ContactSection";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useLocale } from "@/contexts/LocaleContext";
import {
  getBlogPosts,
  getCompanyStats,
  getFaqs,
  getHomepageProjectsLocalized,
  getProjects,
  getServices,
  getTestimonials,
} from "@/data/localizedSiteContent";
import { usePageMeta } from "@/hooks/usePageMeta";
import { isShopOnlyFaq } from "@/lib/faqVisibility";
import { polishDeep } from "@/lib/typography";
import { getStaticPageMeta } from "@/seo/pageMeta";
import { HERO_VISUAL, SERVICE_PAGE_SLUGS } from "@/siteConfig";
import "@/styles/concept.css";
import "@/styles/concept-fx.css";

/**
 * Strona główna (trasy "/" i "/en"). Dawny "Koncept 2026" – stara trasa /koncept przekierowuje tutaj.
 * Te same dane, nagłówek, stopka i formularz co reszta serwisu.
 * Interakcje: client/src/components/concept/*, style: concept.css + concept-fx.css.
 */

const BENTO_SLUGS = ["projekt-logo", "branding", "projekt-etykiety", "projekt-opakowania", "projekt-wizytowki", "projekt-banera"];
const INTRO_KEY = "dative-concept-intro";
const EMAIL = "kontakt@dativedesign.com";

const cssVars = (vars: Record<string, string | number>) => vars as CSSProperties;

/** Wariant animacji znaku: stała z siteConfig albo ?znak=wektor / ?znak=czasteczki w adresie (do porównania). */
function pickHeroVisual(): "vector" | "particles" | "ribbon" {
  try {
    const param = new URLSearchParams(window.location.search).get("znak");
    if (param === "wektor") return "vector";
    if (param === "czasteczki") return "particles";
  } catch {
    /* brak window.location – zostaje wartość domyślna */
  }
  return HERO_VISUAL;
}

function shouldPlayIntro() {
  if (prefersReducedMotion() || window.location.hash) return false;
  try {
    return window.sessionStorage.getItem(INTRO_KEY) !== "seen";
  } catch {
    return false;
  }
}

function Label({ n, children }: { n?: string; children: ReactNode }) {
  return (
    <div className="c-label">
      {n ? <span className="c-label__n">({n})</span> : null}
      {children}
    </div>
  );
}

/** "300+" → licznik w czystym CSS (@property), sufiks złoty. */
function Stat({ value, label }: { value: string; label: string }) {
  const match = value.match(/^(\d+)\s*(.*)$/);
  return (
    <div className="c-stat">
      {/* c-measure: linie pomocnicze typografii (wysokość wersalików i linia bazowa) rysowane przy przewijaniu */}
      <div className="c-measure">
        {match ? (
          <div className="c-num" style={cssVars({ "--c-n": Number(match[1]) })} aria-label={value}>
            {match[2] ? <span className="c-num__suffix">{match[2]}</span> : null}
          </div>
        ) : (
          <div className="c-num">{value}</div>
        )}
      </div>
      <div className="c-stat__label">{label}</div>
    </div>
  );
}

/** Mniejszy znak w budowie w sekcji kontaktu – rysuje się, gdy sekcja wjedzie na ekran. */
function SectionVectorMark({ interactive }: { interactive: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, "0px 0px -25% 0px");
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (inView) setStarted(true);
  }, [inView]);
  return (
    <div ref={ref} className="c-cta__mark" aria-hidden="true">
      <VectorMark start={started} interactive={interactive} compact />
    </div>
  );
}

export default function HomeConcept() {
  const { locale, getBlogPostPath, getPortfolioDetailPath, getServicePath, getStaticPath } = useLocale();
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const [playIntro] = useState(shouldPlayIntro);
  const [heroVisual] = useState(pickHeroVisual);
  const ribbon = heroVisual === "ribbon";
  const particles = heroVisual === "particles";
  const [introState, setIntroState] = useState<"pending" | "done">(playIntro ? "pending" : "done");
  const [paletteOpen, setPaletteOpen] = useState(false);

  const homepageProjects = getHomepageProjectsLocalized(locale);
  const allProjects = getProjects(locale);
  const services = getServices(locale);
  const bento = BENTO_SLUGS.map((slug) => services.find((service) => service.slug === slug)).filter(
    (service): service is NonNullable<typeof service> => Boolean(service),
  );
  const servicePages = SERVICE_PAGE_SLUGS.map((slug) => services.find((service) => service.slug === slug))
    .filter((service): service is NonNullable<typeof service> => Boolean(service))
    .map((service) => ({ slug: service.slug, name: service.name }));
  const stats = getCompanyStats(locale);
  const testimonials = getTestimonials(locale);
  const faqs = getFaqs(locale)
    .filter((faq) => !isShopOnlyFaq(faq))
    .slice(0, 5);
  const posts = getBlogPosts(locale).slice(0, 3);

  const onReveal = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_KEY, "seen");
    } catch {
      /* prywatne okno / zablokowane dane witryny – intro po prostu zagra ponownie */
    }
    setIntroState("done");
  }, []);

  const openPalette = useCallback(() => setPaletteOpen(true), []);

  const goTo = (id: string) => (event: ReactMouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToSection(id);
  };

  const meta = getStaticPageMeta("home", locale);
  usePageMeta(meta.title, meta.description, { locale, path: getStaticPath("home") });

  /* polishDeep: twarde spacje po jednoliterowych spójnikach i przed półpauzą (lib/typography) */
  const t = polishDeep(
    locale === "en"
      ? {
          introTag: "Creative agency · Rzeszów / Kolbuszowa",
          status: "DatiVe Design   /   Creative agency",
          h1: ["Brand design", "and print"],
          lede: "We design logos, packaging and advertising for businesses across Poland. Our two brands handle banner design and printing.",
          primary: "See portfolio",
          secondary: "Get in touch",
          scroll: "Scroll",
          meta: [
            ["Agency", "Rzeszów · Kolbuszowa"],
            ["Reply", "within 24h, business days"],
            ["Collaboration", "direct, no middlemen"],
          ],
          marquee: ["Logo", "Branding", "Labels", "Packaging", "Business cards", "Print", "Advertising", "Social media"],
          work: {
            kicker: "Selected work",
            title: "Every project",
            accent: "has an outcome.",
            desc: "Labels, branding, business cards and promotional materials. See how the designs look in print.",
            hint: "Keep scrolling – the work slides sideways",
            all: "Full portfolio",
            open: "View",
            prev: "Previous project",
            next: "Next project",
            count: "projects",
            endTitle: "See all projects",
          },
          statementKicker: "In short",
          statement:
            "We design *visual identities,* labels and print materials for companies in Rzeszów, Kolbuszowa and across Poland. You work *directly with us* – from the brief to *print-ready files.*",
          services: {
            kicker: "Scope",
            title: "What we can",
            accent: "do for you",
            desc: "From logo and identity to labels, print and ad graphics. Open a card to see what you get.",
            more: "Details",
            page: "Full service page",
            allPages: "Other services",
            benefits: "What you gain",
            deliverables: "What you get",
            related: "Example projects",
            open: "View",
            ask: "Ask about this project",
            call: "Call",
            close: "Close",
            prefill: (name: string) => `Hello, I'm interested in: ${name}.\n\n`,
          },
          numbersKicker: "In numbers",
          processKicker: "Process",
          processTitle: "From brief",
          processAccent: "to files.",
          processDesc: "Four stages, each with a concrete result. You know where things stand before you have to ask.",
          resultLabel: "Result",
          reviewsKicker: "Reviews",
          reviewsTitle: "What clients",
          reviewsAccent: "say.",
          reviewsPill: "100% recommendations · 5/5",
          reviewsHint: "Drag a card or use the arrows",
          reviewsAll: "All reviews",
          deck: { prev: "Previous review", next: "Next review", drag: "Drag" },
          ctaKicker: "Got a project?",
          ctaTitle: "Let’s talk about",
          ctaAccent: "your brand.",
          ctaDesc: "A few sentences about what you need is enough to start. We reply within 24 hours on business days.",
          email: { copy: "Copy", copied: "Copied", hint: "Click the address to copy it", open: "Open in mail app" },
          ctaForm: "Contact form",
          faqKicker: "Good to know",
          faqTitle: "Before",
          faqAccent: "we start",
          faqAll: "Full FAQ",
          blogKicker: "From the blog",
          blogAll: "Go to blog",
          dock: { nav: "Page navigation", top: "Back to top", palette: "Open command palette", call: "Call +48 796 106 675", cta: "Contact" },
          sections: ["Work", "Scope", "Numbers", "Process", "Reviews", "Contact"],
        }
      : {
          introTag: "Agencja kreatywna · Rzeszów / Kolbuszowa",
          status: "DatiVe Design   /   Agencja kreatywna",
          h1: ["Projektujemy", "i drukujemy"],
          lede: "Tworzymy logo, opakowania i reklamy dla firm z całej Polski. Projekt i druk banerów możesz zamówić przez nasze dwie marki.",
          primary: "Zobacz portfolio",
          secondary: "Omów projekt",
          scroll: "Przewiń",
          meta: [
            ["Agencja", "Rzeszów · Kolbuszowa"],
            ["Odpowiedź", "do 24h w dni robocze"],
            ["Współpraca", "bezpośrednio, bez pośredników"],
          ],
          marquee: ["Logo", "Branding", "Etykiety", "Opakowania", "Wizytówki", "Druk", "Reklama", "Social media"],
          work: {
            kicker: "Wybrane realizacje",
            title: "Każdy projekt",
            accent: "ma swój efekt.",
            desc: "Etykiety, branding, wizytówki i materiały reklamowe. Zobacz, jak projekty wyglądają na gotowych produktach.",
            hint: "Przewijaj – realizacje przesuną się w bok",
            all: "Pełne portfolio",
            open: "Zobacz",
            prev: "Poprzedni projekt",
            next: "Następny projekt",
            count: "realizacji",
            endTitle: "Zobacz wszystkie realizacje",
          },
          statementKicker: "W skrócie",
          statement:
            "Projektujemy *identyfikacje wizualne,* etykiety i materiały drukowane dla firm z Rzeszowa, Kolbuszowej i całej Polski. Pracujesz *bezpośrednio z nami* – od briefu po pliki *gotowe do druku.*",
          services: {
            kicker: "Zakres",
            title: "Nasze",
            accent: "usługi",
            desc: "Od logo i identyfikacji po etykiety, druk i grafikę reklamową. Wybierz usługę i sprawdź, co obejmuje projekt.",
            more: "Szczegóły",
            page: "Pełna strona usługi",
            allPages: "Pozostałe usługi",
            benefits: "Co zyskujesz",
            deliverables: "Co dostajesz",
            related: "Przykładowe realizacje",
            open: "Zobacz",
            ask: "Zapytaj o ten projekt",
            call: "Zadzwoń",
            close: "Zamknij",
            prefill: (name: string) => `Dzień dobry, interesuje mnie: ${name}.\n\n`,
          },
          numbersKicker: "W liczbach",
          processKicker: "Proces",
          processTitle: "Od briefu",
          processAccent: "do plików.",
          processDesc: "Cztery etapy, każdy z konkretnym wynikiem. Wiesz, na czym stoimy, zanim zapytasz.",
          resultLabel: "Wynik etapu",
          reviewsKicker: "Opinie",
          reviewsTitle: "Co mówią",
          reviewsAccent: "klienci.",
          reviewsPill: "100% rekomendacji · ocena 5/5",
          reviewsHint: "Przeciągnij kartę albo użyj strzałek",
          reviewsAll: "Wszystkie opinie",
          deck: { prev: "Poprzednia opinia", next: "Następna opinia", drag: "Przeciągnij" },
          ctaKicker: "Masz projekt?",
          ctaTitle: "Porozmawiajmy",
          ctaAccent: "o Twojej marce.",
          ctaDesc: "Kilka zdań o tym, czego potrzebujesz, wystarczy na start. Odpowiadamy do 24 godzin w dni robocze.",
          email: { copy: "Kopiuj", copied: "Skopiowano", hint: "Kliknij adres, żeby go skopiować", open: "Otwórz w poczcie" },
          ctaForm: "Formularz kontaktowy",
          faqKicker: "Warto wiedzieć",
          faqTitle: "Zanim",
          faqAccent: "zaczniemy",
          faqAll: "Pełne FAQ",
          blogKicker: "Z bloga",
          blogAll: "Przejdź do bloga",
          dock: { nav: "Nawigacja po stronie", top: "Wróć na górę", palette: "Otwórz paletę poleceń", call: "Zadzwoń: +48 796 106 675", cta: "Napisz" },
          sections: ["Realizacje", "Zakres", "Liczby", "Proces", "Opinie", "Kontakt"],
        },
  );

  const sectionIds = ["realizacje", "zakres", "liczby", "proces", "opinie", "kontakt"];
  const sections = sectionIds.map((id, index) => ({ id, label: t.sections[index] }));

  const steps: [string, string, string][] = polishDeep(
    locale === "en"
      ? [
          ["Brief", "We define the goal, scope and deadline – in plain words.", "Clear scope, deadline and price in one message."],
          ["Direction", "You get a visual concept matched to your brand and audience.", "A concept to approve before refinement starts."],
          ["Refinement", "We polish it based on feedback that moves the project forward.", "Revisions within the agreed rounds – no surprises."],
          ["Handoff", "You receive ready-to-use files for web, print and rollout.", "Production files for print and screen (PDF, SVG, PNG, JPG)."],
        ]
      : [
          ["Brief", "Ustalamy cel, zakres i termin – prostym językiem.", "Jasny zakres, termin i wycena w jednej wiadomości."],
          ["Kierunek", "Dostajesz koncepcję wizualną dopasowaną do marki i odbiorcy.", "Koncepcja do akceptacji, zanim ruszy dopracowanie."],
          ["Dopracowanie", "Szlifujemy projekt na bazie uwag, które realnie go rozwijają.", "Poprawki w ustalonych rundach – bez niespodzianek."],
          ["Przekazanie", "Odbierasz gotowe pliki pod web, druk i wdrożenie.", "Pliki produkcyjne do druku i na ekran (PDF, SVG, PNG, JPG)."],
        ],
  );

  return (
    <SiteLayout>
      <div className="c-root" data-intro={introState} data-visual={heroVisual}>
        {playIntro ? <IntroCurtain brand="DatiVe" accent="Design" tagline={t.introTag} onReveal={onReveal} /> : null}
        {finePointer && !reducedMotion ? <ConceptCursor /> : null}
        {/* Tło pod całą stroną. "particles": scena WebGL (data-scene="logo" na sekcji = cząsteczki składają znak);
            "vector": żywy obszar roboczy – siatka punktów i krzywe rysowane piórem */}
        {particles ? <ParticleScene markSrc="/favicon-512x512.png" assemble={introState === "done"} /> : <VectorBackdrop />}
        <div className="c-grain" aria-hidden="true" />

        <div className="c-content">
        {/* ---------- HERO ---------- */}
        <section
          className={ribbon ? "c-hero c-hero--ribbon" : "c-hero"}
          id="start"
          data-scene="logo"
          data-scene-x="0.6"
          data-scene-y="0.04"
          data-scene-scale="0.62"
          data-scene-m-x="0.4"
          data-scene-m-y="0.5"
          data-scene-m-scale="0.4"
        >
          {ribbon ? <GlassRibbon /> : null}
          {particles ? <div className="c-hero__bg" aria-hidden="true" /> : null}
          <div className="c-hero__grid" aria-hidden="true" />
          {particles || ribbon ? null : <ArtboardRulers interactive={finePointer && !reducedMotion} />}
          {particles || ribbon ? null : (
            <div className="c-hero__mark">
              <VectorMark
                start={introState === "done"}
                interactive={finePointer && !reducedMotion}
                labels={{ size: locale === "en" ? "W 1000 px × H 1000 px" : "Szer. 1000 px × wys. 1000 px" }}
              />
            </div>
          )}
          <div className="c-hero__inner container">
            <div className="c-hero__copy">
              <div className="agency-label c-in">{t.status}</div>
              <h1 className="agency-title c-in" style={cssVars({ "--i": 1 })}>
                {t.h1[0]}<br/>{t.h1[1]}
              </h1>
              <p className="c-lede c-in" style={cssVars({ "--i": 2 })}>
                {t.lede}
              </p>
              <div className="c-hero__actions c-in" style={cssVars({ "--i": 3 })}>
                <Link href={getStaticPath("portfolio")} className="c-btn c-btn--gold gold-button-shimmer" data-magnetic="0.3">
                  {t.primary}
                  <ArrowRight size={15} />
                </Link>
                <a href="#kontakt" className="c-btn c-btn--glass" data-magnetic="0.3" onClick={goTo("kontakt")}>
                  {t.secondary}
                </a>
              </div>
            </div>

          </div>
          <section className="agency-brands" id="marki" aria-labelledby="brands-title">
            <div className="container">
              <h2 className="agency-label" id="brands-title">
                {locale === "en" ? "Our brands" : "Nasze marki"}
              </h2>
              <div className="c-brands__grid">
                {[
                  {
                    name: "DrukBanera",
                    href: "https://drukbanera.pl/",
                    description: locale === "en"
                      ? "Custom advertising banners with online quotes."
                      : "Wyceń i zamów druk banera na wymiar.",
                  },
                  {
                    name: "Studio by DrukBanera",
                    href: "https://studio.drukbanera.pl/",
                    description: locale === "en"
                      ? "Advertising banner design and printing."
                      : "Zleć projekt graficzny razem z drukiem.",
                  },
                ].map(({name, href, description}) => (
                  <a key={name} className="c-brands__link" href={href}>
                    <h3>{name}</h3>
                    <ArrowRight size={20} aria-hidden="true" />
                    <p>{description}</p>
                  </a>
                ))}
              </div>
            </div>
          </section>

          </section>

          <section id="realizacje" className="agency-block container">
            <Label n="01">{t.work.kicker}</Label>
            <div className="agency-heading">
              <h2>{locale === "en" ? "Selected work" : "Nasze projekty"}</h2>
              <Link className="c-link" href={getStaticPath("portfolio")}>{t.work.all} <ArrowRight size={17}/></Link>
            </div>
            <div className="agency-work">
              {homepageProjects.slice(0,4).map(project => (
                <Link key={project.slug} href={getPortfolioDetailPath(project.slug)}>
                  <div><img src={project.image} loading="lazy" alt={project.title}/></div>
                  <small>{project.category}</small>
                  <h3>{project.title}<ArrowRight aria-hidden="true"/></h3>
                </Link>
              ))}
            </div>
          </section>

          <ServiceBento
            services={bento}
            projects={allProjects}
            labels={t.services}
            getProjectPath={getPortfolioDetailPath}
            getServicePath={getServicePath}
            servicePages={servicePages.filter(page => !bento.some(service => service.slug === page.slug))}
          />

          {/* ---------- (03) LICZBY ---------- */}
          <section className="c-section--tight" id="liczby">
            <div className="container c-reveal">
              <Label n="03">{t.numbersKicker}</Label>
              <div className="c-stats">
                {stats.map((stat) => (
                  <Stat key={stat.label} value={stat.value} label={stat.label} />
                ))}
              </div>
            </div>
          </section>

          <section id="proces" className="agency-block container agency-process">
            <div>
              <Label n="04">{t.processKicker}</Label>
              <h2>{locale === "en" ? "How we work" : "Jak pracujemy"}</h2>
              <a className="c-link" href="#kontakt" onClick={goTo("kontakt")}>{t.secondary} <ArrowRight size={16}/></a>
            </div>
            <ol>
              {steps.map(([title,text,result],i) => (
                <li key={title}>
                  <b>0{i+1}</b>
                  <div><h3>{title}</h3><p>{text}</p><small>{result}</small></div>
                </li>
              ))}
            </ol>
          </section>
          {testimonials.length > 0 && (
            <section id="opinie" className="agency-block">
              <div className="container">
                <Label n="05">{t.reviewsKicker}</Label>
                <div className="agency-heading">
                  <h2>{locale === "en" ? "Client feedback" : "Głosy klientów"}</h2>
                  <Link href={getStaticPath("reviews")} className="c-link">{t.reviewsAll} <ArrowRight size={16}/></Link>
                </div>
                <div className="agency-quotes">
                  {testimonials.slice(0,3).map(review => (
                    <figure key={review.id}>
                      <div className="c-stars" aria-label={review.rating + "/5"}>
                        {Array.from({length:review.rating},(_,i)=><Star key={i} size={15} fill="currentColor"/>)}
                      </div>
                      <blockquote>„{review.quote}”</blockquote>
                      <figcaption>{review.name}<small>{review.service}</small></figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ---------- (06) FAQ + BLOG ---------- */}
          <section className="c-section agency-guide" id="poradnik">
            <div className="container c-faqblog">
              <div className="c-reveal">
                <Label n="06">{t.faqKicker}</Label>
                <h2 className="c-h c-h--section mt-5">
                  {t.faqTitle} <span className="c-accent">{t.faqAccent}</span>
                </h2>
                <div className="c-faq">
                  {faqs.map((faq) => (
                    <details key={faq.id} name="c-faq">
                      <summary>{faq.question}</summary>
                      <p>{faq.answer}</p>
                    </details>
                  ))}
                </div>
                <Link href={getStaticPath("faq")} className="c-link">
                  {t.faqAll}
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="c-reveal">
                <Label n="07">{t.blogKicker}</Label>
                <h2 className="c-h c-h--section mt-5">
                  {locale === "en" ? "Design tips" : "Porady projektowe"}
                </h2>
                <div className="c-posts">
                  {posts.map((post) => (
                    <Link key={post.slug} href={getBlogPostPath(post.slug)} className="c-post">
                      <div className="c-post__meta">
                        <b>{post.category}</b>
                        <i aria-hidden="true" />
                        <span>{post.readTime}</span>
                      </div>
                      <h3>{post.title}</h3>
                      <ArrowRight size={19} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
                <Link href={getStaticPath("blog")} className="c-link">
                  {t.blogAll}
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </section>

          <ContactSection agency />
          <div className="agency-end container">
            <CopyEmail email={EMAIL} labels={t.email} />
            <a href="#marki">{locale === "en" ? "Our brands" : "Nasze marki"} ↑</a>
          </div>
        </div>

        <ConceptDock sections={sections} labels={t.dock} onOpenPalette={openPalette} />
        <CommandPalette open={paletteOpen} setOpen={setPaletteOpen} sections={sections} projects={allProjects} />
      </div>
    </SiteLayout>
  );
}
