// src/lib/route.test.js — Seitenadressen ohne Raute, Weiterleitung alter Adressen, Kontakt mit Vorbelegung

import { test } from "node:test";
import assert from "node:assert/strict";
import { internalTarget, legacyHashToPath, parseRoute, redirectFor, routes } from "./route.js";
import { contactPrefill } from "./contact.js";
import { LESSONS } from "../data/lernpfad.js";

test("Jede Adresse aus routes beginnt mit / und enthält keine Raute", () => {
  const all = [
    routes.home(), routes.tazkiyah30(), routes.aktien(), routes.aktien("x"), routes.stock("AAPL"), routes.criterion("B1"),
    routes.methodik(), routes.methodik2(), routes.lernen(), routes.lernen({ stufe: 2 }), routes.lesson("3-6"),
    routes.wochenbericht(), routes.wochenbericht("2026-kw49"), routes.blog(), routes.blogPost("a"), routes.redaktion(),
    routes.redaktionVorschau(), routes.page("calendar"), routes.kontakt(), routes.kontakt({ topic: "fehler" }),
  ];
  for (const a of all) {
    assert.ok(a.startsWith("/"), a);
    assert.ok(!a.includes("#"), a);
  }
});

test("Tazkiyah 30 und Aktiensuche; alte Screener-Adresse führt auf die Tazkiyah 30", () => {
  assert.deepEqual(parseRoute("/tazkiyah-30"), { name: "tazkiyah30" });
  assert.deepEqual(parseRoute("/screener"), { name: "tazkiyah30" });
  assert.equal(redirectFor("/screener"), "/tazkiyah-30");
  assert.deepEqual(parseRoute(routes.aktien()), { name: "aktien" });
  assert.equal(routes.screener(), routes.tazkiyah30());
});

test("Wochenbericht und Blog direkt unter /, alte /berichte/…-Adressen leiten weiter", () => {
  assert.equal(routes.wochenbericht("2026-kw49"), "/wochenbericht/2026-kw49");
  assert.deepEqual(parseRoute("/wochenbericht"), { name: "wochenbericht", slug: null });
  assert.deepEqual(parseRoute("/wochenbericht/2026-KW49"), { name: "wochenbericht", slug: "2026-kw49" });
  assert.deepEqual(parseRoute("/wochenbericht/quatsch"), { name: "wochenbericht", slug: null });
  assert.deepEqual(parseRoute("/blog"), { name: "blog" });
  assert.deepEqual(parseRoute(routes.blogPost("gibt-es-eine-ki-blase")), { name: "blogpost", slug: "gibt-es-eine-ki-blase" });
  assert.equal(redirectFor("/berichte"), "/wochenbericht");
  assert.equal(redirectFor("/berichte/wochenbericht"), "/wochenbericht");
  assert.equal(redirectFor("/berichte/wochenbericht/2026-kw42"), "/wochenbericht/2026-kw42");
  assert.equal(redirectFor("/berichte/blog/ki"), "/blog/ki");
  assert.deepEqual(parseRoute("/berichte/wochenbericht/2026-kw42"), { name: "wochenbericht", slug: "2026-kw42" });
  assert.equal(redirectFor("/wochenbericht/2026-kw42"), null);
});

test("Alte #/-Adressen werden zu Pfaden; Sprungmarken und Anmeldedaten bleiben unberührt", () => {
  assert.equal(legacyHashToPath("#/berichte/wochenbericht/2026-kw49"), "/wochenbericht/2026-kw49");
  assert.equal(legacyHashToPath("#/kontakt?thema=fehler&aktie=AAPL"), "/kontakt?thema=fehler&aktie=AAPL");
  assert.equal(legacyHashToPath("#/newsletter/abmelden?t=xyz"), "/newsletter/abmelden?t=xyz");
  assert.equal(legacyHashToPath("#/"), "/");
  assert.equal(legacyHashToPath("#/lernen/3-6"), "/lernen/zakat-auf-aktien-berechnen");
  assert.equal(legacyHashToPath("#quelle-3"), null);
  assert.equal(legacyHashToPath("#access_token=abc&type=recovery"), null);
  assert.equal(legacyHashToPath(""), null);
});

