// src/screening/freshness.test.js — ausführen mit: node --test src/screening/freshness.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { auditDataFreshness } from "./freshness.js";

const NOW = new Date("2026-12-16T03:00:00Z");
const iso = (d) => new Date(NOW.getTime() - d * 86400000).toISOString();

function stock(id, over = {}) {
  return { id, ticker: `T${id}`, asset_type: "stock", active: true, last_error: null, data_fetched_at: iso(10), ...over };
}
function run(over = {}) {
  return { quarter_period_end: "2026-09-30", inputs: { fetchedAt: iso(10), annual: { periodEnd: "2025-12-31" } }, ...over };
}
const audit = (securities, runs) =>
  auditDataFreshness({ securities, currentRuns: new Map(runs.map((r, i) => [securities[i].id, r])) }, { now: NOW });

test("frische Aktie ohne Auffälligkeit", () => {
  const r = audit([stock(1)], [run()]);
  assert.equal(r.stocksChecked, 1);
  assert.equal(r.stocksOk, 1);
  assert.deepEqual(r.findings, []);
});

test("nie geprüft: kein Lauf mit Eingangsdaten", () => {
  const r = auditDataFreshness({ securities: [stock(1)], currentRuns: new Map() }, { now: NOW });
  assert.equal(r.findings[0].kind, "nie_geprueft");
  assert.equal(r.findings[0].severity, "hoch");
});

test("Quartal überfällig: Quartal 2026-03-31, erwartet 2026-06-30 + 45 Tage, jetzt weit danach", () => {
  const r = audit([stock(1)], [run({ quarter_period_end: "2026-03-31" })]);
  assert.ok(r.findings.some((f) => f.kind === "quartal_ueberfaellig" && f.overdueDays > 14));
});

test("innerhalb der Schonfrist keine Meldung", () => {
  // Quartal 2026-06-30 → erwartet 2026-09-30 + 45 = 2026-11-14; jetzt 16.12. = 32 Tage später, also über 14 → Meldung
  // Quartal 2026-09-30 → erwartet 2026-12-30 + 45 = 2027-02-13: noch nicht fällig
  const r = audit([stock(1)], [run({ quarter_period_end: "2026-09-30" })]);
  assert.ok(!r.findings.some((f) => f.kind === "quartal_ueberfaellig"));
});

test("Jahresdaten ohne Quartale: Fälligkeit nach 12 Monaten plus 75 Tage", () => {
  const due = audit([stock(1)], [run({ quarter_period_end: null, inputs: { fetchedAt: iso(10), annual: { periodEnd: "2025-06-30" } } })]);
  assert.ok(due.findings.some((f) => f.kind === "quartal_ueberfaellig"));
  const notDue = audit([stock(1)], [run({ quarter_period_end: null, inputs: { fetchedAt: iso(10), annual: { periodEnd: "2025-12-31" } } })]);
  assert.ok(!notDue.findings.some((f) => f.kind === "quartal_ueberfaellig"));
});

test("Abruf zu alt, Fehler und fehlender Kurs werden gemeldet", () => {
  const r = audit(
    [stock(1, { last_error: "FMP profile 402", data_fetched_at: iso(150) })],
    [run({ inputs: { fetchedAt: iso(150), pricesPending: true, annual: { periodEnd: "2025-12-31" } } })]
  );
  const kinds = r.findings.map((f) => f.kind).sort();
  assert.deepEqual(kinds, ["abruf_fehler", "abruf_zu_alt", "kurs_fehlt"]);
});

test("inaktive Titel und ETFs werden nicht geprüft", () => {
  const r = auditDataFreshness(
    { securities: [stock(1, { active: false }), { ...stock(2), asset_type: "etf" }], currentRuns: new Map() },
    { now: NOW }
  );
  assert.equal(r.stocksChecked, 0);
});

test("Sortierung: hoch vor mittel", () => {
  const securities = [stock(1, { last_error: "x" }), stock(2)];
  const r = auditDataFreshness({ securities, currentRuns: new Map([[1, run()]]) }, { now: NOW });
  assert.equal(r.findings[0].severity, "hoch");
});
