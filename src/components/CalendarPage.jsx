// src/components/CalendarPage.jsx
//
// Kalender (Entwurf „Variante B“, 12.12.2026): grünes Band mit Sternmuster und „Als Nächstes“ im Spitzbogen,
// Filter nach Art, „Nur meine Watchlist“, Ansichten Liste / Woche / Monat, islamisches Datum, Kalenderwochen.
// Termine: Quartalszahlen und Hauptversammlungen (SEC EDGAR, Tabelle company_calendar), Zinsentscheide Fed/EZB
// und Börsenfeiertage (src/calendar/marketEvents.js, von Hand gepflegt), besondere islamische Tage (Browser).
// Seit 15.12.2026 (Entwurf „Kalender · Mitte“): Kopf wie gehabt, darunter ruhiger (Farbe nur als Quadrat und heller Ton,
// nur der heutige Tag kräftig) und „Zum Kalender hinzufügen“ (Abo ohne Konto, AddToCalendar.jsx, api/kalender.js).
// Noch nicht: Erinnerungen.

import { useMemo, useState } from "react";
import { useScreeningList } from "../lib/screeningData.js";
import { EARNINGS_STATUS_TEXT, todayIso, upcomingEvents, useCalendarList } from "../lib/calendarData.js";
import { routes } from "../lib/route.js";
import { addDays } from "../calendar/secCalendar.js";
import { marketEvents } from "../calendar/marketEvents.js";
import { hijriDay, hijriLong, hijriShort, islamicEvents, isoWeek } from "../lib/islamicDate.js";
import AddToCalendar from "./AddToCalendar.jsx";

const LIST_DAYS = 45;

const KINDS = {
  zahlen: { label: "Quartalszahlen", chip: "Quartalszahlen", color: "var(--cal-zahlen)", tint: "var(--cal-zahlen-bg)", icon: "M2.5 13.5h11M4 11V7M7 11V4M10 11V8M13 11V5" },
  hv: { label: "Hauptversammlung", chip: "Hauptversammlungen", color: "var(--cal-hv)", tint: "var(--cal-hv-bg)", icon: "M2.5 13.5h11M3.5 6.5h9L8 3zM5 7v5M8 7v5M11 7v5" },
  wirtschaft: { label: "Notenbank", chip: "Notenbanken", color: "var(--cal-wirtschaft)", tint: "var(--cal-wirtschaft-bg)", icon: "M8 2.5v11M2.5 8h11M4 4l8 8M12 4l-8 8" },
  feiertag: { label: "Börsenfeiertag", chip: "Börsenfeiertage", color: "var(--cal-feiertag)", tint: "var(--cal-feiertag-bg)", icon: "M3 3l10 10M13 3L3 13" },
  islam: { label: "Islamischer Kalender", chip: "Islamische Tage", color: "var(--cal-islam)", tint: "var(--cal-islam-bg)", icon: "M10.5 2.5a5.5 5.5 0 1 0 3 9.8A4.5 4.5 0 1 1 10.5 2.5z" },
};
const KIND_ORDER = ["zahlen", "hv", "wirtschaft", "feiertag", "islam"];

// Auswahl bleibt für die Sitzung erhalten
const saved = { kinds: Object.fromEntries(KIND_ORDER.map((k) => [k, true])), onlyMine: false, view: "liste" };

const noon = (iso) => new Date(`${iso}T12:00:00Z`);
const fmt = (iso, opts) => noon(iso).toLocaleDateString("de-DE", { timeZone: "UTC", ...opts });
const weekdayShort = (iso) => fmt(iso, { weekday: "short" }).replace(".", "");
const dayLong = (iso) => fmt(iso, { weekday: "long", day: "numeric", month: "long" });
const mondayOf = (iso) => addDays(iso, -((noon(iso).getUTCDay() + 6) % 7));
const daysBetween = (a, b) => Math.round((noon(b) - noon(a)) / 86400000);

function inDays(n) {
  if (n === 0) return "heute";
  if (n === 1) return "morgen";
  return `in ${n} Tagen`;
}

