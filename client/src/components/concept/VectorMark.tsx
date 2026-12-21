import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

/*
 * Znak DatiVe jako konstrukcja wektorowa (wariant HERO_VISUAL = "vector").
 *
 * Sekwencja wejścia (raz, po kurtynie intro), jak budowa logo w programie do projektowania:
 *   1. linie pomocnicze przez kluczowe punkty i pod kątem krawędzi znaku,
 *   2. kontur rysuje się linią, a węzły pojawiają się w chwili, gdy dociera do nich linia,
 *   3. ramka zaznaczenia z uchwytami i wymiarami,
 *   4. wypełnienie – znak w ostatecznej formie, węzły przygasają.
 * Potem kursor "zaznacza" najbliższy węzeł: uchwyty wzdłuż krawędzi i współrzędne X/Y.
 *
 * Geometria: obrys sygnetu z favicon-512x512.png (2 wielokąty, zgodność z oryginałem 99,5%).
 * Wszystko w SVG – ostre na każdym ekranie, bez pętli animacji; ruch robi CSS (concept-fx.css).
 */

type Point = readonly [number, number];

/* Układ współrzędnych znaku: 0–1000. Kolejność punktów = kierunek rysowania konturu. */
const OUTER: Point[] = [
  [0, 0],
  [654, 0],
  [998, 366],
  [634, 750],
  [418, 750],
  [780, 364],
  [579, 153],
  [143, 153],
];
const INNER: Point[] = [
  [143, 233],
  [325, 423],
  [326, 575],
  [636, 250],
  [745, 366],
  [144, 998],
];
const CONTOURS = [
  { points: OUTER, start: 350 },
  { points: INNER, start: 700 },
];

const VIEW = { min: -140, size: 1280 };
const DRAW_MS = 1500;
const READY_MS = 2600;
/* węzeł zaznaczony na start (czubek strzałki) i na urządzeniach dotykowych */
const DEFAULT_SELECTED = 2;

const H_GUIDES = [0, 153, 366, 750, 998];
const V_GUIDES = [0, 143, 326, 634, 780, 998];
/* linie pod kątem krawędzi znaku: przez dwa punkty, przedłużone do brzegów */
const DIAGONALS: [Point, Point][] = [
  [OUTER[1], OUTER[2]],
  [INNER[0], INNER[1]],
];

const toPath = (points: Point[]) => `M${points.map(([x, y]) => `${x} ${y}`).join("L")}Z`;
const cssVars = (vars: Record<string, string | number>) => vars as CSSProperties;

type Props = {
  /** Start wejścia (po zejściu kurtyny intro). */
  start: boolean;
  /** Zaznaczanie węzłów kursorem (mysz, bez ograniczenia ruchu). */
  interactive: boolean;
  /** Etykieta wymiarów pod ramką; bez niej (np. w sekcji kontaktu) ramka zostaje bez podpisu. */
  labels?: { size: string };
  /** Mniejsza wersja: bez linii ukośnych i bez etykiety współrzędnych. */
  compact?: boolean;
};

