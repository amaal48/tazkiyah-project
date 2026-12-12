// src/calendar/marketEvents.js
//
// Feste Markttermine ohne Datenanbieter, von Hand gepflegt (einmal im Jahr nachtragen):
//   Zinsentscheide Fed und EZB, Börsenfeiertage Xetra/Börse Frankfurt und NYSE.
// Quellen (Stand 12.12.2026):
//   Fed:  federalreserve.gov/monetarypolicy/fomccalendars.htm, Pressemitteilung 12.11.2026 (2027 revidiert;
//         26./27.10.2027 ohne Zinsentscheid). Entscheid am 2. Sitzungstag, 14:00 Uhr New York.
//   EZB:  ecb.europa.eu/press/calendars/mgcgc — Tag 2 der geldpolitischen Sitzung, Entscheid 14:15 Uhr Frankfurt.
//   Xetra: live.deutsche-boerse.com/handeln/handelszeiten-und-kalender (handelsfreie Tage).
//   NYSE: nyse.com/trade/hours-calendars.

export const FED_DECISIONS = [
  "2026-12-09",
  "2027-01-27", "2027-03-17", "2027-04-28", "2027-06-09", "2027-07-28", "2027-09-15", "2027-11-17",
];

export const EZB_DECISIONS = [
  "2026-12-17",
  "2027-02-04", "2027-03-18", "2027-04-29", "2027-06-10", "2027-07-22", "2027-09-09", "2027-10-28",
];

// Werktage, an denen gehandelt würde (Wochenenden weggelassen)
export const HOLIDAYS = [
  { date: "2026-12-24", xetra: true, note: "Heiligabend", nyse: "verkürzt bis 19:00 Uhr" },
  { date: "2026-12-25", xetra: true, nyse: true, note: "1. Weihnachtstag" },
  { date: "2026-12-31", xetra: true, note: "Silvester" },
  { date: "2027-01-01", xetra: true, nyse: true, note: "Neujahr" },
  { date: "2027-01-18", nyse: true, note: "Martin Luther King Day" },
  { date: "2027-02-15", nyse: true, note: "Presidents' Day" },
  { date: "2027-03-26", xetra: true, nyse: true, note: "Karfreitag" },
  { date: "2027-03-29", xetra: true, note: "Ostermontag" },
  { date: "2027-05-31", nyse: true, note: "Memorial Day" },
  { date: "2027-06-18", nyse: true, note: "Juneteenth" },
  { date: "2027-07-05", nyse: true, note: "Independence Day" },
  { date: "2027-09-06", nyse: true, note: "Labor Day" },
  { date: "2027-11-25", nyse: true, note: "Thanksgiving" },
  { date: "2027-12-24", xetra: true, nyse: true, note: "Heiligabend" },
  { date: "2027-12-31", xetra: true, note: "Silvester" },
];

/** Uhrzeit in Berlin (HH:MM) für eine Ortszeit in einer anderen Zeitzone am Tag iso. */
export function berlinTime(iso, hhmm, timeZone) {
  const [h, m] = hhmm.split(":").map(Number);
  // Versatz der Zeitzone zu UTC an diesem Tag bestimmen
  const guess = Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10), h, m);
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(guess));
  const get = (t) => Number(parts.find((p) => p.type === t).value) % (t === "hour" ? 24 : 1e9);
  const asLocal = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  const utc = guess - (asLocal - guess);
  return new Date(utc).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
}

/** Markttermine im Zeitraum [from, to] (JJJJ-MM-TT), sortiert. */
export function marketEvents(from, to) {
  const inRange = (d) => d >= from && d <= to;
  const out = [];
  for (const d of FED_DECISIONS.filter(inRange)) {
    out.push({ date: d, kind: "wirtschaft", key: `fed-${d}`, title: "Fed-Zinsentscheid", sub: "US-Notenbank, danach Pressekonferenz", time: berlinTime(d, "14:00", "America/New_York"), important: true, url: "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm" });
  }
  for (const d of EZB_DECISIONS.filter(inRange)) {
    out.push({ date: d, kind: "wirtschaft", key: `ezb-${d}`, title: "EZB-Zinsentscheid", sub: "Europäische Zentralbank, danach Pressekonferenz", time: "14:15", important: true, url: "https://www.ecb.europa.eu/press/calendars/mgcgc/html/index.de.html" });
  }
  for (const h of HOLIDAYS.filter((x) => inRange(x.date))) {
    const title = h.xetra && h.nyse === true ? "Xetra und NYSE geschlossen" : h.xetra ? "Xetra geschlossen" : "NYSE geschlossen";
    const extra = h.xetra && typeof h.nyse === "string" ? ` · NYSE ${h.nyse}` : "";
    out.push({ date: h.date, kind: "feiertag", key: `frei-${h.date}`, title, sub: h.note + extra, time: null });
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}
