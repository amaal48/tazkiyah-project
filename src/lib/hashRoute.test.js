// src/lib/hashRoute.test.js — Hash-Adressen (Die Tazkiyah 30, Aktiensuche, Kontakt mit Vorbelegung)

import { test } from "node:test";
import assert from "node:assert/strict";
import { parseHash, routes } from "./hashRoute.js";
import { contactPrefill } from "./contact.js";

test("Tazkiyah 30 und Aktiensuche; alte Screener-Adresse führt auf die Tazkiyah 30", () => {
  assert.deepEqual(parseHash("#/tazkiyah-30"), { name: "tazkiyah30" });
  assert.deepEqual(parseHash("#/screener"), { name: "tazkiyah30" });
  assert.deepEqual(parseHash("#/aktien"), { name: "aktien" });
  assert.equal(routes.screener(), routes.tazkiyah30());
  assert.deepEqual(parseHash(routes.aktien()), { name: "aktien" });
});

test("Lernpfad und vereinfachte Methodik haben eigene Adressen", () => {
  assert.deepEqual(parseHash(routes.lernen()), { name: "lernen" });
  assert.deepEqual(parseHash(routes.methodik2()), { name: "methodik2" });
  assert.deepEqual(parseHash(routes.methodik()), { name: "methodik" });
});

test("Berichte: Wochenbericht (auch einzelne Ausgabe), Blog und Beitrag", () => {
  assert.deepEqual(parseHash("#/berichte"), { name: "wochenbericht", slug: null });
  assert.deepEqual(parseHash(routes.wochenbericht()), { name: "wochenbericht", slug: null });
  assert.deepEqual(parseHash(routes.wochenbericht("2026-kw42")), { name: "wochenbericht", slug: "2026-kw42" });
  assert.deepEqual(parseHash("#/berichte/wochenbericht/2026-KW42"), { name: "wochenbericht", slug: "2026-kw42" });
  assert.deepEqual(parseHash("#/berichte/wochenbericht/quatsch"), { name: "wochenbericht", slug: null });
  assert.deepEqual(parseHash(routes.blog()), { name: "blog" });
  assert.deepEqual(parseHash(routes.blogPost("gibt-es-eine-ki-blase")), { name: "blogpost", slug: "gibt-es-eine-ki-blase" });
});

test("Redaktion (intern): Liste, Neuer Entwurf, Ausgabe, Vorschau", () => {
  assert.deepEqual(parseHash(routes.redaktion()), { name: "redaktion", id: null });
  assert.deepEqual(parseHash(routes.redaktion("neu")), { name: "redaktion", id: "neu" });
  assert.deepEqual(parseHash(routes.redaktion("3f2a")), { name: "redaktion", id: "3f2a" });
  assert.deepEqual(parseHash(routes.redaktionVorschau()), { name: "redaktionVorschau" });
});

test("Detailseite und Sprungmarken wie bisher", () => {
  assert.deepEqual(parseHash("#/aktie/brk-b"), { name: "stock", ticker: "BRK-B" });
  assert.equal(parseHash("#rechtlicher-hinweis"), null);
  assert.deepEqual(parseHash(""), { name: "home" });
});

test("Unbekannte Adressen führen auf „nicht gefunden“, #/ bleibt die Startseite", () => {
  assert.deepEqual(parseHash("#/"), { name: "home" });
  assert.deepEqual(parseHash("#/gibt-es-nicht"), { name: "notFound" });
  assert.deepEqual(parseHash("#/aktie"), { name: "notFound" });
});

test("Kontakt mit Vorbelegung über die Adresse", () => {
  assert.deepEqual(parseHash("#/kontakt"), { name: "kontakt", topic: null, ticker: null });
  assert.deepEqual(parseHash(routes.kontakt({ topic: "pruefung", ticker: "aapl" })), { name: "kontakt", topic: "pruefung", ticker: "AAPL" });
  assert.equal(routes.kontakt(), "#/kontakt");
  assert.equal(routes.kontakt({ topic: "fehler" }), "#/kontakt?thema=fehler");
});

test("Vorbelegung des Formulars nutzt nur vorhandene Themen", () => {
  assert.deepEqual(contactPrefill("pruefung", "AAPL"), { topic: "pruefung", message: "Prüfung gewünscht: AAPL\n\n" });
  assert.equal(contactPrefill("fehler", null).topic, "fehler");
  assert.equal(contactPrefill("unbekannt", "X").topic, "allgemein");
});

test("Aktiensuche mit Suchbegriff (Suchfeld der Kopfleiste)", () => {
  assert.equal(routes.aktien("Novo Nordisk"), "#/aktien?suche=Novo%20Nordisk");
  assert.deepEqual(parseHash(routes.aktien("Novo Nordisk")), { name: "aktien", query: "Novo Nordisk" });
  assert.deepEqual(parseHash("#/aktien?suche="), { name: "aktien" });
});

test("Akademie: Übersicht, Stufe, Glossar und Lektion", () => {
  assert.deepEqual(parseHash("#/lernen"), { name: "lernen" });
  assert.equal(routes.lernen(), "#/lernen");
  assert.deepEqual(parseHash(routes.lernen({ stufe: 2 })), { name: "lernen", stufe: 2 });
  assert.deepEqual(parseHash("#/lernen?stufe=9"), { name: "lernen" });
  assert.deepEqual(parseHash(routes.lernen({ glossar: "Anleihe (Bond)" })), { name: "lernen", glossar: "Anleihe (Bond)" });
  assert.equal(routes.lesson("1-3"), "#/lernen/1-3");
  assert.deepEqual(parseHash("#/lernen/1-3"), { name: "lesson", slug: "1-3" });
  assert.deepEqual(parseHash("#/lernen/2-10"), { name: "lesson", slug: "2-10" });
});

test("Newsletter: Bestätigen und Abmelden mit Token", () => {
  assert.deepEqual(parseHash("#/newsletter/bestaetigen?t=abc_DEF-123"), { name: "newsletter", mode: "bestaetigen", token: "abc_DEF-123" });
  assert.deepEqual(parseHash("#/newsletter/abmelden?t=xyz"), { name: "newsletter", mode: "abmelden", token: "xyz" });
  assert.deepEqual(parseHash("#/newsletter/abmelden"), { name: "newsletter", mode: "abmelden", token: null });
  assert.deepEqual(parseHash("#/newsletter"), { name: "notFound" });
});

test("Seiten ohne Parameter haben eine feste Adresse", () => {
  assert.deepEqual(parseHash("#/kalender"), { name: "page", page: "calendar" });
  assert.deepEqual(parseHash("#/watchlist"), { name: "page", page: "watchlist" });
  assert.deepEqual(parseHash("#/konto/profil"), { name: "page", page: "profile" });
  assert.deepEqual(parseHash("#/konto"), { name: "notFound" });
  assert.equal(routes.page("calendar"), "#/kalender");
  assert.equal(routes.page("home"), null);
});
