// api/kalender.js
//
// Kalender-Abo (15.12.2026): GET /api/kalender?t=AAPL,MSFT&arten=zahlen,hv,wirtschaft,feiertag,islam
// liefert einen iCalendar-Feed für Apple, Google, Outlook und andere Kalender-Apps („Zum Kalender hinzufügen“
// auf der Kalenderseite). Kein Konto, nichts wird gespeichert: Die Adresse enthält nur die Kürzel und Arten.
// Liest nur öffentliche Daten mit dem öffentlichen Schlüssel (company_calendar, securities).
//
// Umgebungsvariablen: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY — vorhanden; SITE_URL — optional (Links im Termin)

import { createClient } from "@supabase/supabase-js";
import { buildIcs, feedEvents, parseFeedQuery } from "../src/calendar/ics.js";

const DAYS_BACK = 7;
const DAYS_AHEAD = 400;

const isoAt = (offsetDays) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
};

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).send("Method Not Allowed");
  }
  const { tickers, kinds } = parseFeedQuery(req.query || {});
  const from = isoAt(-DAYS_BACK);
  const to = isoAt(DAYS_AHEAD);

  let rows = [];
  let names = new Map();
  if (tickers.length && (kinds.includes("zahlen") || kinds.includes("hv"))) {
    const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
    if (!url || !key) return res.status(500).send("Kalender gerade nicht verfügbar");
    const db = createClient(url, key, { auth: { persistSession: false } });
    const [cal, sec] = await Promise.all([
      db.from("company_calendar").select("ticker,next_earnings_date,next_earnings_status,next_earnings_url,hv_date,hv_status,hv_url").in("ticker", tickers),
      db.from("securities").select("ticker,name").in("ticker", tickers),
    ]);
    if (cal.error) return res.status(502).send("Kalender gerade nicht verfügbar");
    rows = cal.data || [];
    names = new Map((sec.data || []).map((s) => [s.ticker, s.name]));
  }

  const siteUrl = (process.env.SITE_URL || "").trim() || "https://tazkiyah.de";
  const ics = buildIcs(feedEvents({ rows, names, from, to, tickers, kinds }), { siteUrl });

  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  res.setHeader("Content-Disposition", 'inline; filename="tazkiyah-termine.ics"');
  // Kalender-Apps fragen selten nach; 6 Stunden im Vercel-Zwischenspeicher reichen
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=21600, stale-while-revalidate=86400");
  res.setHeader("X-Robots-Tag", "noindex");
  return res.status(200).send(req.method === "HEAD" ? "" : ics);
}
