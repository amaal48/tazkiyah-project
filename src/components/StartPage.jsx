// src/components/StartPage.jsx
//
// Startseite (#/), Design B2 „Das Muster, hell“ (16.10.2026). Seit 14.12.2026 Aufbau nach dem Entwurf „Mischung“
// (Design-Leinwand https://claude.ai/artifact/MJcG6t7uHngFxTrAU6w1TN): Aufmacher mit lebendiger Bericht-Karte und Rosette,
// Reinigungsrechner, Band „Dein Montag“, „Dein Tazkiyah“, Termine, „Für Deutschland gemacht“, Blog, Grundsätze, Newsletter.
// Neue Abschnitte in StartSections.jsx; die „Drei Wege“ sind entfallen. Ursprünglicher Aufbau nach der Vorlage
// tazkiyah-design-b2-startseite.html: Aufmacher mit Spitzbogen und Wochenbericht, grünes Band
// „Drei Wege durch Tazkiyah“ (Lernen → Selbst prüfen → Dranbleiben; seit 18.10.2026 hell, Entwurf „Startseite ruhiger“), die Tazkiyah 30 und „Diese Woche“
// in Manuskript-Rahmen, darunter der rechtliche Hinweis. Platzhalter der Vorlage sind durch echte Daten
// ersetzt (Wochenbericht: neueste veröffentlichte Ausgabe aus weekly_reports, Endergebnisse der Tazkiyah 30, Termine aus company_calendar)
// oder durch „folgt“. Die Legende (konform / nicht konform) steht nur auf der Seite der Tazkiyah 30.
// Archiv Tazkiyah 30 (17.10.2026, VITE_FEATURE_TAZKIYAH30 aus): Kasten „Die Tazkiyah 30“ und der Link
// darauf ausgeblendet, „Diese Woche“ steht allein.

import { useMemo } from "react";
import { routes } from "../lib/route.js";
import { usePublishedReports } from "../lib/weeklyReportsData.js";
import { fmtNextIssue, fmtRange, nextIssueAt, reportMinutes, reportSlug } from "../lib/weeklyReport.js";
import { useScreeningList } from "../lib/screeningData.js";
import { todayIso, upcomingEvents, useCalendarList } from "../lib/calendarData.js";
import { addDays } from "../calendar/secCalendar.js";
import { TAZKIYAH30_SIZE } from "../data/tazkiyah30.js";
import { FEATURE_TAZKIYAH30 } from "../lib/features.js";
import { LegalNoticeFull } from "./screening/LegalNotice.jsx";
import NewsletterBox from "./NewsletterBox.jsx";
import { ArchRosette, GermanyTopics, MondayBand, PurificationCalculator, TrustStrip, YourTazkiyah } from "./StartSections.jsx";
import { ArchFrame, ManuscriptFrame } from "./ornaments.jsx";
import { AKADEMIE_HAS_LESSONS } from "../lib/lessonFiles.js";
import { POSTS } from "../lib/blogPosts.js";
import { topicLabel } from "../lib/blog.js";

const linkClass = "font-semibold text-[var(--primary)] underline-offset-2 hover:text-[var(--primary-hover)] hover:underline";

/** „Nächste Ausgabe: Mo., 21.12., 12 Uhr“ unter der Bericht-Karte (14.12.2026). */
function NextIssue() {
  const next = useMemo(() => nextIssueAt(new Date()), []);
  return (
    <p className="mt-3 border-t border-[var(--border)] pt-3">
      <span className="inline-flex items-center bg-[var(--green-deep)] px-2.5 py-1 text-[13px] font-semibold text-[var(--paper)]">
        Nächste Ausgabe: {fmtNextIssue(next)}
      </span>
    </p>
  );
}

