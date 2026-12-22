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

  useEffect(() => {
    if (compact || window.location.hash !== "#wybor") return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("wybor")?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [compact, slug]);
  if (!hasWork(slug)) return null;
  const items = entries[slug];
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
      <WorkGrid items={items} />
    </section>
  );
}

export const categories = Object.keys(names);
export function portfolioItems(en: boolean) {
  const used = new Set(
    Object.values(entries)
      .flat()
      .filter(item => item.images.length === 1)
      .map(item => item.images[0])
  );
  const groups = categories.map(category =>
    entries[category].map(item => {
      const cover = item.images.find(src => !used.has(src)) ?? item.images[0];
      used.add(cover);
      return {
        ...item,
        images: [cover, ...item.images.filter(image => image !== cover)],
        category,
        cover,
      };
    })
  );
  return Array.from(
    { length: Math.max(...groups.map(g => g.length)) },
    (_, i) => groups.flatMap(g => g.slice(i, i + 1))
  )
    .flat()
    .map(item => ({ ...item, label: names[item.category][+en] }));
}
export function categoryName(key: string, en: boolean) {
  return names[key][+en];
}
type WorkItem = {
  pl: string;
  en: string;
  images: string[];
  cover?: string;
  label?: string;
};
export function WorkGrid({
  items,
  portfolio = false,
}: {
  items: WorkItem[];
  portfolio?: boolean;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const heading = en ? "Selected work" : "Wybrane prace";
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const slides = items.flatMap(item =>
    item.images.map(src => ({ src, title: en ? item.en : item.pl }))
  );
  const step = (d: number) =>
    setIndex(i => (i + d + slides.length) % slides.length);
  const slide = slides[index] ?? slides[0];
  return (
    <>
      {" "}
      <div className="work-grid">
        {items.map((item, i) => {
          const title = en ? item.en : item.pl;
          return (
            <button
              type="button"
              key={item.images.join()}
              aria-label={title}
              onClick={() => {
                setIndex(
                  items.slice(0, i).reduce((n, v) => n + v.images.length, 0)
                );
                dialog.current?.showModal();
              }}
            >
              <span>
                <img
                  loading="lazy"
                  src={item.cover ?? item.images[0]}
                  alt={title}
                />
              </span>
              {item.label && <small>{item.label}</small>}
              <em aria-hidden="true">↗</em>
              {title}
            </button>
          );
        })}
      </div>
      <dialog
        className={portfolio ? "work-zoom portfolio-zoom" : "work-zoom"}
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
    </>
  );
}