test("Redaktion (intern): Liste, Neuer Entwurf, Ausgabe, Vorschau", () => {
  assert.deepEqual(parseRoute(routes.redaktion()), { name: "redaktion", id: null });
  assert.deepEqual(parseRoute(routes.redaktion("neu")), { name: "redaktion", id: "neu" });
  assert.deepEqual(parseRoute(routes.redaktion("3f2a")), { name: "redaktion", id: "3f2a" });
  assert.deepEqual(parseRoute(routes.redaktionVorschau()), { name: "redaktionVorschau" });
});

test("Detailseite, Erklärseite, Methodik", () => {
  assert.deepEqual(parseRoute("/aktie/brk-b"), { name: "stock", ticker: "BRK-B" });
  assert.deepEqual(parseRoute(routes.criterion("B1")), { name: "criterion", id: "B1" });
  assert.deepEqual(parseRoute(routes.methodik()), { name: "methodik" });
  assert.deepEqual(parseRoute(routes.methodik2()), { name: "methodik2" });
  assert.deepEqual(parseRoute("/ueber"), { name: "ueber" });
});

test("Startseite und unbekannte Adressen", () => {
  assert.deepEqual(parseRoute("/"), { name: "home" });
  assert.deepEqual(parseRoute(""), { name: "home" });
  assert.deepEqual(parseRoute("/gibt-es-nicht"), { name: "notFound" });
  assert.deepEqual(parseRoute("/aktie"), { name: "notFound" });
});

test("Kontakt mit Vorbelegung über die Adresse", () => {
  assert.deepEqual(parseRoute("/kontakt"), { name: "kontakt", topic: null, ticker: null });
  assert.deepEqual(parseRoute(routes.kontakt({ topic: "pruefung", ticker: "aapl" })), { name: "kontakt", topic: "pruefung", ticker: "AAPL" });
  assert.equal(routes.kontakt(), "/kontakt");
  assert.equal(routes.kontakt({ topic: "fehler" }), "/kontakt?thema=fehler");
});

test("Vorbelegung des Formulars nutzt nur vorhandene Themen", () => {
  assert.deepEqual(contactPrefill("pruefung", "AAPL"), { topic: "pruefung", message: "Prüfung gewünscht: AAPL\n\n" });
  assert.equal(contactPrefill("fehler", null).topic, "fehler");
  assert.equal(contactPrefill("unbekannt", "X").topic, "allgemein");
});

test("Aktiensuche mit Suchbegriff", () => {
  assert.equal(routes.aktien("Novo Nordisk"), "/aktien?suche=Novo+Nordisk");
  assert.deepEqual(parseRoute(routes.aktien("Novo Nordisk")), { name: "aktien", query: "Novo Nordisk" });
  assert.deepEqual(parseRoute("/aktien?suche="), { name: "aktien" });
});

test("Akademie: Übersicht, Stufe, Glossar", () => {
  assert.equal(routes.lernen(), "/lernen");
  assert.deepEqual(parseRoute("/lernen"), { name: "lernen" });
  assert.deepEqual(parseRoute(routes.lernen({ stufe: 2 })), { name: "lernen", stufe: 2 });
  assert.deepEqual(parseRoute("/lernen?stufe=9"), { name: "lernen" });
  assert.deepEqual(parseRoute(routes.lernen({ glossar: "Anleihe (Bond)" })), { name: "lernen", glossar: "Anleihe (Bond)" });
});