/** Karte im Spitzbogen: neueste veröffentlichte Ausgabe (nur status = veroeffentlicht). */
function WeeklyReportCard({ headingId = "wochenbericht" }) {
  const { loading, reports } = usePublishedReports();
  const report = reports[0] || null;
  return (
    <section className="border-t-[3px] border-[var(--gold-line)] bg-[var(--paper)] px-[26px] py-7 text-[var(--text)]" aria-labelledby={headingId}>
      <p className="kicker">{report ? `Wochenbericht · KW ${report.kw}` : "Wochenbericht"}</p>
      {loading ? (
        <p className="mt-3 text-[15px] text-[var(--text-soft)]">Lade …</p>
      ) : !report ? (
        <>
          <h2 id={headingId} className="font-display mt-2.5 text-[32px] font-semibold leading-[1.1] text-[var(--heading)]">
            Die erste Ausgabe erscheint in Kürze.
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--text-soft)]">Das Wichtigste der Woche in drei Sätzen, jeden Montag.</p>
        </>
      ) : (
        <>
          <h2 id={headingId} className="font-display mt-2.5 text-[32px] font-semibold leading-[1.1] text-[var(--heading)]">
            {report.titel}
          </h2>
          <p className="mt-3.5 text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Das Wichtigste in drei Sätzen</p>
          <p className="mt-1.5 line-clamp-3 text-[15px] leading-relaxed text-[var(--text-soft)]">{report.drei_saetze}</p>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4">
            <a href={routes.wochenbericht(reportSlug(report))} className={"inline-flex min-h-[44px] items-center " + linkClass}>
              Zum Bericht
            </a>
            <span className="text-[13px] text-[var(--muted)]">
              {fmtRange(report.zeitraum_von, report.zeitraum_bis)} · ca. {reportMinutes(report)} Min.
            </span>
          </div>
          <NextIssue />
        </>
      )}
    </section>
  );
}

