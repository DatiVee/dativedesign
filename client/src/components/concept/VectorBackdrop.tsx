import { useEffect, useRef } from "react";

/*
 * Tło całej strony w wariancie "vector": lekki obszar roboczy, sam CSS.
 *
 * - Siatka punktów (jak siatka przyciągania w programie do projektowania) bardzo powoli dryfuje
 *   po przekątnej. Animowany jest tylko transform całej warstwy – liczy to karta graficzna,
 *   bez pętli w JavaScripcie i bez przerysowywania klatek.
 * - Pod kursorem punkty siatki rozjaśniają się na złoto (maska w miejscu kursora). JavaScript
 *   tylko ustawia dwie zmienne CSS przy ruchu myszy, najwyżej raz na klatkę.
 * Style: concept-fx.css (.c-backdrop). Ograniczenie ruchu: siatka stoi.
 */

export function VectorBackdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const html = document.documentElement;
    html.classList.add("c-backdrop-on");

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) {
      return () => html.classList.remove("c-backdrop-on");
    }

    let raf = 0;
    let clientX = 0;
    let clientY = 0;
    const update = () => {
      raf = 0;
      element.style.setProperty("--mx", `${clientX}px`);
      element.style.setProperty("--my", `${clientY}px`);
      element.setAttribute("data-pointer", "");
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      clientX = event.clientX;
      clientY = event.clientY;
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onLeave = () => element.removeAttribute("data-pointer");

    window.addEventListener("pointermove", onMove, { passive: true });
    html.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      html.removeEventListener("pointerleave", onLeave);
      html.classList.remove("c-backdrop-on");
    };
  }, []);

  return (
    <div ref={ref} className="c-backdrop" aria-hidden="true">
      <div className="c-backdrop__plane">
        <div className="c-backdrop__dots" />
        <div className="c-backdrop__glow" />
      </div>
    </div>
  );
}
