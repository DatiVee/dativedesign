import { useRef, useState, useEffect } from "react";

import { useLocale } from "@/contexts/LocaleContext";
import data from "@/data/serviceWork.json";
import "@/styles/service-work.css";

const names: Record<string, string[]> = {
  "projekt-wizytowki": ["Wizytówki", "Business cards"],
  "projekt-logo": ["Logo", "Logos"],
  branding: ["Branding", "Branding"],
  "projekt-etykiety": ["Etykiety", "Labels"],
  "projekt-opakowania": ["Opakowania", "Packaging"],
  "projekt-banera": ["Reklama i plakaty", "Banners and posters"],
  "projekt-ulotki": ["Ulotki", "Leaflets"],
  "social-media": ["Social media", "Social media"],
  "projekt-menu": ["Menu", "Menus"],
};
const entries: Record<string, { pl: string; en: string; images: string[] }[]> =
  data;
export function hasWork(slug: string) {
  return Object.prototype.hasOwnProperty.call(entries, slug);
}
export function ServiceWork({
  slug,
  compact = false,
}: {
  slug: string;
  compact?: boolean;
}) {
  const { locale, getServicePath } = useLocale();
  const en = locale === "en";
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (compact || window.location.hash !== "#wybor") return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("wybor")?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [compact, slug]);
  if (!hasWork(slug)) return null;
  const items = entries[slug];
  const slides = items.flatMap(item =>
    item.images.map(src => ({ src, title: en ? item.en : item.pl }))
  );
  const step = (d: number) =>
    setIndex(i => (i + d + slides.length) % slides.length);
  const slide = slides[index] ?? slides[0];
  const heading = en ? "Selected work" : "Wybrane prace";
  return (
    <section
      id={compact ? undefined : "wybor"}
      className={compact ? "c-sheet-related" : "container work-section"}
    >
      {compact ? (
        <h3 className="c-sheet-h">{heading}</h3>
      ) : (
        <>
          <small>{heading.toUpperCase()}</small>
          <h2>{names[slug][+en]}</h2>
          <nav
            className="work-nav"
            aria-label={en ? "Galleries" : "Galerie usług"}
          >
            {Object.entries(names).map(([key, title]) => (
              <a
                key={key}
                href={getServicePath(key) + "#wybor"}
                aria-current={key === slug ? "page" : undefined}
                className={key === slug ? "sel" : ""}
              >
                {title[+en]}
              </a>
            ))}
          </nav>
        </>
      )}
      <div className="work-grid">
        {items.map(item => {
          const title = en ? item.en : item.pl;
          return (
            <button
              type="button"
              key={item.images[0]}
              aria-label={title}
              onClick={() => {
                setIndex(slides.findIndex(s => s.src === item.images[0]));
                dialog.current?.showModal();
              }}
            >
              <span>
                <img loading="lazy" src={item.images[0]} alt={title} />
              </span>
              <em aria-hidden="true">↗</em>
              {title}
            </button>
          );
        })}
      </div>
      <dialog
        className="work-zoom"
        ref={dialog}
        aria-label={heading}
        onCancel={e => e.stopPropagation()}
        onKeyDown={e => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onClick={e => {
          e.stopPropagation();
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <img src={slide.src} loading="lazy" alt={slide.title} />
        <footer>
          <button
            aria-label={en ? "Previous" : "Wstecz"}
            onClick={() => step(-1)}
          >
            ←
          </button>
          <b aria-live="polite">
            {slide.title} · {index + 1} / {slides.length}
          </b>
          <button aria-label={en ? "Next" : "Dalej"} onClick={() => step(1)}>
            →
          </button>
          <button
            aria-label={en ? "Close" : "Zamknij"}
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </footer>
      </dialog>
    </section>
  );
}