test("Lektionen: sprechende Adresse, Nummer leitet weiter", () => {
  assert.equal(routes.lesson("3-6"), "/lernen/zakat-auf-aktien-berechnen");
  assert.equal(routes.lesson("zakat-auf-aktien-berechnen"), "/lernen/zakat-auf-aktien-berechnen");
  assert.deepEqual(parseRoute("/lernen/zakat-auf-aktien-berechnen"), { name: "lesson", slug: "3-6" });
  assert.deepEqual(parseRoute("/lernen/3-6"), { name: "lesson", slug: "3-6" });
  assert.equal(redirectFor("/lernen/3-6"), "/lernen/zakat-auf-aktien-berechnen");
  assert.equal(redirectFor("/lernen/zakat-auf-aktien-berechnen"), null);
  assert.deepEqual(parseRoute("/lernen/gibt-es-nicht"), { name: "lesson", slug: "gibt-es-nicht" });
});

test("Jede Lektion hat einen eindeutigen Adressnamen aus Kleinbuchstaben, Ziffern und Bindestrich", () => {
  const seen = new Set();
  for (const l of LESSONS) {
    assert.match(l.pfad || "", /^[a-z0-9]+(-[a-z0-9]+)*$/, l.nr);
    assert.ok(!seen.has(l.pfad), l.pfad);
    seen.add(l.pfad);
  }
});

test("Newsletter: Bestätigen und Abmelden mit Token", () => {
  assert.deepEqual(parseRoute("/newsletter/bestaetigen?t=abc_DEF-123"), { name: "newsletter", mode: "bestaetigen", token: "abc_DEF-123" });
  assert.deepEqual(parseRoute("/newsletter/abmelden?t=xyz"), { name: "newsletter", mode: "abmelden", token: "xyz" });
  assert.deepEqual(parseRoute("/newsletter/abmelden"), { name: "newsletter", mode: "abmelden", token: null });
  assert.deepEqual(parseRoute("/newsletter"), { name: "notFound" });
});

test("Seiten ohne Parameter haben eine feste Adresse", () => {
  assert.deepEqual(parseRoute("/kalender"), { name: "page", page: "calendar" });
  assert.deepEqual(parseRoute("/watchlist"), { name: "page", page: "watchlist" });
  assert.deepEqual(parseRoute("/konto/profil"), { name: "page", page: "profile" });
  assert.deepEqual(parseRoute("/konto"), { name: "notFound" });
  assert.equal(routes.page("calendar"), "/kalender");
  assert.equal(routes.page("home"), null);
});

test("Linkabfang: nur interne Seitenlinks, keine neuen Tabs, /api oder Dateien", () => {
  const origin = "https://tazkiyah.de";
  globalThis.window = { location: { href: origin + "/", origin } };
  const a = (href, attrs = {}) => ({
    href: new URL(href, origin + "/").href,
    target: attrs.target || "",
    getAttribute: (k) => (k === "href" ? href : null),
    hasAttribute: (k) => k === "download" && !!attrs.download,
  });
  const ev = (o = {}) => ({ defaultPrevented: false, button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, ...o });
  assert.equal(internalTarget(a("/wochenbericht/2026-kw49"), ev()), "/wochenbericht/2026-kw49");
  assert.equal(internalTarget(a("/wochenbericht/2026-kw49#quelle-2"), ev()), "/wochenbericht/2026-kw49#quelle-2");
  assert.equal(internalTarget(a("#/lernen"), ev()), "/lernen");
  assert.equal(internalTarget(a("#quelle-3"), ev()), null);
  assert.equal(internalTarget(a("https://example.com/x"), ev()), null);
  assert.equal(internalTarget(a("//example.com/x"), ev()), null);
  assert.equal(internalTarget(a("/api/newsletter"), ev()), null);
  assert.equal(internalTarget(a("/favicon.svg"), ev()), null);
  assert.equal(internalTarget(a("/lernen", { target: "_blank" }), ev()), null);
  assert.equal(internalTarget(a("/lernen"), ev({ metaKey: true })), null);
  assert.equal(internalTarget(a("/lernen"), ev({ defaultPrevented: true })), null);
  delete globalThis.window;
});
