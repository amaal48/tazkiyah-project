// src/calendar/ics.js
//
// Kalender-Abo (15.12.2026, Entwurf „Kalender · Mitte“): erzeugt einen iCalendar-Feed (RFC 5545) für
// „Zum Kalender hinzufügen“. Die Abo-Adresse enthält nur die Kürzel der Watchlist und die Terminarten,
// gespeichert wird nichts (api/kalender.js). Ersetzt src/utils/icsExport.js aus dem Amanah-Prototyp.

import { upcomingEvents } from "./secCalendar.js";
import { marketEvents } from "./marketEvents.js";
import { islamicEvents } from "../lib/islamicDate.js";

export const FEED_KINDS = ["zahlen", "hv", "wirtschaft", "feiertag", "islam"];
export const FEED_MAX_TICKERS = 25;
const TICKER = /^[A-Z0-9][A-Z0-9.-]{0,9}$/;

const KIND_LABEL = { zahlen: "Quartalszahlen", hv: "Hauptversammlung", wirtschaft: "Notenbank", feiertag: "Börsenfeiertag", islam: "Islamischer Kalender" };

/** Liest ?t=AAPL,MSFT&arten=zahlen,hv aus der Abo-Adresse. Unbekanntes wird verworfen. */
export function parseFeedQuery(query = {}) {
  const list = (v) => String(Array.isArray(v) ? v.join(",") : v || "").split(",").map((s) => s.trim()).filter(Boolean);
  const tickers = [...new Set(list(query.t).map((s) => s.toUpperCase()).filter((s) => TICKER.test(s)))].slice(0, FEED_MAX_TICKERS);
  const wanted = list(query.arten).map((s) => s.toLowerCase());
  const kinds = wanted.length ? FEED_KINDS.filter((k) => wanted.includes(k)) : [...FEED_KINDS];
  return { tickers, kinds };
}

/** Abo-Adresse (https) für die aktuelle Auswahl. */
export function feedUrl(origin, { tickers = [], kinds = FEED_KINDS } = {}) {
  const params = new URLSearchParams();
  if (tickers.length) params.set("t", [...tickers].sort().join(","));
  if (kinds.length && kinds.length < FEED_KINDS.length) params.set("arten", FEED_KINDS.filter((k) => kinds.includes(k)).join(","));
  const q = params.toString().replace(/%2C/g, ",");
  return `${origin.replace(/\/$/, "")}/api/kalender${q ? `?${q}` : ""}`;
}

/** Links für Apple, Google, Outlook und zum Kopieren. */
export function subscribeLinks(httpsUrl) {
  const webcal = httpsUrl.replace(/^https?:\/\//, "webcal://");
  return {
    apple: webcal,
    google: `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`,
    outlook: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(httpsUrl)}&name=${encodeURIComponent("Tazkiyah · Termine")}`,
    copy: httpsUrl,
  };
}

/** Termine für den Feed: Unternehmen nur aus der Watchlist, dazu Notenbanken, Feiertage, islamische Tage. */
export function feedEvents({ rows = [], names = new Map(), from, to, tickers = [], kinds = FEED_KINDS }) {
  const watch = new Set(tickers);
  const company = upcomingEvents(rows.filter((r) => watch.has(r.ticker)), from, to).map((e) => ({
    ...e,
    key: `${e.kind}-${e.ticker}`,
    title: `${names.get(e.ticker) || e.ticker} (${e.ticker})`,
  }));
  const all = [...company, ...marketEvents(from, to), ...islamicEvents(from, to)].filter((e) => kinds.includes(e.kind));
  return all.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.key.localeCompare(b.key)));
}

const esc = (s) => String(s ?? "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Zeilen nach höchstens 75 Oktetten falten (UTF-8, keine Zeichen zerteilen). */
export function foldLine(line) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out = [];
  let cur = "";
  let bytes = 0;
  let limit = 75;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > limit) {
      out.push(cur);
      cur = "";
      bytes = 0;
      limit = 74; // Folgezeilen beginnen mit einem Leerzeichen
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join("\r\n ");
}

const ymd = (iso) => iso.replace(/-/g, "");
const nextDay = (iso) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function summary(e) {
  if (e.kind === "zahlen") return `Quartalszahlen · ${e.title}${e.status === "bestaetigt" ? "" : " (voraussichtlich)"}`;
  if (e.kind === "hv") return `Hauptversammlung · ${e.title}`;
  return e.time ? `${e.title}, ${e.time} Uhr` : e.title;
}

/** Vollständige .ics-Datei. Ganztägige Termine; Uhrzeiten (Notenbanken) stehen im Titel. */
export function buildIcs(events, { siteUrl = "https://tazkiyah.de", now = new Date() } = {}) {
  const site = siteUrl.replace(/\/$/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tazkiyah//Kalender//DE",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Tazkiyah · Termine",
    "X-WR-CALDESC:Quartalszahlen\\, Hauptversammlungen\\, Notenbanken und Börsenfeiertage von tazkiyah.de",
    "X-WR-TIMEZONE:Europe/Berlin",
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    "X-PUBLISHED-TTL:PT6H",
  ];
  for (const e of events) {
    const link = e.ticker ? `${site}/aktie/${encodeURIComponent(e.ticker)}` : e.url || `${site}/kalender`;
    const desc = [
      KIND_LABEL[e.kind],
      e.sub,
      e.kind === "zahlen" ? (e.status === "bestaetigt" ? "Termin vom Unternehmen bestätigt." : "Voraussichtlicher Termin, abgeleitet aus dem Vorjahr (SEC EDGAR).") : null,
      `Mehr: ${link}`,
      "Keine Anlageberatung.",
    ]
      .filter(Boolean)
      .join("\n");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.key}@tazkiyah.de`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART;VALUE=DATE:${ymd(e.date)}`,
      `DTEND;VALUE=DATE:${ymd(nextDay(e.date))}`,
      `SUMMARY:${esc(summary(e))}`,
      `DESCRIPTION:${esc(desc)}`,
      `URL:${esc(link)}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
