// src/components/NotFoundPage.jsx
//
// Seite „nicht gefunden“ für unbekannte Adressen (#/…), statt still auf die Startseite zu springen.
// Web-Richtlinie (03.12.2026): eigene 404-Seite mit Weg zurück.

import { routes } from "../lib/hashRoute";

const LINK =
  "inline-flex min-h-[44px] items-center text-[var(--primary)] underline underline-offset-2 hover:text-[var(--primary-hover)]";

export default function NotFoundPage() {
  return (
    <main className="page pb-24 pt-16 font-body">
      <p className="kicker">Seite nicht gefunden</p>
      <h1 className="font-display mt-3 text-[40px] leading-tight text-[var(--heading)]">Diese Seite gibt es nicht</h1>
      <p className="mt-4 max-w-[60ch] text-[var(--text-soft)]">
        Vielleicht hat sich die Adresse geändert oder es gibt einen Tippfehler. Von hier aus geht es weiter:
      </p>
      <ul className="mt-6 space-y-1">
        <li>
          <a href={routes.home()} className={LINK}>Zur Startseite</a>
        </li>
        <li>
          <a href={routes.aktien()} className={LINK}>Aktie suchen</a>
        </li>
        <li>
          <a href={routes.lernen()} className={LINK}>Zur Akademie</a>
        </li>
        <li>
          <a href={routes.kontakt({ topic: "fehler" })} className={LINK}>Fehler melden</a>
        </li>
      </ul>
    </main>
  );
}
