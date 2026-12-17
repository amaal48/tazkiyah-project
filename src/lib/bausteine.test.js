import test from "node:test";
import assert from "node:assert/strict";
import { kaufkraft, sparplanReihe, puffer, finanzfilter, reinigung, fmtEuro } from "./bausteine.js";

test("Kaufkraft 2005 bis 2025: 1.000 € sind rund 669 €", () => {
  assert.equal(Math.round(kaufkraft(1000, 2025)), 669);
  assert.equal(Math.round(kaufkraft(1000, 2005)), 1000);
});
test("Sparplan 100 €/Monat, 20 Jahre", () => {
  assert.equal(Math.round(sparplanReihe(8.6)[240]), 61404);
  assert.equal(Math.round(sparplanReihe(2.2)[240]), 30098);
  assert.equal(Math.round(sparplanReihe(15.4)[240]), 139428);
});
test("Puffer 2, 3, 6 Monate", () => {
  assert.deepEqual(puffer(1800), { 2: 3600, 3: 5400, 6: 10800 });
});
test("Finanzfilter Muster AG", () => {
  const r = finanzfilter(110);
  assert.equal(r.schulden.text, "22,0");
  assert.equal(r.schulden.ok, true);
  assert.equal(r.ertraege.text, "1,5");
  assert.equal(finanzfilter(200).schulden.ok, false);
});
test("Reinigung", () => {
  assert.deepEqual(reinigung(200), { dividende: "300,00", betrag: "4,50" });
  assert.equal(fmtEuro(61404), (61404).toLocaleString("de-DE"));
});