/** Schmale Leiste mit den letzten Blogbeiträgen; ohne Beiträge ausgeblendet. */
function BlogStrip() {
  const latest = POSTS.slice(0, 3);
  if (latest.length === 0) return null;
  return (
    <section className="page pb-16" aria-labelledby="aus-dem-blog">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--green-deep)] pb-3">
        <h2 id="aus-dem-blog" className="font-display text-[var(--heading)]" style={{ margin: 0, fontSize: "32px", fontWeight: 500 }}>
          Aus dem Blog
        </h2>
        <a href={routes.blog()} className={"inline-flex min-h-[44px] items-center " + linkClass}>
          Zum Blog
        </a>
      </div>
      <ul className="grid gap-x-8" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))" }}>
        {latest.map((p) => (
          <li key={p.slug} className="border-b border-[var(--line)]">
            <a href={routes.blogPost(p.slug)} className="group block py-4 text-[var(--text)]">
              {p.thema && <span className="kicker">{topicLabel(p.thema)}</span>}
              <span className="font-display mt-1 block text-[24px] font-semibold leading-tight text-[var(--heading)] group-hover:text-[var(--primary)]">{p.titel}</span>
              <span className="mt-1 block text-[14px] text-[var(--muted)]">ca. {p.lesezeit} Min. Lesezeit</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Endergebnisse der Tazkiyah 30, alphabetisch (keine Rangfolge). */
function Tazkiyah30Box() {
  const { rows, loading, error } = useScreeningList();
  const done = rows.filter((r) => r.hasFinalResult).sort((a, b) => a.name.localeCompare(b.name, "de"));
  const shown = done.slice(0, 6);
  return (
    <ManuscriptFrame className="min-w-0 flex-[1_1_400px]" as="section" aria-labelledby="t30-titel">
      <p className="kicker">Aus der Prüfung</p>
      <h2 id="t30-titel" className="font-display mt-2.5 text-[42px] leading-[1.05] text-[var(--heading)]">
        Die Tazkiyah 30
      </h2>
      <p className="mt-2.5 text-[17px] leading-relaxed text-[var(--text-soft)]">
        Dreißig Aktien, von Hand nach AAOIFI-Standard Nr. 21 geprüft, jede Aussage mit Fundstelle.
      </p>
      <ul className="mt-5">
        {loading && <li className="border-b border-[var(--line)] py-3 text-[var(--text-soft)]">Lade …</li>}
        {!loading && (error || shown.length === 0) && (
          <li className="border-b border-[var(--line)] py-3 text-[var(--text-soft)]">Erste Ergebnisse folgen.</li>
        )}
        {shown.map((r) => (
          <li key={r.ticker} className="border-b border-[var(--line)]">
            <a href={routes.stock(r.ticker)} className="flex min-h-[48px] items-center justify-between gap-4 py-2 text-[17px] text-[var(--text)] hover:text-[var(--primary)]">
              <span className="min-w-0">{r.name}</span>
              <span className={"flex-none font-semibold " + (r.status === "konform" ? "text-[var(--ok-text)]" : "text-[var(--bad-text)]")}>
                {r.status === "konform" ? "konform" : "nicht konform"}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <a href={routes.tazkiyah30()} className={"inline-flex min-h-[44px] items-center " + linkClass}>
          Alle 30 ansehen
        </a>
        {!loading && !error && (
          <span className="text-[14px] text-[var(--muted)]">
            {done.length} von {TAZKIYAH30_SIZE} geprüft
          </span>
        )}
      </div>
    </ManuscriptFrame>
  );
}

const KIND_TEXT = { zahlen: "Quartalszahlen", hv: "Hauptversammlung" };
const MAX_EVENTS = 5;

function dayShort(iso) {
  const d = new Date(`${iso}T12:00:00Z`);
  const wd = d.toLocaleDateString("de-DE", { weekday: "short", timeZone: "UTC" }).replace(".", "");
  return `${wd} ${d.getUTCDate()}.`;
}

/** Termine der nächsten 7 Tage: Tazkiyah 30 zuerst (im Archiv ohne Vorrang), aufgefüllt mit weiteren Aktien, nach Datum. */
function ThisWeekBox({ onGo }) {
  const cal = useCalendarList();
  const list = useScreeningList();
  const from = todayIso();
  const to = addDays(from, 6);
  const { shown, total } = useMemo(() => {
    const all = upcomingEvents(cal.rows, from, to)
      .map((e) => ({ ...e, sec: list.byTicker.get(e.ticker) }))
      .filter((e) => e.sec);
    const t30 = all.filter((e) => e.sec.inTazkiyah30);
    const pick = [...t30, ...all.filter((e) => !e.sec.inTazkiyah30)].slice(0, MAX_EVENTS);
    pick.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    return { shown: pick, total: all.length };
  }, [cal.rows, list.rows, from, to]); // eslint-disable-line react-hooks/exhaustive-deps
  const loading = cal.loading || list.loading;

  return (
    <ManuscriptFrame className="min-w-0 flex-[1_1_400px]" as="section" aria-labelledby="woche-titel">
      <p className="kicker">Kalender</p>
      <h2 id="woche-titel" className="font-display mt-2.5 text-[42px] leading-[1.05] text-[var(--heading)]">
        Nächste Termine
      </h2>
      <ul className="mt-5">
        {loading && <li className="border-b border-[var(--line)] py-3 text-[var(--text-soft)]">Lade …</li>}
        {!loading && shown.length === 0 && (
          <li className="border-b border-[var(--line)] py-3 text-[var(--text-soft)]">In den nächsten sieben Tagen stehen keine Termine an.</li>
        )}
        {shown.map((e) => (
          <li key={`${e.ticker}-${e.kind}`} className="flex items-baseline gap-[18px] border-b border-[var(--line)] py-3">
            <span className="font-display w-16 flex-none text-[24px] text-[var(--gold-soft)]">{dayShort(e.date)}</span>
            <a href={routes.stock(e.ticker)} className="min-w-0 text-[17px] text-[var(--text)] hover:text-[var(--primary)]">
              {KIND_TEXT[e.kind]} · {e.sec.name}
              {e.kind === "zahlen" && e.status !== "bestaetigt" && <span className="text-[var(--muted)]"> (voraussichtlich)</span>}
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <button type="button" onClick={() => onGo("calendar")} className={"inline-flex min-h-[44px] items-center " + linkClass}>
          Zum Kalender
        </button>
        {!loading && total > shown.length && <span className="text-[14px] text-[var(--muted)]">{total - shown.length} weitere Termine</span>}
      </div>
    </ManuscriptFrame>
  );
}

export default function StartPage({ onGo, onOpenAuth, loggedIn = false }) {
  return (
    <div className="font-body">
      {/* Aufmacher */}
      <div className="page">
        <section className="flex flex-wrap items-center gap-14 pb-20 pt-[72px] max-[640px]:gap-8 max-[640px]:pb-10 max-[640px]:pt-8">
          <div className="min-w-0 flex-[3_1_520px]">
            <p className="kicker text-[15px]">Halal investieren auf Deutsch</p>
            <h1
              className="font-display text-[var(--heading)]"
              style={{ fontSize: "clamp(40px, 8vw, 84px)", lineHeight: 0.98, fontWeight: 500, margin: "18px 0 0" }}
            >
              Investieren verstehen. <span className="italic text-[var(--gold-soft)]">Schritt für Schritt.</span>
            </h1>
            <p className="mt-[26px] max-w-[560px] text-[20px] leading-relaxed text-[var(--text-soft)] max-[640px]:mt-4 max-[640px]:text-[17px]">
              Vom ersten Depot bis zur Reinigung, konkret für deutsche Broker, Steuern und ETFs. Und jeden Montag weißt du in fünf
              Minuten, was am Markt los war.
            </p>
            <div className="mt-[34px] flex flex-wrap gap-3.5 max-[640px]:mt-6">
              <a href="#abo-start-titel" className="btn-primary">
                Jeden Montag per Mail
              </a>
              {AKADEMIE_HAS_LESSONS ? (
                <a href={routes.lernen()} className="btn-secondary">
                  Mit den Grundlagen starten
                </a>
              ) : (
                <a href={routes.methodik()} className="btn-secondary">
                  Worauf du achten solltest
                </a>
              )}
            </div>
          </div>

          {/* Handy: Bericht ohne großen Bogen, damit er gleich unter dem Aufmacher sichtbar ist */}
          <div className="w-full min-[641px]:hidden">
            <div className="border border-[var(--gold-line)]">
              <WeeklyReportCard headingId="wochenbericht-mobil" />
            </div>
          </div>
          <div className="w-full min-w-0 flex-[2_1_340px] max-[640px]:hidden">
            <ArchFrame minHeight={520} paddingTop={200} className="mx-auto max-w-[460px]">
              <ArchRosette className="absolute left-1/2 top-16 -translate-x-1/2" />
              <div className="px-9 pb-9 max-[640px]:px-6 max-[640px]:pb-6">
                <WeeklyReportCard />
              </div>
            </ArchFrame>
          </div>
        </section>
      </div>

      {/* Reinigungsrechner (14.12.2026) */}
      <PurificationCalculator />

      {/* Dein Montag: Wochenbericht als fester Termin */}
      <MondayBand />

      {/* Dein Tazkiyah: was sich die Seite für dich merkt */}
      <YourTazkiyah onGo={onGo} onOpenAuth={onOpenAuth} loggedIn={loggedIn} />

      {/* Termine dieser Woche (echte Daten) und Tazkiyah 30 */}
      <div className="page pb-16">
        <div className="flex flex-wrap gap-8">
          {FEATURE_TAZKIYAH30 && <Tazkiyah30Box />}
          <ThisWeekBox onGo={onGo} />
        </div>
      </div>

      {/* Für Deutschland gemacht */}
      <GermanyTopics />

      {/* Aus dem Blog (nur mit Beiträgen) */}
      <div className="pt-16">
        <BlogStrip />
      </div>

      <div className="page pb-8 pt-4">
        <TrustStrip />
        <NewsletterBox idPrefix="abo-start" className="mt-16 scroll-mt-24" />
        <LegalNoticeFull className="mt-12" />
      </div>
    </div>
  );
}
