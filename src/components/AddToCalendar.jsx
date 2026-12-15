// src/components/AddToCalendar.jsx
//
// Knopf „Zum Kalender hinzufügen“ mit Menü (Entwurf „Kalender · Mitte“, 15.12.2026): Apple Kalender, Google Kalender,
// Outlook, andere Kalender-App (Adresse kopieren). Abonniert wird die Watchlist plus die angehakten Terminarten
// über api/kalender.js; die Adresse enthält nur Kürzel und Arten, gespeichert wird nichts.

import { useEffect, useId, useRef, useState } from "react";
import { FEED_KINDS, feedUrl, subscribeLinks } from "../calendar/ics.js";

const CalIcon = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3" y="5" width="18" height="16" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
);

const row = "flex min-h-[46px] w-full items-center justify-between gap-3 border-t border-[var(--cal-line-soft)] px-4 text-left text-[var(--text)] no-underline hover:bg-[var(--surface)]";

export default function AddToCalendar({ tickers = [], kinds = FEED_KINDS }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrap = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (wrap.current && !wrap.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const origin = typeof window !== "undefined" ? window.location.origin : "https://tazkiyah.de";
  const url = feedUrl(origin, { tickers, kinds: kinds.length ? kinds : FEED_KINDS });
  const links = subscribeLinks(url);
  const company = kinds.includes("zahlen") || kinds.includes("hv");

  async function copy() {
    try {
      await navigator.clipboard.writeText(links.copy);
      setCopied(true);
    } catch {
      window.prompt("Adresse zum Einfügen in deine Kalender-App:", links.copy);
    }
  }

  return (
    <div ref={wrap} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          setOpen(!open);
          setCopied(false);
        }}
        className="inline-flex min-h-[40px] items-center gap-2 border border-[var(--green-deep)] bg-[var(--card)] px-3.5 text-[15px] font-semibold text-[var(--green-deep)] hover:bg-[var(--surface)]"
      >
        <CalIcon />
        Zum Kalender hinzufügen
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M2.5 4.5L6 8l3.5-3.5" />
        </svg>
      </button>
      {open && (
        <div
          id={menuId}
          className="absolute left-0 top-12 z-30 w-[340px] max-w-[calc(100vw-40px)] border border-[var(--border)] bg-[var(--card)] shadow-[0_18px_40px_-20px_var(--shadow-green)] min-[900px]:left-auto min-[900px]:right-0"
        >
          <div className="px-4 pb-3 pt-3.5">
            <p className="text-[15px] font-semibold text-[var(--green-deep)]">Termine in deinen Kalender holen</p>
            <p className="mt-1 text-[13px] leading-snug text-[var(--muted)]">
              {tickers.length && company
                ? `Deine Watchlist (${tickers.join(", ")}) und die angehakten Terminarten. Ändert sich ein Termin, zieht dein Kalender von selbst nach.`
                : "Die angehakten Terminarten. Unternehmen aus deiner Watchlist kommen dazu, sobald du dir Aktien merkst."}
            </p>
          </div>
          <a href={links.apple} className={row}>
            <span className="text-[15px] font-semibold">Apple Kalender</span>
            <span className="text-[13px] text-[var(--muted)]">Mac, iPhone, iPad</span>
          </a>
          <a href={links.google} target="_blank" rel="noopener noreferrer" className={row}>
            <span className="text-[15px] font-semibold">Google Kalender</span>
            <span className="text-[13px] text-[var(--muted)]">Gmail-Konto</span>
          </a>
          <a href={links.outlook} target="_blank" rel="noopener noreferrer" className={row}>
            <span className="text-[15px] font-semibold">Outlook</span>
            <span className="text-[13px] text-[var(--muted)]">Outlook.com</span>
          </a>
          <button type="button" onClick={copy} className={row + " bg-[var(--surface)]"}>
            <span className="text-[15px] font-semibold">{copied ? "Adresse kopiert" : "Andere Kalender-App"}</span>
            <span className="text-[13px] text-[var(--muted)]">{copied ? "jetzt dort einfügen" : "Adresse zum Einfügen"}</span>
          </button>
          <p className="border-t border-[var(--cal-line-soft)] px-4 py-2.5 text-[12px] leading-snug text-[var(--muted)]">
            Neue Aktie gemerkt? Dann hier erneut hinzufügen. Die Adresse enthält nur die Kürzel, Tazkiyah speichert nichts.
          </p>
        </div>
      )}
    </div>
  );
}
