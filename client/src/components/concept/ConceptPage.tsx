import type { ReactNode } from "react";
import { ArrowRight, Phone } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useLocale } from "@/contexts/LocaleContext";
import { polishText } from "@/lib/typography";
import { ArtboardRulers } from "./ArtboardRulers";
import { VectorBackdrop } from "./VectorBackdrop";
import { useFinePointer, useReducedMotion } from "./fx";

/*
 * Wspólny układ podstron (Portfolio, Opinie, FAQ, Blog) w języku strony głównej:
 * tokeny i typografia .c-root, nagłówek jak obszar roboczy (siatka + linijki), blok kontaktu na końcu.
 * Style: concept.css (bazowe) + concept-fx.css (sekcja "podstrony").
 */

export function ConceptPage({ children }: { children: ReactNode }) {
  return (
    <SiteLayout>
      <div className="c-root c-page" data-visual="vector">
        <VectorBackdrop />
        <div className="c-content">{children}</div>
      </div>
    </SiteLayout>
  );
}

type HeroProps = {
  kicker: string;
  title: string;
  /** ostatnia linia nagłówka – kursywa Fraunces w kolorze złota */
  accent: string;
  lede?: string;
  children?: ReactNode;
};

export function PageHero({ kicker, title, accent, lede, children }: HeroProps) {
  const finePointer = useFinePointer();
  const reduced = useReducedMotion();
  return (
    <section className="c-pagehero">
      <div className="c-hero__grid" aria-hidden="true" />
      <ArtboardRulers interactive={finePointer && !reduced} />
      <div className="container c-pagehero__inner">
        <div className="c-label">{kicker}</div>
        <h1 className="c-h c-h--page">
          <span className="block">{polishText(title)}</span>
          <span className="block">
            <span className="c-accent">{polishText(accent.replace(/\.$/, ""))}</span>
          </span>
        </h1>
        {lede ? <p className="c-lede c-pagehero__lede">{polishText(lede)}</p> : null}
        {children}
      </div>
    </section>
  );
}

export function PageCta() {
  const { locale, getStaticPath } = useLocale();
  const t =
    locale === "en"
      ? {
          kicker: "Got a project?",
          title: "Let’s talk about",
          accent: "your brand",
          lede: "A few sentences about what you need is enough to start. We reply within 24 hours on business days.",
          write: "Get in touch",
        }
      : {
          kicker: "Masz projekt?",
          title: "Porozmawiajmy",
          accent: "o Twojej marce",
          lede: "Kilka zdań o tym, czego potrzebujesz, wystarczy na start. Odpowiadamy do 24 godzin w dni robocze.",
          write: "Napisz do nas",
        };

  return (
    <section className="c-section c-pagecta">
      <div className="container">
        <div className="c-pagecta__inner c-glass">
          <div>
            <div className="c-label">{t.kicker}</div>
            <h2 className="c-h c-h--section">
              <span className="block">{t.title}</span>
              <span className="block">
                <span className="c-accent">{polishText(t.accent)}</span>
              </span>
            </h2>
            <p className="c-lede">{polishText(t.lede)}</p>
          </div>
          <div className="c-pagecta__actions">
            {/* zwykły <a>: kotwica do formularza na stronie głównej działa z każdej podstrony */}
            <a href={`${getStaticPath("home")}#kontakt`} className="c-btn c-btn--gold gold-button-shimmer">
              {t.write}
              <ArrowRight size={15} />
            </a>
            <a href="tel:+48796106675" className="c-btn c-btn--glass">
              <Phone size={15} />
              +48&nbsp;796&nbsp;106&nbsp;675
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
