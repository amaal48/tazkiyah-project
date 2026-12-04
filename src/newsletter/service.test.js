import { test } from "node:test";
import assert from "node:assert/strict";
import { confirm, sendIssue, subscribe, unsubscribe } from "./service.js";
import { buildConfirmMail, buildIssueMail, buildWelcomeMail, cleanToken, validateNewsletterEmail } from "../lib/newsletter.js";

const SITE = "https://tazkiyah.de";
const hash = (t) => "h:" + t;

function memRepo() {
  const rows = [];
  const deliveries = [];
  let n = 0;
  return {
    rows,
    deliveries,
    async findByEmail(email) { return rows.find((r) => r.email === email) || null; },
    async findByConfirmHash(h) { return rows.find((r) => r.confirm_token_hash === h) || null; },
    async upsertPending(row) {
      const i = rows.findIndex((r) => r.email === row.email);
      if (i >= 0) rows[i] = { ...rows[i], ...row, status: "pending" };
      else rows.push({ id: "s" + ++n, ...row, status: "pending" });
    },
    async activate(id, nowIso) {
      const r = rows.find((x) => x.id === id && x.status === "pending");
      if (!r) return null;
      Object.assign(r, { status: "active", confirmed_at: nowIso });
      return r;
    },
    async deleteByUnsubscribeToken(t) {
      const i = rows.findIndex((r) => r.unsubscribe_token === t);
      return i >= 0 ? rows.splice(i, 1)[0] : null;
    },
    async activeWithoutDelivery(reportId) {
      return rows.filter((r) => r.status === "active" && !deliveries.some((d) => d.report_id === reportId && d.subscriber_id === r.id));
    },
    async recordDeliveries(reportId, ids) { ids.forEach((id) => deliveries.push({ report_id: reportId, subscriber_id: id })); },
  };
}

function tokens() {
  let i = 0;
  return () => "tok_" + String(++i).padStart(22, "0");
}

test("Adresse prüfen", () => {
  assert.deepEqual(validateNewsletterEmail("  Max@Example.DE "), { ok: true, email: "max@example.de" });
  assert.equal(validateNewsletterEmail("").ok, false);
  assert.equal(validateNewsletterEmail("max@").ok, false);
  assert.equal(validateNewsletterEmail("a@b.de\nBcc: x@y.de").ok, false);
  assert.equal(cleanToken("abc"), null);
  assert.equal(cleanToken("A".repeat(32)), "A".repeat(32));
  assert.equal(cleanToken("<script>alert(1)</script>xxxxxxxx"), null);
});

