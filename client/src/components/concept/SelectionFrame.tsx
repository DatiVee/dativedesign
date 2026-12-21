/*
 * Ramka zaznaczenia z ośmioma uchwytami, jak po kliknięciu obiektu w programie do projektowania.
 * Pojawia się po najechaniu albo fokusie na karcie-rodzicu (CSS w concept-fx.css: .c-select).
 * `data-label` (opcjonalnie, np. wymiary zdjęcia) wyświetla się w złotej etykiecie w rogu.
 */

const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const;

export function SelectionFrame({ label }: { label?: string }) {
  return (
    <span className="c-select" aria-hidden="true" data-label={label}>
      {HANDLES.map((handle) => (
        <i key={handle} className={`c-select__h c-select__h--${handle}`} />
      ))}
    </span>
  );
}
