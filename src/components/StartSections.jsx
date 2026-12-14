// src/components/StartSections.jsx
//
// Neue Abschnitte der Startseite (Entwurf „Mischung“, 14.12.2026, Design-Leinwand
// https://claude.ai/artifact/MJcG6t7uHngFxTrAU6w1TN): Reinigungsrechner, Band „Dein Montag“,
// „Dein Tazkiyah“, „Für Deutschland gemacht“, „Worauf du dich verlassen kannst“ und die Rosette,
// die sich im Bogen einmal zeichnet. Hintergrund: Claude Doc „Tazkiyah – Was Menschen wiederkommen lässt“.

import { useState } from "react";
import { routes } from "../lib/route.js";
import { formatEuro, purificationAmount } from "../lib/purification.js";
import { useProgress } from "../lib/akademieProgress.js";
import { isOpenable } from "../lib/lessonFiles.js";
import { LESSONS, lessonBySlug } from "../data/lernpfad.js";
import { SOON_KEYS } from "./Sidebar.jsx";

const kicker = "text-[14px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-soft)]";
const h2 = "font-display text-[var(--green-deep)]";
const link = "inline-flex min-h-[44px] items-center font-semibold text-[var(--primary)] underline-offset-4 hover:text-[var(--primary-hover)] hover:underline";
const btnDark = "inline-flex min-h-[48px] items-center bg-[var(--green-deep)] px-6 text-[17px] font-semibold text-[var(--paper)] no-underline hover:opacity-90";

/** Rosette, die sich beim Laden einmal zeichnet (Animation in index.css, ohne Bewegung bei „reduzierter Bewegung“). */
export function ArchRosette({ className = "" }) {
  return (
    <svg aria-hidden="true" focusable="false" width="112" height="112" viewBox="0 0 100 100" className={"rosette-draw " + className}>
      <circle cx="50" cy="50" r="47" style={{ fill: "var(--green-deep)" }} />
      <g className="rosette-lines" fill="none" style={{ stroke: "var(--gold-light)" }} strokeWidth="2.4">
        <rect x="22" y="22" width="56" height="56" />
        <rect x="22" y="22" width="56" height="56" transform="rotate(45 50 50)" />
        <circle cx="50" cy="50" r="12" />
      </g>
    </svg>
  );
}

function Field({ id, label, value, onChange }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-[15px] font-semibold text-[var(--green-deep)]">
        {label}
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[48px] border border-[var(--gold-line)] bg-white px-3.5 text-[18px] text-[var(--text)]"
      />
    </div>
  );
}

