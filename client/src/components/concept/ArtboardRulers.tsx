import { useEffect, useRef, useState } from "react";

/*
 * Linijki obszaru roboczego wzdłuż górnej i lewej krawędzi sekcji startowej – jak w programie
 * do projektowania. Podziałka co 10 px, liczby co 100 px, a złoty znacznik na obu linijkach
 * pokazuje położenie kursora. Tylko ekrany z myszą (na dotyku i telefonie ukryte w CSS).
 */

type Props = { interactive: boolean };

export function ArtboardRulers({ interactive }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<{ x: number[]; y: number[] }>({ x: [], y: [] });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      const steps = (length: number) => Array.from({ length: Math.floor(length / 100) + 1 }, (_, index) => index * 100);
      setMarks({ x: steps(width), y: steps(height) });
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element || !interactive) return;
    let raf = 0;
    let clientX = 0;
    let clientY = 0;
    const update = () => {
      raf = 0;
      const rect = element.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      element.toggleAttribute("data-active", inside);
      if (!inside) return;
      element.style.setProperty("--rx", `${x}px`);
      element.style.setProperty("--ry", `${y}px`);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      clientX = event.clientX;
      clientY = event.clientY;
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [interactive]);

  return (
    <div ref={ref} className="c-rulers" aria-hidden="true">
      <div className="c-ruler c-ruler--x">
        {marks.x.map((value) => (
          <span key={value} style={{ left: value }}>
            {value}
          </span>
        ))}
        <i className="c-ruler__marker" />
      </div>
      <div className="c-ruler c-ruler--y">
        {marks.y.map((value) => (
          <span key={value} style={{ top: value }}>
            {value}
          </span>
        ))}
        <i className="c-ruler__marker" />
      </div>
      <span className="c-ruler__corner" />
    </div>
  );
}