function Mark({ kind, size = 8 }) {
  return <span aria-hidden="true" className="inline-block flex-none" style={{ width: size, height: size, background: KINDS[kind].color }} />;
}

function StarPattern({ id }) {
  return (
    <svg aria-hidden="true" width="100%" height="100%" className="pointer-events-none absolute inset-0" style={{ opacity: 0.14 }}>
      <defs>
        <pattern id={id} width="56" height="56" patternUnits="userSpaceOnUse">
          <path d="M28 6 L33 23 L50 28 L33 33 L28 50 L23 33 L6 28 L23 23 Z" fill="none" stroke="var(--gold-light)" strokeWidth="1" />
          <path d="M28 14 L38 18 L42 28 L38 38 L28 42 L18 38 L14 28 L18 18 Z" fill="none" stroke="var(--gold-light)" strokeWidth=".8" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

function ImportantBadge() {
  return (
    <span className="inline-flex items-center gap-1 border border-[var(--gold-line)] bg-[var(--cal-selected)] px-2 text-[12px] font-bold text-[var(--gold-soft)]">
      <svg width="11" height="11" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M32 4 L39 25 L60 32 L39 39 L32 60 L25 39 L4 32 L25 25 Z" fill="var(--gold)" />
      </svg>
      Bewegt den ganzen Markt
    </span>
  );
}

/** Eine Zeile in Liste und Monatsauswahl */
function EventRow({ e }) {
  const k = KINDS[e.kind];
  const title = e.ticker ? (
    <a href={routes.stock(e.ticker)} className="font-semibold text-[var(--text)] hover:text-[var(--primary)] hover:underline">
      {e.title}
    </a>
  ) : e.url ? (
    <a href={e.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--text)] hover:text-[var(--primary)] hover:underline">
      {e.title}
    </a>
  ) : (
    <span className="font-semibold text-[var(--text)]">{e.title}</span>
  );
  const status = e.kind === "zahlen" ? EARNINGS_STATUS_TEXT[e.status] || "voraussichtlich" : null;
  return (
    <li
      className="flex items-center gap-4 border-b border-[var(--cal-line-row)] py-3 pl-5 pr-4 last:border-b-0 max-[640px]:gap-3 max-[640px]:pl-3 max-[640px]:pr-3"
    >
      <div className="min-w-0 flex-1">
        <span className="inline-flex items-center gap-2 px-2 py-0.5 text-[12px] font-bold uppercase leading-5 tracking-[.08em] text-[var(--text)]" style={{ background: k.tint }}>
          <Mark kind={e.kind} size={9} />
          {k.label}
        </span>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[17px] leading-snug">
          {title}
          {e.ticker && <span className="font-[IBM_Plex_Mono] text-[13px] text-[var(--muted)]">{e.ticker}</span>}
          {e.important && <ImportantBadge />}
        </div>
        {e.sub && <div className="text-[14px] leading-snug text-[var(--muted)]">{e.sub}</div>}
      </div>
      {(e.time || status) && (
        <div className="flex flex-none flex-col items-end gap-1 text-right">
          {e.time && <span className="text-[16px] font-semibold text-[var(--heading)]">{e.time} Uhr</span>}
          {status && (
            <span
              className="border px-2 text-[13px] leading-6"
              style={status === "bestätigt" ? { borderColor: "var(--primary)", color: "var(--primary)", fontWeight: 600 } : { borderColor: "var(--border)", color: "var(--muted)" }}
            >
              {status}
            </span>
          )}
        </div>
      )}
    </li>
  );
}

function ViewTabs({ view, setView }) {
  return (
    <div role="tablist" aria-label="Ansicht" className="inline-flex border border-[var(--border)] bg-[var(--card)]">
      {[
        ["liste", "Liste"],
        ["woche", "Woche"],
        ["monat", "Monat"],
      ].map(([k, label]) => (
        <button
          key={k}
          type="button"
          role="tab"
          aria-selected={view === k}
          onClick={() => setView(k)}
          className={"min-h-[40px] px-4 text-[15px] font-semibold max-[640px]:px-3 " + (view === k ? "bg-[var(--green-deep)] text-[var(--paper)]" : "text-[var(--text-soft)] hover:text-[var(--heading)]")}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function PeriodNav({ label, onPrev, onNext, onToday }) {
  const btn = "inline-flex h-10 w-10 items-center justify-center border border-[var(--border)] text-[var(--heading)] hover:bg-[var(--bg-deep)]";
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <button type="button" onClick={onPrev} aria-label="Zurück" className={btn}>
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      </button>
      <button type="button" onClick={onNext} aria-label="Weiter" className={btn}>
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      </button>
      <h2 className="font-display ml-2 text-[26px] font-semibold text-[var(--heading)]">{label}</h2>
      <button type="button" onClick={onToday} className="ml-1 min-h-[36px] border border-[var(--border)] px-3 text-[14px] text-[var(--heading)] hover:bg-[var(--bg-deep)]">
        Heute
      </button>
    </div>
  );
}

export default function CalendarPage({ watchlist = [] }) {
  const cal = useCalendarList();
  const list = useScreeningList();
  const today = todayIso();

  const [kinds, setKinds] = useState(saved.kinds);
  const [onlyMine, setOnlyMine] = useState(saved.onlyMine);
  const [view, setViewState] = useState(saved.view);
  const [weekStart, setWeekStart] = useState(() => mondayOf(today));
  const [monthStart, setMonthStart] = useState(() => today.slice(0, 8) + "01");
  const [selected, setSelected] = useState(today);
  const toggleKind = (k) => {
    const next = { ...kinds, [k]: !kinds[k] };
    saved.kinds = next;
    setKinds(next);
  };
  const setView = (v) => {
    saved.view = v;
    setViewState(v);
  };
  const toggleMine = () => {
    saved.onlyMine = !onlyMine;
    setOnlyMine(!onlyMine);
  };

  // Zeitraum, der für die gewählte Ansicht gebraucht wird
  const range = useMemo(() => {
    if (view === "woche") return [weekStart, addDays(weekStart, 6)];
    if (view === "monat") {
      const first = mondayOf(monthStart);
      return [first, addDays(first, 41)];
    }
    return [today, addDays(today, LIST_DAYS)];
  }, [view, weekStart, monthStart, today]);

  const watch = useMemo(() => new Set(watchlist), [watchlist]);
  const events = useMemo(() => {
    const [from, to] = range;
    const company = upcomingEvents(cal.rows, from, to)
      .map((e) => {
        const sec = list.byTicker.get(e.ticker);
        if (!sec) return null;
        return {
          ...e,
          key: `${e.ticker}-${e.kind}`,
          title: sec.name,
          sub: null,
          time: null,
        };
      })
      .filter(Boolean)
      .filter((e) => !onlyMine || watch.has(e.ticker));
    const all = [...company, ...marketEvents(from, to), ...islamicEvents(from, to)].filter((e) => kinds[e.kind]);
    const rank = { islam: 0, feiertag: 1, wirtschaft: 2, zahlen: 3, hv: 4 };
    return all.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : rank[a.kind] - rank[b.kind] || a.title.localeCompare(b.title)));
  }, [range, cal.rows, list.byTicker, kinds, onlyMine, watch]);

  const byDate = useMemo(() => {
    const m = new Map();
    for (const e of events) {
      if (!m.has(e.date)) m.set(e.date, []);
      m.get(e.date).push(e);
    }
    return m;
  }, [events]);

  // „Als Nächstes“: der nächste Zinsentscheid, sonst der nächste Termin (ohne Feiertage), unabhängig von den Filtern
  const next = useMemo(() => {
    const pool = [...marketEvents(today, addDays(today, 60))].filter((e) => e.kind === "wirtschaft");
    if (pool.length) return pool[0];
    return events.find((e) => e.kind !== "feiertag" && e.date >= today) || null;
  }, [today, events]);

  const loading = cal.loading || list.loading;
  const todayEvents = byDate.get(today) || [];
  const dow = noon(today).getUTCDay();
  const todayNote = todayEvents.length ? null : dow === 0 || dow === 6 ? "Wochenende, Börsen geschlossen" : "Heute keine Termine";

  return (
    <div className="font-body text-left" style={{ fontVariantNumeric: "tabular-nums" }}>
      {/* Band */}
      <div className="relative overflow-hidden bg-[var(--green-deep)] text-[var(--paper)]">
        <StarPattern id="kalender-stern" />
        <div className="page relative flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pt-12 max-[640px]:pb-5 max-[640px]:pt-6">
          <div className="min-w-0 flex-[1_1_420px] pb-10 max-[640px]:pb-0">
            <p className="text-[13px] font-bold uppercase tracking-[.16em] text-[var(--gold-light)]">
              Kalender · {fmt(today, { month: "long", year: "numeric" })}
              <span className="max-[640px]:hidden"> · {hijriLong(today).replace(/^\d+\.\s*/, "")}</span>
            </p>
            <h1 className="font-display mt-2.5 text-[var(--paper)]" style={{ fontSize: "clamp(38px, 6vw, 60px)", lineHeight: 1.02, fontWeight: 500 }}>
              Was an der Börse <span className="italic text-[var(--gold-light)]">ansteht</span>
            </h1>
            <p className="mt-3 max-w-[54ch] text-[17px] leading-relaxed text-[var(--on-green-soft)] max-[640px]:text-[15px]">
              Quartalszahlen, Hauptversammlungen, Notenbanken und Börsenfeiertage, in deutscher Zeit und mit islamischem Datum.
            </p>
          </div>
          {next && (
            <div className="flex w-full items-center gap-3 border-t-2 border-[var(--gold-line)] bg-[var(--paper)] px-3.5 py-2.5 text-[var(--text)] min-[641px]:hidden">
              <span className="flex-none text-[11px] font-bold uppercase tracking-[.14em] text-[var(--gold-soft)]">Als Nächstes</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-[var(--heading)]">{next.title}</span>
                <span className="block truncate text-[13px] text-[var(--muted)]">
                  {fmt(next.date, { weekday: "short", day: "numeric", month: "short" })}
                  {next.time ? `, ${next.time} Uhr` : ""}
                </span>
              </span>
              <span className="flex-none border border-[var(--green-deep)] px-2 py-0.5 text-[13px] font-semibold text-[var(--green-deep)]">{inDays(daysBetween(today, next.date))}</span>
            </div>
          )}
          {next && (
            <div
              className="w-[340px] max-w-full border border-b-0 border-[var(--gold-line)] bg-[var(--paper)] px-7 pb-6 pt-16 text-center text-[var(--text)] max-[640px]:hidden"
              style={{ borderRadius: "170px 170px 0 0" }}
            >
              <p className="text-[12px] font-bold uppercase tracking-[.16em] text-[var(--gold-soft)]">Als Nächstes</p>
              <p className="font-display mt-2 text-[30px] font-semibold leading-[1.1] text-[var(--heading)]">{next.title}</p>
              <p className="mt-1.5 text-[15px] text-[var(--text-soft)]">
                {dayLong(next.date)}
                {next.time ? `, ${next.time} Uhr` : ""}
              </p>
              <p className="mt-3 inline-block border border-[var(--green-deep)] px-3.5 py-0.5 text-[14px] font-semibold text-[var(--green-deep)]">{inDays(daysBetween(today, next.date))}</p>
            </div>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="h-[3px] bg-[var(--gold-line)]" />

      <div className="page pb-20 pt-6">
        {/* Filter und Ansicht */}
        <div role="group" aria-label="Arten von Terminen" className="flex flex-wrap gap-2 max-[640px]:flex-nowrap max-[640px]:overflow-x-auto max-[640px]:pb-1">
          {KIND_ORDER.map((k) => {
            const on = kinds[k];
            const c = KINDS[k];
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => toggleKind(k)}
                className="inline-flex min-h-[40px] flex-none items-center gap-2 border px-3.5 text-[15px] font-semibold"
                style={{ borderColor: on ? c.color : "var(--border)", background: on ? c.tint : "var(--card)", color: on ? "var(--text)" : "var(--muted)" }}
              >
                <span aria-hidden="true" className="inline-block h-[10px] w-[10px] flex-none box-border" style={on ? { background: c.color } : { border: `1.5px solid ${c.color}` }} />
                {c.chip}
              </button>
            );
          })}
        </div>
        <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-[var(--border)] pb-3.5">
          <button type="button" role="switch" aria-checked={onlyMine} onClick={toggleMine} className="inline-flex min-h-[40px] items-center gap-2.5 font-semibold text-[var(--heading)]">
            <span aria-hidden="true" className="relative inline-block h-5 w-9 flex-none rounded-full transition-colors" style={{ background: onlyMine ? "var(--primary)" : "var(--border)" }}>
              <span className="absolute top-[3px] h-3.5 w-3.5 rounded-full bg-[var(--card)] transition-[left]" style={{ left: onlyMine ? 19 : 3 }} />
            </span>
            Nur meine Watchlist
          </button>
          <AddToCalendar tickers={watchlist} kinds={KIND_ORDER.filter((k) => kinds[k])} />
          <span className="flex-1" />
          <ViewTabs view={view} setView={setView} />
        </div>
        {onlyMine && watch.size === 0 && (
          <p className="mt-3 text-[15px] text-[var(--muted)]">
            Deine Watchlist ist leer. Merke dir Aktien über die <a href={routes.aktien()} className="text-[var(--primary)] underline underline-offset-2">Aktiensuche</a>.
          </p>
        )}

        <div className="mt-6">
          {loading && <p className="text-[var(--muted)]">Lade Termine …</p>}

          {/* Liste */}
          {!loading && view === "liste" && (
            <div className="flex flex-col gap-3.5">
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
                <span className="flex-none bg-[var(--gold)] px-3 py-1 text-[13px] font-bold uppercase tracking-[.12em] text-[var(--surface)]">Heute</span>
                <span className="font-bold text-[var(--heading)]">{dayLong(today)}</span>
                <span className="text-[var(--gold-soft)]">{hijriLong(today)}</span>
                <span aria-hidden="true" className="h-[2px] min-w-[40px] flex-1 bg-[var(--gold-line)]" />
                {todayNote && <span className="text-[14px] text-[var(--muted)]">{todayNote}</span>}
              </div>
              {byDate.size === 0 && <p className="border border-[var(--border)] bg-[var(--surface)] p-7 text-[var(--muted)]">Keine Termine für diese Auswahl in den nächsten {LIST_DAYS} Tagen.</p>}
              {[...byDate.entries()].map(([date, items], i, arr) => {
                const kw = isoWeek(date);
                const newWeek = i === 0 ? kw !== isoWeek(today) : kw !== isoWeek(arr[i - 1][0]);
                const mon = mondayOf(date);
                return (
                  <div key={date} className="kalender-tag">
                    {newWeek && (
                      <div className="mb-3 mt-2 flex items-center gap-3">
                        <span className="font-display text-[22px] font-semibold text-[var(--heading)]">Kalenderwoche {kw}</span>
                        <span className="text-[14px] text-[var(--muted)] max-[640px]:hidden">
                          {fmt(mon, { day: "numeric", month: "long" })} bis {fmt(addDays(mon, 6), { day: "numeric", month: "long" })}
                        </span>
                        <span aria-hidden="true" className="h-px flex-1 bg-[var(--gold-line)]" />
                      </div>
                    )}
                    <section aria-label={dayLong(date)} className="flex items-stretch border border-[var(--cal-line)] bg-[var(--card)]">
                      <div
                        className="flex w-[96px] flex-none flex-col items-center justify-start gap-0.5 px-2 py-3 text-center max-[640px]:w-[64px]"
                        style={{ background: date === today ? "var(--green-deep)" : "var(--cal-head)" }}
                      >
                        <span className="text-[12px] font-bold uppercase tracking-[.12em] max-[640px]:text-[10px]" style={{ color: date === today ? "var(--gold-light)" : "var(--gold-soft)" }}>{weekdayShort(date)}</span>
                        <span className="font-display text-[40px] font-semibold leading-none max-[640px]:text-[30px]" style={{ color: date === today ? "var(--paper)" : "var(--green-deep)" }}>{Number(date.slice(8))}</span>
                        <span className="text-[12px] max-[640px]:hidden" style={{ color: date === today ? "var(--on-green-soft)" : "var(--muted)" }}>{fmt(date, { month: "long" })}</span>
                        <span className="mt-1.5 border-t border-[var(--gold-line-50)] pt-1.5 text-[12px] leading-tight max-[640px]:text-[10px]" style={{ color: date === today ? "var(--gold-light)" : "var(--gold-soft)" }}>{hijriShort(date)}</span>
                      </div>
                      <ul className="min-w-0 flex-1">
                        {items.map((e) => (
                          <EventRow key={e.key} e={e} />
                        ))}
                      </ul>
                    </section>
                  </div>
                );
              })}
            </div>
          )}

          {/* Woche */}
          {!loading && view === "woche" && (
            <div>
              <PeriodNav
                label={`Kalenderwoche ${isoWeek(weekStart)} · ${fmt(weekStart, { day: "numeric", month: "short" })} bis ${fmt(addDays(weekStart, 6), { day: "numeric", month: "short", year: "numeric" })}`}
                onPrev={() => setWeekStart(addDays(weekStart, -7))}
                onNext={() => setWeekStart(addDays(weekStart, 7))}
                onToday={() => setWeekStart(mondayOf(today))}
              />
              <div className="overflow-x-auto">
                <div className="grid min-w-[840px] grid-cols-7 gap-1.5">
                  {Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)).map((d) => {
                    const weekend = i5(d);
                    return (
                      <div key={d} className="min-h-[220px] border border-[var(--cal-line)] bg-[var(--card)]">
                        <div
                          className="flex flex-col items-start gap-0.5 px-2.5 py-2"
                          style={{ background: d === today ? "var(--green-deep)" : weekend ? "var(--cal-head-weekend)" : "var(--cal-head)", color: d === today ? "var(--paper)" : weekend ? "var(--text-soft)" : "var(--green-deep)" }}
                        >
                          <span className="text-[12px] font-bold uppercase tracking-[.1em]">{weekdayShort(d)}</span>
                          <span className="font-display text-[30px] font-semibold leading-none">{Number(d.slice(8))}</span>
                          <span className="text-[11px] opacity-85">{hijriShort(d)}</span>
                        </div>
                        <div className="p-2">
                          {(byDate.get(d) || []).map((e) => (
                            <a
                              key={e.key}
                              href={e.ticker ? routes.stock(e.ticker) : e.url || undefined}
                              target={!e.ticker && e.url ? "_blank" : undefined}
                              rel={!e.ticker && e.url ? "noopener noreferrer" : undefined}
                              className="mb-1.5 block border border-[var(--bg-deep)] px-2 py-1.5 hover:bg-[var(--surface)]"
                            >
                              <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[.08em] text-[var(--text-soft)]">
                                <Mark kind={e.kind} size={8} />
                                {KINDS[e.kind].label}
                              </span>
                              <span className="block text-[14px] font-semibold leading-tight text-[var(--text)]">{e.title}</span>
                              {e.time && <span className="block text-[12px] text-[var(--muted)]">{e.time} Uhr</span>}
                            </a>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Monat */}
          {!loading && view === "monat" && (
            <div>
              <PeriodNav
                label={fmt(monthStart, { month: "long", year: "numeric" })}
                onPrev={() => setMonthStart(addDays(monthStart, -1).slice(0, 8) + "01")}
                onNext={() => setMonthStart(addDays(monthStart, 32).slice(0, 8) + "01")}
                onToday={() => {
                  setMonthStart(today.slice(0, 8) + "01");
                  setSelected(today);
                }}
              />
              <div className="grid grid-cols-7 gap-1">
                {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((w) => (
                  <div key={w} className="px-2 py-1.5 text-[12px] font-bold uppercase tracking-[.12em] text-[var(--gold-soft)]">
                    {w}
                  </div>
                ))}
                {Array.from({ length: 42 }, (_, i) => addDays(mondayOf(monthStart), i)).map((d) => {
                  const inMonth = d.slice(0, 7) === monthStart.slice(0, 7);
                  const evs = byDate.get(d) || [];
                  const sel = d === selected;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelected(d)}
                      aria-label={`${dayLong(d)}, ${evs.length} ${evs.length === 1 ? "Termin" : "Termine"}`}
                      aria-pressed={sel}
                      className="block min-h-[108px] border p-1.5 text-left text-[15px] max-[640px]:min-h-[62px]"
                      style={{
                        borderColor: sel ? "var(--gold)" : "var(--cal-line-month)",
                        boxShadow: sel ? "inset 0 0 0 1px var(--gold)" : "none",
                        background: !inMonth ? "transparent" : sel ? "var(--cal-selected)" : "var(--card)",
                        color: inMonth ? "var(--text)" : "var(--control-border)",
                      }}
                    >
                      <span className="flex items-baseline justify-between">
                        <span
                          className="inline-flex h-[26px] min-w-[26px] items-center justify-center font-bold"
                          style={d === today ? { background: "var(--green-deep)", color: "var(--gold-light)" } : { color: inMonth ? "var(--heading)" : undefined }}
                        >
                          {Number(d.slice(8))}
                        </span>
                        <span className="text-[11px] text-[var(--gold-soft)] max-[640px]:hidden">{hijriDay(d)}</span>
                      </span>
                      <span className="max-[640px]:hidden">
                        {evs.slice(0, 2).map((e) => (
                          <span
                            key={e.key}
                            className="mt-1 flex items-center gap-1.5 overflow-hidden whitespace-nowrap text-[12px] leading-tight text-[var(--text)]"
                          >
                            <Mark kind={e.kind} size={7} />
                            <span className="overflow-hidden text-ellipsis">{e.title}</span>
                          </span>
                        ))}
                        {evs.length > 2 && <span className="mt-0.5 block text-[12px] text-[var(--muted)]">+ {evs.length - 2} weitere</span>}
                      </span>
                      <span className="mt-1 flex flex-wrap gap-1 min-[641px]:hidden">
                        {evs.map((e) => (
                          <Mark key={e.key} kind={e.kind} size={7} />
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 border border-t-[3px] border-[var(--border)] border-t-[var(--green-deep)] bg-[var(--surface)] px-5 pb-2 pt-3.5">
                <h3 className="font-display text-[24px] font-semibold text-[var(--heading)]">
                  {dayLong(selected)} <span className="text-[17px] font-medium text-[var(--gold-soft)]">· {hijriLong(selected)}</span>
                </h3>
                {(byDate.get(selected) || []).length === 0 ? (
                  <p className="pb-3 text-[var(--muted)]">Keine Termine an diesem Tag.</p>
                ) : (
                  <ul className="mt-2">
                    {(byDate.get(selected) || []).map((e) => (
                      <EventRow key={e.key} e={e} />
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        <p className="mt-10 max-w-[75ch] border-t border-[var(--border)] pt-3 text-[14px] leading-relaxed text-[var(--muted)]">
          Quellen: SEC EDGAR (Quartalszahlen und Hauptversammlungen; „voraussichtlich“ ist aus dem Vorjahr abgeleitet, bis das Unternehmen den
          Termin bestätigt), Federal Reserve, EZB, Deutsche Börse und NYSE. Islamisches Datum nach dem Umm-al-Qura-Kalender, je nach
          Mondsichtung kann es um einen Tag abweichen. Die Inhalte dienen der Information und sind keine Anlageberatung.
        </p>
      </div>
    </div>
  );
}

/** Samstag oder Sonntag */
function i5(iso) {
  const d = noon(iso).getUTCDay();
  return d === 0 || d === 6;
}