/** Reinigungsrechner: Standard AAOIFI je Aktie (SS 21, 3/4/6/4), daneben die vereinfachte Dividenden-Methode. */
export function PurificationCalculator() {
  const [mode, setMode] = useState("aaoifi");
  const [v, setV] = useState({ aktien: "40", jeAktie: "0,125", dividende: "400", quote: "1,6" });
  const set = (k) => (val) => setV((o) => ({ ...o, [k]: val }));
  const amount = purificationAmount(mode, v);
  const tab = (on) =>
    "min-h-[44px] border border-[var(--green-deep)] px-4 text-[15px] font-semibold " +
    (on ? "bg-[var(--green-deep)] text-[var(--paper)]" : "bg-transparent text-[var(--green-deep)] hover:bg-[var(--surface)]");

  return (
    <section id="rechner" aria-labelledby="rechner-titel" className="page pb-[72px] scroll-mt-24">
      <div className="flex flex-wrap border border-[var(--gold-line)] bg-[var(--surface)]">
        <div className="min-w-0 flex-[1_1_320px] border-[var(--border)] p-8 min-[900px]:border-r max-[640px]:p-5">
          <p className={kicker}>Reinigungsrechner</p>
          <h2 id="rechner-titel" className={h2 + " mt-3 text-[40px] leading-[1.05]"} style={{ fontWeight: 500 }}>
            Wie viel solltest du reinigen?
          </h2>
          <p className="mt-3.5 text-[17px] leading-relaxed text-[var(--text-soft)]">
            In zehn Sekunden, nur mit deinen eigenen Zahlen. Standard ist der Rechenweg nach AAOIFI SS 21, 3/4/6.
          </p>
          <a href={isOpenable("3-5") ? routes.lesson("3-5") : routes.methodik()} className={link + " mt-2"}>
            Was Reinigung ist und warum →
          </a>
        </div>
        <div className="flex min-w-0 flex-[2_1_520px] flex-col gap-5 p-8 max-[640px]:p-5">
          <div role="group" aria-label="Rechenweg" className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={mode === "aaoifi"} onClick={() => setMode("aaoifi")} className={tab(mode === "aaoifi")}>
              Je Aktie (AAOIFI)
            </button>
            <button type="button" aria-pressed={mode === "dividende"} onClick={() => setMode("dividende")} className={tab(mode === "dividende")}>
              Über die Dividende (vereinfacht)
            </button>
          </div>
          {mode === "aaoifi" ? (
            <>
              <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))" }}>
                <Field id="r-aktien" label="Deine Aktien am Periodenende" value={v.aktien} onChange={set("aktien")} />
                <Field id="r-jeaktie" label="Verbotene Einnahmen je Aktie (€)" value={v.jeAktie} onChange={set("jeAktie")} />
              </div>
              <p className="text-[14px] leading-relaxed text-[var(--muted)]">
                Zählt auch, wenn keine Dividende gezahlt wurde. Den Betrag je Aktie nennt der Geschäftsbericht; bald steht er auf jeder Aktienseite.
              </p>
            </>
          ) : (
            <>
              <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))" }}>
                <Field id="r-div" label="Erhaltene Dividende (€)" value={v.dividende} onChange={set("dividende")} />
                <Field id="r-quote" label="Anteil verbotener Einnahmen (%)" value={v.quote} onChange={set("quote")} />
              </div>
              <p className="text-[14px] leading-relaxed text-[var(--muted)]">
                Weit verbreitet in Apps und Indizes. Ohne Dividende ergibt dieser Weg 0 €, AAOIFI rechnet anders.
              </p>
            </>
          )}
          <div aria-live="polite" className="flex flex-wrap items-baseline gap-x-5 gap-y-2 bg-[var(--green-deep)] px-5 py-[18px] text-[var(--paper)]">
            <span className="font-display text-[44px] leading-none text-[var(--gold-light)]">{formatEuro(amount)}</span>
            <span className="min-w-0 flex-[1_1_260px] text-[16px] leading-snug">
              abgeben, an Bedürftige oder gemeinnützig, ohne dafür Lohn zu erwarten. Nicht für Steuern oder Gebühren nutzen.
            </span>
          </div>
          <p className="text-[13px] text-[var(--muted)]">Rechenhilfe, keine Fatwa. Ob auch Kursgewinne zu reinigen sind, sehen Gelehrte unterschiedlich.</p>
        </div>
      </div>
    </section>
  );
}