export function VectorMark({ start, interactive, labels, compact = false }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState(DEFAULT_SELECTED);

  const allPoints = useMemo(() => [...OUTER, ...INNER], []);

  /* węzły z opóźnieniem liczonym z drogi, jaką linia konturu przebywa do danego punktu */
  const nodes = useMemo(
    () =>
      CONTOURS.flatMap(({ points, start: contourStart }) => {
        const lengths = points.map((point, index) => {
          const next = points[(index + 1) % points.length];
          return Math.hypot(next[0] - point[0], next[1] - point[1]);
        });
        const perimeter = lengths.reduce((sum, value) => sum + value, 0);
        let travelled = 0;
        return points.map((point, index) => {
          const delay = contourStart + (travelled / perimeter) * DRAW_MS;
          travelled += lengths[index];
          return { point, delay };
        });
      }),
    [],
  );

  const diagonals = useMemo(() => {
    const top = VIEW.min;
    const bottom = VIEW.min + VIEW.size;
    return DIAGONALS.map(([a, b]) => {
      const slope = (b[0] - a[0]) / (b[1] - a[1]);
      return [a[0] + (top - a[1]) * slope, top, a[0] + (bottom - a[1]) * slope, bottom] as const;
    });
  }, []);

  useEffect(() => {
    if (!start) return;
    const timer = window.setTimeout(() => setReady(true), READY_MS);
    return () => window.clearTimeout(timer);
  }, [start]);

  /* kursor zaznacza najbliższy węzeł (w promieniu ok. 1/6 znaku) */
  useEffect(() => {
    if (!interactive || !ready) return;
    let raf = 0;
    let clientX = 0;
    let clientY = 0;
    const update = () => {
      raf = 0;
      const svg = svgRef.current;
      const matrix = svg?.getScreenCTM();
      if (!svg || !matrix) return;
      const local = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
      let best = -1;
      let bestDistance = 170;
      allPoints.forEach(([x, y], index) => {
        const distance = Math.hypot(local.x - x, local.y - y);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      if (best >= 0) setSelected(best);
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
  }, [interactive, ready, allPoints]);

  /* uchwyty zaznaczonego węzła leżą na sąsiednich krawędziach (węzły narożne mają proste krawędzie) */
  const handles = useMemo(() => {
    let offset = 0;
    for (const { points } of CONTOURS) {
      if (selected < offset + points.length) {
        const index = selected - offset;
        const point = points[index];
        const toward = (other: Point) => {
          const dx = other[0] - point[0];
          const dy = other[1] - point[1];
          const length = Math.hypot(dx, dy) || 1;
          const reach = Math.min(110, length * 0.45);
          return [point[0] + (dx / length) * reach, point[1] + (dy / length) * reach] as const;
        };
        return {
          point,
          a: toward(points[(index - 1 + points.length) % points.length]),
          b: toward(points[(index + 1) % points.length]),
        };
      }
      offset += points.length;
    }
    return null;
  }, [selected]);

  if (!start) return <svg className="c-vector" viewBox={`${VIEW.min} ${VIEW.min} ${VIEW.size} ${VIEW.size}`} aria-hidden="true" />;

  const [selX, selY] = handles?.point ?? [0, 0];
  /* etykieta współrzędnych zawsze w polu widzenia: pod węzłem przy górnej krawędzi, po lewej przy prawej */
  const labelBelow = selY < 120;
  const labelX = selX > 820 ? selX - 236 : selX + 26;

  return (
    <svg
      ref={svgRef}
      className="c-vector"
      viewBox={`${VIEW.min} ${VIEW.min} ${VIEW.size} ${VIEW.size}`}
      data-ready={ready || undefined}
      aria-hidden="true"
    >
      <g className="c-vector__guides">
        {H_GUIDES.map((y, index) => (
          <line
            key={`h${y}`}
            x1={VIEW.min}
            x2={VIEW.min + VIEW.size}
            y1={y}
            y2={y}
            pathLength={1}
            style={cssVars({ "--d": index * 60 })}
          />
        ))}
        {V_GUIDES.map((x, index) => (
          <line
            key={`v${x}`}
            x1={x}
            x2={x}
            y1={VIEW.min}
            y2={VIEW.min + VIEW.size}
            pathLength={1}
            style={cssVars({ "--d": 120 + index * 60 })}
          />
        ))}
        {(compact ? [] : diagonals).map(([x1, y1, x2, y2], index) => (
          <line
            key={`d${index}`}
            className="c-vector__diag"
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            pathLength={1}
            style={cssVars({ "--d": 380 + index * 120 })}
          />
        ))}
      </g>

      <path className="c-vector__fill" d={`${toPath(OUTER)}${toPath(INNER)}`} />

      {CONTOURS.map(({ points, start: contourStart }) => (
        <path
          key={contourStart}
          className="c-vector__path"
          d={toPath(points)}
          pathLength={1}
          style={cssVars({ "--d": contourStart })}
        />
      ))}

      <g className="c-vector__box">
        <rect x={-28} y={-28} width={1054} height={1054} />
        {[
          [-28, -28],
          [499, -28],
          [1026, -28],
          [1026, 499],
          [1026, 1026],
          [499, 1026],
          [-28, 1026],
          [-28, 499],
        ].map(([x, y]) => (
          <rect key={`${x}-${y}`} className="c-vector__boxhandle" x={x - 9} y={y - 9} width={18} height={18} />
        ))}
        {labels ? (
          <text className="c-vector__label" x={499} y={1086} textAnchor="middle">
            {labels.size}
          </text>
        ) : null}
      </g>

      {nodes.map(({ point: [x, y], delay }, index) => (
        <rect
          key={index}
          className="c-vector__node"
          data-selected={ready && index === selected ? true : undefined}
          x={x - 11}
          y={y - 11}
          width={22}
          height={22}
          style={cssVars({ "--d": Math.round(delay) })}
        />
      ))}

      {handles ? (
        <g className="c-vector__handles" key={selected}>
          {[handles.a, handles.b].map(([hx, hy], index) => (
            <g key={index}>
              <line x1={selX} y1={selY} x2={hx} y2={hy} />
              <circle cx={hx} cy={hy} r={9} />
            </g>
          ))}
          {compact ? null : (
            <g className="c-vector__readout" transform={`translate(${labelX} ${labelBelow ? selY + 34 : selY - 34})`}>
              <rect x={0} y={-26} width={210} height={44} rx={8} />
              <text x={16} y={4}>
                X {Math.round(selX)}  Y {Math.round(selY)}
              </text>
            </g>
          )}
        </g>
      ) : null}
    </svg>
  );
}
