import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanAnalyticsEvent } from "./analytics.js";

test("entfernt Suchparameter und Anker", () => {
  const out = cleanAnalyticsEvent({ type: "pageview", url: "https://tazkiyah.de/newsletter/bestaetigen?token=abc#x" });
  assert.equal(out.url, "https://tazkiyah.de/newsletter/bestaetigen");
  assert.equal(out.type, "pageview");
});

test("Passwort-Link: Token im Anker wird entfernt", () => {
  const out = cleanAnalyticsEvent({ type: "pageview", url: "https://tazkiyah.de/konto#access_token=geheim&type=recovery" });
  assert.equal(out.url, "https://tazkiyah.de/konto");
});

test("Redaktion wird nicht gezählt", () => {
  assert.equal(cleanAnalyticsEvent({ type: "pageview", url: "https://tazkiyah.de/redaktion" }), null);
  assert.equal(cleanAnalyticsEvent({ type: "pageview", url: "https://tazkiyah.de/redaktion/kw-50" }), null);
});

test("normale Seiten bleiben unverändert", () => {
  const out = cleanAnalyticsEvent({ type: "pageview", url: "https://tazkiyah.de/lernen/zakat-auf-aktien-berechnen" });
  assert.equal(out.url, "https://tazkiyah.de/lernen/zakat-auf-aktien-berechnen");
});

test("ungültige Eingaben werden durchgereicht", () => {
  assert.equal(cleanAnalyticsEvent(null), null);
  const odd = { type: "pageview", url: "kein-link" };
  assert.equal(cleanAnalyticsEvent(odd), odd);
});