/** Grünes Band „Dein Montag“: der Wochenbericht als fester Termin. */
export function MondayBand({ aboHref = "#abo-start-titel" }) {
  const tiles = [
    ["12:00", "Bericht erscheint"],
    ["Mail", "Link im Postfach"],
    ["5 Min.", "Das Wichtigste vorn"],
  ];
  return (
    <section aria-labelledby="montag-titel" className="on-green bg-[var(--green-deep)] text-[var(--paper)]">
      <div aria-hidden="true" className="h-1.5" style={{ background: "repeating-linear-gradient(90deg, var(--gold-line) 0 18px, transparent 18px 26px)" }} />
      <div className="page flex flex-wrap items-center gap-12 py-16 max-[640px]:py-12">
        <div className="min-w-0 flex-[1_1_420px]">
          <p className="text-[14px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-light)]">Dein Montag</p>
          <h2 id="montag-titel" className="font-display mt-3 text-[48px] leading-[1.05] text-[var(--paper)] max-[640px]:text-[38px]" style={{ fontWeight: 500 }}>
            Jeden Montag um 12 Uhr. Fünf Minuten. Die ganze Woche.
          </h2>
          <p className="mt-4 text-[18px] leading-relaxed" style={{ color: "#E8E2D2" }}>
            Was an den Märkten passiert ist und warum, mit Quellen und einer kurzen Einordnung für muslimische Anleger. Kostenlos, ohne Konto.
          </p>
        </div>
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-4">
          <div className="grid grid-cols-3 gap-3 max-[420px]:grid-cols-1">
            {tiles.map(([big, small]) => (
              <div key={big} className="border border-[var(--gold-line)] p-4">
                <p className="font-display text-[30px] text-[var(--gold-light)]">{big}</p>
                <p className="mt-1 text-[15px] leading-snug">{small}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={aboHref} className="inline-flex min-h-[48px] items-center bg-[var(--gold-line)] px-6 text-[17px] font-semibold text-[var(--green-deep)] no-underline hover:opacity-90">
              Montags-Mail abonnieren
            </a>
            <a href={routes.wochenbericht()} className="inline-flex min-h-[48px] items-center border border-[var(--gold-line)] px-6 text-[17px] font-semibold text-[var(--paper)] no-underline hover:bg-[rgba(255,255,255,.06)]">
              Aktuelle Ausgabe lesen
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Soon() {
  return <span className="self-start bg-[var(--gold-light)] px-2.5 py-1 text-[13px] font-semibold text-[var(--green-deep)]">folgt bald</span>;
}

function Card({ title, text, children }) {
  return (
    <div className="flex flex-col gap-2.5 border border-[var(--border)] bg-[var(--surface)] p-6">
      <h3 className="font-display text-[26px] font-semibold leading-tight text-[var(--green-deep)]" style={{ margin: 0 }}>
        {title}
      </h3>
      <p className="text-[15px] leading-relaxed text-[var(--text-soft)]">{text}</p>
      {children}
    </div>
  );
}

/** „Dein Tazkiyah“: was die Seite sich für dich merkt. */
export function YourTazkiyah({ onGo, onOpenAuth, loggedIn }) {
  const { read } = useProgress();
  const total = LESSONS.length;
  const done = [...read].filter((s) => lessonBySlug(s)).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const calendarOpen = !SOON_KEYS.has("kalender");
  return (
    <section aria-labelledby="dein-titel" className="page pb-16 pt-20 max-[640px]:pt-14">
      <p className={kicker + " text-center"}>Dein Tazkiyah</p>
      <h2 id="dein-titel" className={h2 + " mt-3 text-center text-[48px] leading-[1.05] max-[640px]:text-[38px]"} style={{ fontWeight: 500 }}>
        Deine Unternehmen. Deine Termine. Dein Lernstand.
      </h2>
      <p className="mx-auto mt-4 max-w-[640px] text-center text-[18px] leading-relaxed text-[var(--text-soft)]">
        Mit einem kostenlosen Konto merkt sich Tazkiyah, was dich interessiert, und erinnert dich rechtzeitig.
      </p>
      <div className="mt-11 grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))" }}>
        <Card title="Meine Termine" text="Quartalszahlen, Dividenden und Hauptversammlungen deiner Unternehmen, mit Erinnerung.">
          {calendarOpen ? (
            <button type="button" onClick={() => onGo("calendar")} className={link + " self-start"}>
              Zum Kalender
            </button>
          ) : (
            <Soon />
          )}
        </Card>
        <Card title="Meine Woche" text="Was bei den Unternehmen auf deiner Watchlist passiert ist, kurz zusammengefasst.">
          <Soon />
        </Card>
        <Card title="Mein Lernstand" text="Lektion für Lektion durch den Lernpfad. Eine pro Woche reicht.">
          <div className="mt-1 h-2 bg-[var(--border)]" role="progressbar" aria-label="Gelesene Lektionen" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
            <div className="h-2 bg-[var(--primary)]" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-[14px] text-[var(--muted)]">{done ? `${done} von ${total} Lektionen gelesen` : "Noch nicht begonnen"}</p>
          <a href={routes.lernen()} className={link + " -mt-1 self-start"}>
            {done ? "Weiterlernen" : "Zum Lernpfad"}
          </a>
        </Card>
        <Card title="Mein Zakat-Stichtag" text="Einmal festlegen, jedes Jahr rechtzeitig erinnert werden. Mit Rechner und Anleitung.">
          <Soon />
        </Card>
      </div>
      {!loggedIn && (
        <div className="mt-7 text-center">
          <button type="button" onClick={() => onOpenAuth?.("signup")} className={btnDark}>
            Kostenloses Konto anlegen
          </button>
        </div>
      )}
    </section>
  );
}

const DE_TOPICS = [
  { slug: "2-10", title: "Zinsen auf dem Verrechnungskonto", text: "Was du als Muslim damit machst, je Broker" },
  { slug: "3-5", title: "Dividende reinigen", text: "Mit der echten Broker-Abrechnung erklärt" },
  { slug: "3-6", title: "Zakat auf Aktien berechnen", text: "Rechenbeispiel in Euro" },
  { slug: "3-7", title: "Halal-ETF als Sparplan", text: "Welche es in Deutschland gibt, laut Anbieter" },
  { slug: "2-9", title: "Reinigung und Abgeltungsteuer", text: "Wie beides zusammenpasst" },
  { href: routes.methodik(), title: "Warum Apps eine Aktie verschieden einstufen", text: "Unterschiedliche Regeln, offen erklärt" },
];

/** „Für Deutschland gemacht“: konkrete deutsche Fragen, verlinkt auf Lektionen (noch nicht online → „folgt“). */
export function GermanyTopics() {
  return (
    <section aria-labelledby="de-titel" className="border-y border-[var(--border)] bg-[var(--surface)]">
      <div className="page flex flex-wrap gap-12 py-[72px] max-[640px]:py-14">
        <div className="min-w-0 flex-[1_1_340px]">
          <p className={kicker}>Für Deutschland gemacht</p>
          <h2 id="de-titel" className={h2 + " mt-3 text-[44px] leading-[1.05] max-[640px]:text-[36px]"} style={{ fontWeight: 500 }}>
            Die Fragen, die dir sonst keiner konkret beantwortet.
          </h2>
          <p className="mt-4 text-[18px] leading-relaxed text-[var(--text-soft)]">
            Deutsche Broker, Abgeltungsteuer, Xetra und UCITS-ETFs: Schritt für Schritt, mit Beispielen in Euro und Quellen.
          </p>
        </div>
        <ul className="grid min-w-0 flex-[2_1_560px] gap-x-8" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))" }}>
          {DE_TOPICS.map((t) => {
            const href = t.href || (isOpenable(t.slug) ? routes.lesson(t.slug) : null);
            const inner = (
              <>
                <span className="font-display block text-[24px] font-semibold leading-tight text-[var(--green-deep)]">{t.title}</span>
                <span className="mt-0.5 block text-[15px] text-[var(--text-soft)]">
                  {t.text}
                  {!href && <span className="text-[var(--muted)]"> · folgt</span>}
                </span>
              </>
            );
            return (
              <li key={t.title} className="border-b border-[var(--border)]">
                {href ? (
                  <a href={href} className="block py-[18px] text-[var(--text)] no-underline hover:[&_span:first-child]:underline">
                    {inner}
                  </a>
                ) : (
                  <div className="py-[18px]">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** „Worauf du dich verlassen kannst“: drei Grundsätze. */
export function TrustStrip() {
  const items = [
    ["Quellen zu jeder Zahl", "Jeder Bericht nennt, woher er seine Angaben hat."],
    ["Erklären statt urteilen", "Keine Fatwa, keine Kaufempfehlung. Du entscheidest."],
    ["Nach AAOIFI-Standard", "Die Methodik ist offen, jede Regel mit Fundstelle."],
  ];
  return (
    <section aria-labelledby="vertrauen-titel" className="border-t-[3px] border-[var(--gold-line)] pt-5">
      <p id="vertrauen-titel" className={kicker}>
        Worauf du dich verlassen kannst
      </p>
      <div className="mt-4 grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))" }}>
        {items.map(([t, d]) => (
          <div key={t}>
            <p className="font-display text-[24px] font-semibold text-[var(--green-deep)]">{t}</p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--text-soft)]">{d}</p>
          </div>
        ))}
      </div>
      <a href={routes.methodik()} className={link + " mt-2"}>
        Zur Methodik →
      </a>
    </section>
  );
}
