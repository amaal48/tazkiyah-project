import { test } from "node:test";
import assert from "node:assert/strict";
import { buildIcs, feedEvents, feedUrl, foldLine, parseFeedQuery, subscribeLinks, FEED_KINDS } from "./ics.js";

test("Abfrage lesen: Kürzel groß, ungültige verworfen, Arten gefiltert", () => {
  const q = parseFeedQuery({ t: "aapl, msft,<script>,AAPL", arten: "zahlen,quatsch,hv" });
  assert.deepEqual(q.tickers, ["AAPL", "MSFT"]);
  assert.deepEqual(q.kinds, ["zahlen", "hv"]);
  assert.deepEqual(parseFeedQuery({}).kinds, FEED_KINDS);
});

test("höchstens 25 Kürzel", () => {
  const many = Array.from({ length: 40 }, (_, i) => `T${i}`).join(",");
  assert.equal(parseFeedQuery({ t: many }).tickers.length, 25);
});

test("Abo-Adresse und Links", () => {
  const url = feedUrl("https://tazkiyah.de/", { tickers: ["MSFT", "AAPL"], kinds: ["hv", "zahlen"] });
  assert.equal(url, "https://tazkiyah.de/api/kalender?t=AAPL,MSFT&arten=zahlen,hv");
  assert.equal(feedUrl("https://tazkiyah.de", { tickers: [], kinds: FEED_KINDS }), "https://tazkiyah.de/api/kalender");
  const l = subscribeLinks(url);
  assert.equal(l.apple, "webcal://tazkiyah.de/api/kalender?t=AAPL,MSFT&arten=zahlen,hv");
  assert.ok(l.google.startsWith("https://calendar.google.com/calendar/render?cid=webcal%3A%2F%2Ftazkiyah.de"));
  assert.ok(l.outlook.includes("addfromweb?url=https%3A%2F%2Ftazkiyah.de"));
  assert.equal(l.copy, url);
});

const rows = [
  { ticker: "AAPL", next_earnings_date: "2027-01-28", next_earnings_status: "voraussichtlich", hv_date: "2027-02-24", hv_status: "kommend" },
  { ticker: "XOM", next_earnings_date: "2027-01-29", next_earnings_status: "bestaetigt" },
];

test("Feed: nur Unternehmen der Watchlist, Arten gefiltert", () => {
  const ev = feedEvents({ rows, names: new Map([["AAPL", "Apple Inc."]]), from: "2027-01-01", to: "2027-03-31", tickers: ["AAPL"], kinds: ["zahlen", "hv"] });
  assert.deepEqual(ev.map((e) => `${e.kind} ${e.ticker} ${e.date}`), ["zahlen AAPL 2027-01-28", "hv AAPL 2027-02-24"]);
  assert.equal(ev[0].title, "Apple Inc. (AAPL)");
});

test("Feed: ohne Watchlist nur allgemeine Termine", () => {
  const ev = feedEvents({ rows, from: "2027-01-01", to: "2027-12-31", tickers: [], kinds: FEED_KINDS });
  assert.ok(ev.every((e) => !e.ticker));
});

test("ICS: Aufbau, stabile UID, voraussichtlich im Titel, CRLF", () => {
  const ev = feedEvents({ rows, names: new Map([["AAPL", "Apple Inc."]]), from: "2027-01-01", to: "2027-03-31", tickers: ["AAPL"], kinds: ["zahlen"] });
  const ics = buildIcs(ev, { now: new Date("2026-12-15T20:00:00Z") });
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.ok(ics.includes("UID:zahlen-AAPL@tazkiyah.de"));
  assert.ok(ics.includes("DTSTART;VALUE=DATE:20270128\r\nDTEND;VALUE=DATE:20270129"));
  assert.ok(ics.includes("SUMMARY:Quartalszahlen · Apple Inc. (AAPL) (voraussichtlich)"));
  assert.ok(ics.includes("URL:https://tazkiyah.de/aktie/AAPL"));
  assert.ok(!/[^\r]\n/.test(ics), "nur CRLF");
});

test("Falten nach 75 Oktetten, Umlaute nicht zerteilt", () => {
  const line = "DESCRIPTION:" + "ä".repeat(60);
  const folded = foldLine(line);
  for (const part of folded.split("\r\n")) assert.ok(new TextEncoder().encode(part).length <= 75);
  assert.equal(folded.split("\r\n").map((p, i) => (i ? p.slice(1) : p)).join(""), line);
});
