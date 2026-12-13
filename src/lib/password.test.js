// src/lib/password.test.js — Passwortregeln und Konto-Löschung (Hilfsfunktionen)

import { test } from "node:test";
import assert from "node:assert/strict";
import { checkPassword, passwordError } from "./password.js";
import { bearerToken, CONFIRM_WORD } from "../../api/delete-account.js";

test("Passwort: zu kurz, zu einfach, sicher, sehr sicher", () => {
  assert.equal(checkPassword("").level, "leer");
  assert.equal(checkPassword("Ab1!").level, "unsicher");
  assert.equal(checkPassword("abcdefghij").ok, false); // nur eine Zeichenart
  assert.equal(checkPassword("abcdefgh12").ok, false); // zwei Zeichenarten
  assert.equal(checkPassword("Abcdefgh12").ok, true); // drei reichen
  assert.equal(checkPassword("Abcdefgh12").level, "sicher");
  assert.equal(checkPassword("Mein-Garten-2026!").level, "sehr sicher");
  assert.equal(checkPassword("Passwort123!").ok, false); // leicht zu erraten
  assert.equal(passwordError("Abcdefgh12"), null);
  assert.match(passwordError("kurz"), /mindestens 10 Zeichen/);
  assert.match(passwordError("Passwort123!"), /leicht zu erratendes/);
  assert.equal(checkPassword("Äpfel-und-Öl1").rules.find((r) => r.key === "gross").ok, true);
});

test("Konto löschen: Token aus dem Kopf und Bestätigungswort", () => {
  assert.equal(bearerToken("Bearer abc.def"), "abc.def");
  assert.equal(bearerToken("bearer xyz"), "xyz");
  assert.equal(bearerToken(""), "");
  assert.equal(bearerToken("Basic abc"), "");
  assert.equal(CONFIRM_WORD, "LÖSCHEN");
});
