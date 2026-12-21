import { Star } from "lucide-react";
import { ConceptPage, PageCta, PageHero } from "@/components/concept/ConceptPage";
import { useLocale } from "@/contexts/LocaleContext";
import { getTestimonials } from "@/data/localizedSiteContent";
import { usePageMeta } from "@/hooks/usePageMeta";
import { polishDeep } from "@/lib/typography";
import { getStaticPageMeta } from "@/seo/pageMeta";

export default function ReviewsPage() {
  const { locale, getStaticPath } = useLocale();
  const reviews = getTestimonials(locale);

  const meta = getStaticPageMeta("reviews", locale);
  usePageMeta(meta.title, meta.description, { locale, path: getStaticPath("reviews") });

  const t = polishDeep(
    locale === "en"
      ? {
          title: "What clients",
          accent: "say.",
          lede: "Feedback after finished projects – what worked, how the collaboration went and what clients got in the end.",
          pill: "100% recommendations · rating 5/5",
          valuesKicker: "What clients value most",
          values: [
            ["Clear process", "Clients most often mention the clarity of the process, fast replies and designs that actually match the brand."],
            ["Direct contact", "You work directly with the designer, so nothing gets lost between the brief, calls and revisions."],
            ["Files ready to use", "Every project ends with production files and a result the client can keep building on."],
          ],
        }
      : {
          title: "Co mówią",
          accent: "klienci.",
          lede: "Opinie po zakończonych projektach – co zadziałało, jak przebiegała współpraca i z czym klient został na końcu.",
          pill: "100% rekomendacji · ocena 5/5",
          valuesKicker: "Co klienci doceniają najbardziej",
          values: [
            ["Jasny proces", "Klienci najczęściej chwalą klarowny proces, szybki kontakt i projekty, które realnie pasują do marki."],
            ["Kontakt bez pośredników", "Pracujesz bezpośrednio z projektantem, więc nic nie gubi się między briefem, rozmową a poprawkami."],
            ["Gotowe pliki", "Każdy projekt kończy się plikami produkcyjnymi i efektem, na którym klient może budować dalej."],
          ],
        },
  );

  return (
    <ConceptPage>
      <PageHero kicker={locale === "en" ? "Reviews" : "Opinie"} title={t.title} accent={t.accent} lede={t.lede}>
        <div className="c-pill">
          <span className="c-stars" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star key={index} size={13} className="fill-current" />
            ))}
          </span>
          {t.pill}
        </div>
      </PageHero>

      <section className="c-section c-section--tight">
        <div className="container c-reviewgrid">
          {reviews.map((review) => (
            <figure key={review.id} className="c-review c-glass">
              <span className="c-review__mark" aria-hidden="true">
                „
              </span>
              <blockquote className="c-review__quote">{review.quote}</blockquote>
              <figcaption className="c-review__who">
                <span className="c-stars" aria-label={`${review.rating}/5`}>
                  {Array.from({ length: review.rating }).map((_, index) => (
                    <Star key={index} size={13} className="fill-current" aria-hidden="true" />
                  ))}
                </span>
                <b>{review.name}</b>
                <span>
                  {review.company === review.name ? review.service : `${review.company} · ${review.service}`}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="c-section c-section--tight">
        <div className="container">
          <div className="c-label">{t.valuesKicker}</div>
          <div className="c-values">
            {t.values.map(([title, text]) => (
              <div key={title} className="c-value">
                <h2 className="c-h c-h--sub">{title}</h2>
                <p className="c-lede">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PageCta />
    </ConceptPage>
  );
}
