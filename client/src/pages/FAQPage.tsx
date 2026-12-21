import { useEffect, useMemo } from "react";
import { ConceptPage, PageCta, PageHero } from "@/components/concept/ConceptPage";
import { useLocale } from "@/contexts/LocaleContext";
import { getFaqs } from "@/data/localizedSiteContent";
import { usePageMeta } from "@/hooks/usePageMeta";
import { isShopOnlyFaq } from "@/lib/faqVisibility";
import { getStaticPageMeta } from "@/seo/pageMeta";
import { SHOP_ENABLED } from "@/siteConfig";

const JSON_LD_ID = "faq-jsonld";

export default function FAQPage() {
  const { locale, getStaticPath } = useLocale();
  const allFaqs = getFaqs(locale);
  const faqs = useMemo(() => (SHOP_ENABLED ? allFaqs : allFaqs.filter((item) => !isShopOnlyFaq(item))), [allFaqs]);
  const categoryLabels: Record<string, string> =
    locale === "en"
      ? {
          delivery: "Delivery & timeline",
          files: "Files & handoff",
          legal: "Rights & formalities",
          payments: "Payments & billing",
          process: "Process & brief",
        }
      : {
          realizacja: "Realizacja i terminy",
          pliki: "Pliki i przekazanie projektu",
          formalnosci: "Prawa i formalności",
          platnosci: "Płatności i rozliczenia",
          proces: "Proces i brief",
        };

  const groupedFaqs = useMemo(
    () =>
      Object.entries(
        faqs.reduce<Record<string, typeof faqs>>((acc, item) => {
          (acc[item.category] ??= []).push(item);
          return acc;
        }, {}),
      ),
    [faqs],
  );

  const meta = getStaticPageMeta("faq", locale);
  usePageMeta(meta.title, meta.description, { locale, path: getStaticPath("faq") });

  /* Dane strukturalne FAQPage – pytania i odpowiedzi mogą pojawić się bezpośrednio w wynikach Google. */
  useEffect(() => {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = JSON_LD_ID;
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: locale === "en" ? "en-US" : "pl-PL",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    });
    document.getElementById(JSON_LD_ID)?.remove();
    document.head.appendChild(script);
    return () => script.remove();
  }, [faqs, locale]);

  const t =
    locale === "en"
      ? {
          title: "Before",
          accent: "we start.",
          lede: "Clear answers about the process, revisions, files, timelines and rights – everything you need before we start working together.",
          nav: "Topics",
        }
      : {
          title: "Zanim",
          accent: "zaczniemy.",
          lede: "Jasne odpowiedzi o procesie, poprawkach, plikach, terminach i prawach – wszystko, czego potrzebujesz przed rozpoczęciem współpracy.",
          nav: "Tematy",
        };

  return (
    <ConceptPage>
      <PageHero kicker="FAQ" title={t.title} accent={t.accent} lede={t.lede} />

      <section className="c-section c-section--tight">
        <div className="container c-faqpage">
          <nav className="c-faqnav" aria-label={t.nav}>
            <div className="c-label">{t.nav}</div>
            <ul>
              {groupedFaqs.map(([category, items]) => (
                <li key={category}>
                  <a href={`#faq-${category}`}>
                    {categoryLabels[category] ?? category}
                    <span>{String(items.length).padStart(2, "0")}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="c-faqpage__groups">
            {groupedFaqs.map(([category, items]) => (
              <section key={category} id={`faq-${category}`} className="c-faqgroup">
                <h2 className="c-h c-h--sub">{categoryLabels[category] ?? category}</h2>
                <div className="c-faq">
                  {items.map((faq) => (
                    <details key={faq.id} name={`faq-${category}`}>
                      <summary>{faq.question}</summary>
                      <p>{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>

      <PageCta />
    </ConceptPage>
  );
}
