import { useEffect, useState } from "react";
import { Snowflake, Sparkle } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import "./holiday-hours.css";

const cutoff = Date.parse("2027-01-04T00:00:00+01:00");

export function HolidayHours() {
  const { locale } = useLocale();
  const en = locale === "en";
  const [visible, setVisible] = useState(() => Date.now() < cutoff);
  useEffect(() => {
    if (!visible) return;
    let timer: number;
    function schedule() {
      const remaining = cutoff - Date.now();
      if (remaining <= 0) setVisible(false);
      else timer = window.setTimeout(schedule, Math.min(remaining, 86400000));
    }
    schedule();
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;
  return (
    <aside className="dv-holiday" aria-label={en ? "Holiday opening hours" : "Godziny pracy w okresie świątecznym"}>
      <div className="dv-holiday__inner">
        <strong><Snowflake aria-hidden="true" size={27} strokeWidth={1.6}/>
          {en ? "Merry Christmas and a Happy New Year!" : "Wesołych Świąt i szczęśliwego Nowego Roku!"}
        </strong>
        <span><b>{en ? "24–27 December and 1–3 January" : "24–27 grudnia i 1–3 stycznia"}</b>{" "}
          {en ? "Office and print shop closed" : "Biuro i drukarnia nieczynne"}</span>
        <span><b>{en ? "28–31 December" : "28–31 grudnia"}</b>{" "}
          {en ? "Order processing" : "Realizacja zamówień"}{" "}<span className="dv-hours">8:00–16:00</span></span>
        <em><Sparkle size={14} fill="currentColor" aria-hidden="true"/>
          {en ? "Online orders 24/7" : "Zamówienia online 24/7"}</em>
      </div>
    </aside>
  );
}

