import { test } from "node:test";
import assert from "node:assert/strict";
import { buildConfirmation, buildContactNotification, contactReference, contactPrefill, storedTopic, validateContact } from "./contact.js";

const ok = { email: "  Max@Example.DE ", name: " Max ", topic: "feedback", message: "  Eine Nachricht mit Inhalt.  " };

test("gültige Eingaben werden bereinigt", () => {
  const r = validateContact(ok);
  assert.equal(r.ok, true);
  assert.deepEqual(r.value, { email: "max@example.de", name: "Max", topic: "feedback", message: "Eine Nachricht mit Inhalt." });
});

test("Name ist freiwillig", () => {
  assert.equal(validateContact({ ...ok, name: "" }).ok, true);
  assert.equal(validateContact({ ...ok, name: undefined }).ok, true);
});

test("E-Mail: Pflicht und grobes Format", () => {
  assert.match(validateContact({ ...ok, email: " " }).error, /E-Mail-Adresse an/);
  for (const email of ["max", "max@", "max@example", "max @example.de", "a@b@c.de"]) {
    assert.equal(validateContact({ ...ok, email }).ok, false, email);
  }
});

test("Zeilenumbrüche in E-Mail und Name verboten, in der Nachricht erlaubt", () => {
  assert.match(validateContact({ ...ok, email: "max@example.de\nBcc: x@y.de" }).error, /Zeilenumbrüche/);
  assert.match(validateContact({ ...ok, name: "Max\r\nBcc" }).error, /Zeilenumbrüche/);
  assert.equal(validateContact({ ...ok, message: "Zeile eins\nZeile zwei" }).ok, true);
});

test("Name höchstens 80 Zeichen", () => {
  assert.equal(validateContact({ ...ok, name: "a".repeat(80) }).ok, true);
  assert.match(validateContact({ ...ok, name: "a".repeat(81) }).error, /80/);
});

test("Thema nur aus der Liste", () => {
  for (const topic of ["allgemein", "pruefung", "fehler", "feedback", "sonstiges"]) assert.equal(validateContact({ ...ok, topic }).ok, true);
  assert.match(validateContact({ ...ok, topic: "werbung" }).error, /Thema/);
  assert.equal(validateContact({ ...ok, topic: undefined }).ok, false);
});

test("Nachricht 10 bis 2000 Zeichen (nach dem Trimmen)", () => {
  assert.equal(validateContact({ ...ok, message: "a".repeat(10) }).ok, true);
  assert.match(validateContact({ ...ok, message: "   " + "a".repeat(9) + "   " }).error, /mindestens 10/);
  assert.equal(validateContact({ ...ok, message: "a".repeat(2000) }).ok, true);
  assert.match(validateContact({ ...ok, message: "a".repeat(2001) }).error, /höchstens 2000/);
});

test("falsche Typen und leere Eingabe", () => {
  assert.equal(validateContact(null).ok, false);
  assert.equal(validateContact({ ...ok, email: 42 }).ok, false);
  assert.equal(validateContact({ ...ok, message: ["x".repeat(20)] }).ok, false);
});

test("Benachrichtigung: Betreff mit Thema und Name, sonst E-Mail; Text mit allen Angaben", () => {
  const base = { email: "max@example.de", topic: "fehler", message: "Der Link geht nicht.", created_at: "2026-10-06T08:05:00Z" };
  const withName = buildContactNotification({ ...base, name: "Max" });
  assert.equal(withName.subject, "Kontakt (Fehler auf der Seite): Max");
  assert.match(withName.text, /^Thema: Fehler auf der Seite\nName: Max\nE-Mail: max@example\.de\nDatum: 06\.10\.2026, 10:05 Uhr\n\nNachricht:\nDer Link geht nicht\.\n/);
  const noName = buildContactNotification({ ...base, name: "" });
  assert.equal(noName.subject, "Kontakt (Fehler auf der Seite): max@example.de");
  assert.match(noName.text, /Name: \(nicht angegeben\)/);
});

test("Vorgangsnummer: stabil, Format TZ-XXXXXX", () => {
  assert.match(contactReference(42), /^TZ-[0-9A-Z]{6}$/);
  assert.equal(contactReference("abc"), contactReference("abc"));
  assert.notEqual(contactReference(1), contactReference(2));
});

test("Eingangsbestätigung: Text und HTML ohne Name oder Nachricht, mit Thema, Datum, Nummer", () => {
  const m = buildConfirmation({ topic: "pruefung", created_at: "2026-12-04T12:05:00Z", reference: "TZ-ABC123", siteUrl: "https://tazkiyah.de/" });
  assert.equal(m.subject, "Deine Nachricht an Tazkiyah ist angekommen");
  assert.match(m.text, /^Hallo,\n\nvielen Dank für deine Nachricht\./);
  assert.match(m.text, /Thema: Prüfung wünschen\nEingegangen am: 04\.12\.2026, 13:05 Uhr\nVorgangsnummer: TZ-ABC123/);
  assert.match(m.text, /https:\/\/tazkiyah\.de\/lernen/);
  assert.match(m.text, /Du kannst direkt auf sie antworten\.\n$/);
  assert.match(m.html, /<img src="https:\/\/tazkiyah\.de\/mail\/logo\.png"[^>]*alt="Tazkiyah"/);
  assert.match(m.html, /TZ-ABC123/);
  assert.doesNotMatch(m.text + m.html, /\$\{|Name:|Nachricht:|undefined/);
});

test("Eingangsbestätigung maskiert HTML", () => {
  const m = buildConfirmation({ topic: "x", created_at: "2026-12-04T12:05:00Z", reference: "<b>", siteUrl: "https://a.de\"><script>" });
  assert.doesNotMatch(m.html, /<b>|<script>/);
});

test("Benachrichtigung nennt die Vorgangsnummer", () => {
  const mail = buildContactNotification({ email: "a@b.de", topic: "fehler", message: "Text der Nachricht", created_at: "2026-12-04T12:05:00Z", reference: "TZ-ABC123" });
  assert.match(mail.text, /Vorgangsnummer: TZ-ABC123\n/);
});

test("Prüfung wünschen: eigenes Thema im Formular, gespeichert als sonstiges", () => {
  assert.deepEqual(contactPrefill("pruefung", "AAPL"), { topic: "pruefung", message: "Prüfung gewünscht: AAPL\n\n" });
  assert.equal(storedTopic("pruefung"), "sonstiges");
  assert.equal(storedTopic("fehler"), "fehler");
  const mail = buildContactNotification({ email: "a@b.de", name: "", topic: "pruefung", message: "Prüfung gewünscht: AAPL", created_at: "2026-12-03T10:00:00Z" });
  assert.equal(mail.subject, "Kontakt (Prüfung wünschen): a@b.de");
});

test("Benachrichtigung an mehrere Empfänger (durch Komma getrennt)", async () => {
  const { recipients } = await import("./resend.js");
  assert.deepEqual(recipients("kontakt@tazkiyah.de, tazkiyahinvest@gmail.com"), ["kontakt@tazkiyah.de", "tazkiyahinvest@gmail.com"]);
  assert.deepEqual(recipients("a@b.de"), ["a@b.de"]);
  assert.deepEqual(recipients(["a@b.de"]), ["a@b.de"]);
  assert.deepEqual(recipients(""), []);
});
