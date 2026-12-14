import { test } from "node:test";
import assert from "node:assert/strict";
import { parseDecimal, purificationAmount, formatEuro } from "./purification.js";

test("Zahlen mit Komma, Punkt und Tausenderpunkt", () => {
  assert.equal(parseDecimal("0,125"), 0.125);
  assert.equal(parseDecimal("0.125"), 0.125);
  assert.equal(parseDecimal("1.000,50"), 1000.5);
  assert.equal(parseDecimal(" 400 € "), 400);
  assert.equal(parseDecimal("1,6 %"), 1.6);
});

test("ungültige oder negative Eingaben zählen als 0", () => {
  assert.equal(parseDecimal(""), 0);
  assert.equal(parseDecimal("abc"), 0);
  assert.equal(parseDecimal("-5"), 0);
  assert.equal(parseDecimal(undefined), 0);
});

test("AAOIFI je Aktie: 40 Aktien × 0,125 € = 5,00 €", () => {
  assert.equal(purificationAmount("aaoifi", { aktien: "40", jeAktie: "0,125" }), 5);
});

test("Dividenden-Methode: 400 € × 1,6 % = 6,40 €", () => {
  assert.equal(purificationAmount("dividende", { dividende: "400", quote: "1,6" }), 6.4);
});

test("auf Cent gerundet", () => {
  assert.equal(purificationAmount("aaoifi", { aktien: "3", jeAktie: "0,0333" }), 0.1);
});

test("Euro-Format", () => {
  assert.equal(formatEuro(5), "5,00 €");
  assert.equal(formatEuro(1234.5), "1.234,50 €");
});
