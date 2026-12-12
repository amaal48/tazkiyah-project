// src/calendar/marketEvents.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { berlinTime, marketEvents } from "./marketEvents.js";

test("Fed 14:00 New York in Berliner Zeit, auch in den Wochen mit verschobener Sommerzeit", () => {
  assert.equal(berlinTime("2027-01-27", "14:00", "America/New_York"), "20:00");
  assert.equal(berlinTime("2027-03-17", "14:00", "America/New_York"), "19:00");
  assert.equal(berlinTime("2027-06-09", "14:00", "America/New_York"), "20:00");
});

test("Markttermine im Dezember 2026", () => {
  const ev = marketEvents("2026-12-12", "2027-01-02");
  assert.deepEqual(ev.map((e) => e.date + " " + e.kind), [
    "2026-12-17 wirtschaft", "2026-12-24 feiertag", "2026-12-25 feiertag", "2026-12-31 feiertag", "2027-01-01 feiertag",
  ]);
  assert.equal(ev[1].sub, "Heiligabend · NYSE verkürzt bis 19:00 Uhr");
  assert.equal(ev[2].title, "Xetra und NYSE geschlossen");
});
