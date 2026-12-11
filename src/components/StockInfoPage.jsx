// src/components/StockInfoPage.jsx
//
// Aktienseite OHNE Halal-Status (#/aktie/XYZ für alle Titel außerhalb der Tazkiyah 30, Neue Ausrichtung
// 15.10.2026): Name, Ticker, Branche, Kurs und Chart sowie Unternehmensprofil von TradingView (erst nach
// Zustimmung), Termine und Berichte von SEC EDGAR (CompanyCalendar). Keine Kriterien, keine Ampel, kein Status.
//
// Auch Titel der Tazkiyah 30, deren Prüfung noch nicht abgeschlossen ist, erscheinen hier
// (pending: true), damit öffentlich kein Zwischenstand zu sehen ist.
//
// Archiv Tazkiyah 30 (17.10.2026, VITE_FEATURE_TAZKIYAH30 aus): Diese Seite gilt für ALLE Titel, auch die 30.
// Statt „Sharia-Prüfung nur für die Tazkiyah 30“ steht der Hinweis ohne Einschätzung mit Link zur Akademie;
// „Prüfung wünschen“ und „Zu den Tazkiyah 30“ sind ausgeblendet.

import { useEffect } from "react";
import { routes } from "../lib/hashRoute.js";
import MarketData from "./screening/MarketData.jsx";
import CompanyCalendar from "./CompanyCalendar.jsx";
import { H1_STYLE } from "./screening/format.js";
import { AKADEMIE_PRUEFEN_LABEL, AKADEMIE_PRUEFEN_LINK } from "../lib/lessonFiles.js";
import { FEATURE_TAZKIYAH30 } from "../lib/features.js";

const ASSET_TEXT = { stock: "Aktie", etf: "ETF" };
const linkClass = "text-[var(--primary)] underline underline-offset-2 hover:text-[var(--primary-hover)]";

export default function StockInfoPage({ ticker, row, pending = false, onBack, backLabel = "← Zur Aktiensuche", watchlist = [], onToggleWatchlist }) {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [ticker]);

  const name = row?.name || ticker;
  const meta = [ticker, ASSET_TEXT[row?.assetType], row?.sector].filter(Boolean).join(" · ");
  const saved = watchlist.includes(ticker);

  return (
    <div className="font-body page pb-12 pt-8 text-left">
      <button type="button" onClick={onBack} className="inline-flex min-h-[44px] items-center text-[16px] font-medium text-[var(--primary)] hover:text-[var(--primary-hover)] hover:underline">
        {backLabel}
      </button>

      <header className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display" style={{ ...H1_STYLE, fontSize: "clamp(40px, 6vw, 60px)", lineHeight: 1.05 }}>
            {name}
          </h1>
          <p className="mt-2 text-[15px] text-[var(--muted)]">{meta}</p>
        </div>
        {onToggleWatchlist && (
          <button type="button" onClick={() => onToggleWatchlist(ticker)} aria-pressed={saved} className="btn-secondary">
            {saved ? "✓ In der Watchlist" : "+ Zur Watchlist"}
          </button>
        )}
      </header>

      <section aria-label="Hinweis zur Sharia-Prüfung" className="mt-8 border border-[var(--note-border)] bg-[var(--note-bg)] p-6">
        {!FEATURE_TAZKIYAH30 ? (
          <p className="max-w-[68ch] text-[17px] leading-relaxed text-[var(--text-soft)]">
            Tazkiyah gibt keine Sharia-Einschätzung zu einzelnen Aktien ab. Wie man selbst nach dem AAOIFI-Standard prüfen kann,
            erklären wir in der{" "}
            <a href={AKADEMIE_PRUEFEN_LINK} className={linkClass}>
              {AKADEMIE_PRUEFEN_LABEL}
            </a>
            .
          </p>
        ) : pending ? (
          <p className="max-w-[68ch] text-[17px] leading-relaxed text-[var(--text-soft)]">
            Diese Aktie gehört zu den Tazkiyah 30. Die Prüfung ist noch nicht abgeschlossen; das Ergebnis erscheint, sobald sie
            fertig ist.{" "}
            <a href={routes.tazkiyah30()} className={linkClass}>
              Zu den Tazkiyah 30
            </a>
          </p>
        ) : (
          <>
            <p className="max-w-[68ch] text-[17px] leading-relaxed text-[var(--text-soft)]">
              Eine Sharia-Prüfung bieten wir nur für die Tazkiyah 30 an. Hier steht deshalb kein Halal-Status.
            </p>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
              <a href={routes.kontakt({ topic: "pruefung", ticker })} className={linkClass}>
                Prüfung wünschen
              </a>
              <a href={routes.tazkiyah30()} className={linkClass}>
                Zu den Tazkiyah 30
              </a>
            </p>
          </>
        )}
      </section>

      <MarketData ticker={ticker} exchange={row?.exchange} name={name} variant="info" className="mt-12" />

      <CompanyCalendar ticker={ticker} />

      <p className="mt-10 max-w-[62ch] text-sm leading-relaxed text-[var(--muted)]">
        Kurse über TradingView. Die Inhalte dienen der Information und sind keine Anlageberatung.
      </p>
    </div>
  );
}