test("Anmelden → Bestätigungsmail, Bestätigen → aktiv und Willkommensmail, Abmelden löscht", async () => {
  const repo = memRepo();
  const sent = [];
  const sendMail = async (m) => (sent.push(m), { ok: true });
  const newToken = tokens();
  const now = new Date("2026-12-04T12:00:00Z");

  const a = await subscribe({ repo, email: "a@b.de", siteUrl: SITE, sendMail, newToken, hash, now });
  assert.deepEqual(a, { ok: true, state: "neu" });
  assert.equal(repo.rows[0].status, "pending");
  assert.match(sent[0].text, /#\/newsletter\/bestaetigen\?t=tok_0+1/);
  assert.equal(sent[0].to, "a@b.de");

  // Gleich nochmal: keine zweite Mail innerhalb von 10 Minuten
  const b = await subscribe({ repo, email: "a@b.de", siteUrl: SITE, sendMail, newToken, hash, now: new Date(now.getTime() + 60000) });
  assert.equal(b.state, "kuerzlich");
  assert.equal(sent.length, 1);

  const c = await confirm({ repo, token: "tok_" + "1".padStart(22, "0"), hash, siteUrl: SITE, sendMail, now: new Date(now.getTime() + 3600000) });
  assert.equal(c.status, "bestaetigt");
  assert.equal(repo.rows[0].status, "active");
  assert.equal(sent[1].subject, "Willkommen beim Tazkiyah-Wochenbericht");
  assert.ok(sent[1].headers["List-Unsubscribe"]);

  // Schon aktiv: Anmelden schickt nichts, Bestätigen sagt „schon“
  assert.equal((await subscribe({ repo, email: "a@b.de", siteUrl: SITE, sendMail, newToken, hash, now })).state, "aktiv");
  assert.equal((await confirm({ repo, token: "tok_" + "1".padStart(22, "0"), hash, siteUrl: SITE, sendMail, now })).status, "schon");

  const u = await unsubscribe({ repo, token: repo.rows[0].unsubscribe_token });
  assert.deepEqual(u, { ok: true, removed: true });
  assert.equal(repo.rows.length, 0);
  assert.deepEqual(await unsubscribe({ repo, token: "weg" }), { ok: true, removed: false });
});

test("Bestätigungslink läuft nach 48 Stunden ab, unbekannter Link", async () => {
  const repo = memRepo();
  const sendMail = async () => ({ ok: true });
  const now = new Date("2026-12-04T12:00:00Z");
  await subscribe({ repo, email: "a@b.de", siteUrl: SITE, sendMail, newToken: tokens(), hash, now });
  const late = new Date(now.getTime() + 49 * 3600000);
  assert.equal((await confirm({ repo, token: "tok_" + "1".padStart(22, "0"), hash, siteUrl: SITE, sendMail, now: late })).status, "abgelaufen");
  assert.equal((await confirm({ repo, token: "falsch", hash, siteUrl: SITE, sendMail, now })).status, "unbekannt");
  // Neu anmelden nach Ablauf: neue Mail, Abmelde-Token bleibt gleich
  const unsub = repo.rows[0].unsubscribe_token;
  const r = await subscribe({ repo, email: "a@b.de", siteUrl: SITE, sendMail, newToken: tokens(), hash, now: late });
  assert.equal(r.state, "erneut");
  assert.equal(repo.rows[0].unsubscribe_token, unsub);
});

test("Ausgabe: nur aktive, jede Person nur einmal, Pakete zu 100", async () => {
  const repo = memRepo();
  for (let i = 0; i < 205; i++) repo.rows.push({ id: "s" + i, email: `p${i}@x.de`, status: i === 204 ? "pending" : "active", unsubscribe_token: "u" + i });
  const batches = [];
  const sendBatch = async (mails) => (batches.push(mails.length), { ok: true });
  const report = { id: "r1", kw: 49, titel: "Titel", drei_saetze: "Eins. Zwei. Drei.", mail_kurzfassung: "Kurz." };
  const r1 = await sendIssue({ repo, report, reportUrl: SITE + "/#/berichte/wochenbericht/2026-kw49", siteUrl: SITE, sendBatch });
  assert.deepEqual(r1, { sent: 204, failed: 0, errors: [] });
  assert.deepEqual(batches, [100, 100, 4]);
  const r2 = await sendIssue({ repo, report, reportUrl: "u", siteUrl: SITE, sendBatch });
  assert.equal(r2.sent, 0);
});

test("Ausgabe: Fehler eines Pakets wird gemeldet, nichts als zugestellt gespeichert", async () => {
  const repo = memRepo();
  repo.rows.push({ id: "s1", email: "a@x.de", status: "active", unsubscribe_token: "u1" });
  const r = await sendIssue({ repo, report: { id: "r1", kw: 1, titel: "T" }, reportUrl: "u", siteUrl: SITE, sendBatch: async () => ({ ok: false, error: "Resend 429" }) });
  assert.deepEqual(r, { sent: 0, failed: 1, errors: ["Resend 429"] });
  assert.equal(repo.deliveries.length, 0);
});

test("Mails: Inhalte, Abmeldelink, Maskierung", () => {
  const c = buildConfirmMail({ siteUrl: SITE + "/", token: "T".repeat(32) });
  assert.match(c.html, /href="https:\/\/tazkiyah\.de\/#\/newsletter\/bestaetigen\?t=T{32}"/);
  assert.match(c.text, /48 Stunden/);
  const w = buildWelcomeMail({ siteUrl: SITE, unsubscribeToken: "U".repeat(32) });
  assert.match(w.html, /#\/newsletter\/abmelden\?t=U{32}/);
  assert.equal(w.headers["List-Unsubscribe"], `<${SITE}/api/newsletter?abmelden=${"U".repeat(32)}>`);
  assert.equal(w.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
  const i = buildIssueMail({
    report: { kw: 49, titel: "Zinsen & <Märkte>", drei_saetze: "Eins. Zwei. Drei.", mail_kurzfassung: "Betreff: Eigener Betreff\n\nAbsatz eins.\n\nAbsatz zwei." },
    reportUrl: SITE + "/#/berichte/wochenbericht/2026-kw49",
    siteUrl: SITE,
    unsubscribeToken: "U".repeat(32),
  });
  assert.equal(i.subject, "Eigener Betreff");
  assert.match(i.html, /Zinsen &amp; &lt;Märkte&gt;/);
  assert.doesNotMatch(i.html, /<Märkte>/);
  assert.match(i.html, /Absatz eins\.<\/p>.*Absatz zwei\./s);
  assert.match(i.text, /Das Wichtigste in drei Sätzen\nEins\. Zwei\. Drei\./);
  assert.match(i.text, /Abmelden: https:\/\/tazkiyah\.de\/#\/newsletter\/abmelden\?t=U{32}/);
  assert.match(i.text, /keine Fatwa/);
});
