// src/newsletter/service.js
//
// Ablauf des Newsletters ohne Netzwerk (für Tests): Datenbank (repo), Mailversand und Token-Funktionen
// werden übergeben. Supabase-Repo unten (createNewsletterRepo), Aufruf aus api/newsletter.js und
// api/publish-weekly-report.js.
//
// Tabelle newsletter_subscribers (supabase_newsletter.sql): email, status pending|active, source formular|konto,
// confirm_token_hash, confirm_expires_at, confirm_sent_at, unsubscribe_token, created_at, confirmed_at.
// Abmelden löscht die Zeile. newsletter_deliveries (report_id, subscriber_id) verhindert doppelten Versand.

import { CONFIRM_HOURS, RESEND_CONFIRM_MINUTES, buildConfirmMail, buildIssueMail, buildWelcomeMail } from "../lib/newsletter.js";

const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;
export const BATCH_SIZE = 100;

/**
 * Anmelden (Formular oder Konto). Antwortet nach außen immer gleich, damit niemand erfährt,
 * ob eine Adresse schon eingetragen ist. Rückgabe: { ok, state: neu|erneut|aktiv|kuerzlich, error? }
 */
export async function subscribe({ repo, email, source = "formular", siteUrl, sendMail, newToken, hash, now = new Date() }) {
  const existing = await repo.findByEmail(email);
  if (existing?.status === "active") return { ok: true, state: "aktiv" };
  if (existing?.confirm_sent_at && now - new Date(existing.confirm_sent_at) < RESEND_CONFIRM_MINUTES * MINUTE) {
    return { ok: true, state: "kuerzlich" };
  }
  const token = newToken();
  await repo.upsertPending({
    email,
    source: existing?.source || source,
    confirm_token_hash: hash(token),
    confirm_expires_at: new Date(now.getTime() + CONFIRM_HOURS * HOUR).toISOString(),
    confirm_sent_at: now.toISOString(),
    unsubscribe_token: existing?.unsubscribe_token || newToken(),
  });
  const mail = buildConfirmMail({ siteUrl, token });
  const sent = await sendMail({ to: email, ...mail });
  if (!sent?.ok) return { ok: false, state: existing ? "erneut" : "neu", error: sent?.error || "Versand fehlgeschlagen" };
  return { ok: true, state: existing ? "erneut" : "neu" };
}

/** Bestätigen per Token. Rückgabe { ok, status: bestaetigt|schon|abgelaufen|unbekannt, mailError? } */
export async function confirm({ repo, token, hash, siteUrl, sendMail, latestUrl, now = new Date() }) {
  const row = await repo.findByConfirmHash(hash(token));
  if (!row) return { ok: false, status: "unbekannt" };
  if (row.status === "active") return { ok: true, status: "schon" };
  if (!row.confirm_expires_at || new Date(row.confirm_expires_at) < now) return { ok: false, status: "abgelaufen" };
  const active = await repo.activate(row.id, now.toISOString());
  if (!active) return { ok: false, status: "unbekannt" };
  const mail = buildWelcomeMail({ siteUrl, unsubscribeToken: row.unsubscribe_token, latestUrl });
  const sent = await sendMail({ to: row.email, ...mail });
  return { ok: true, status: "bestaetigt", ...(sent?.ok ? {} : { mailError: sent?.error || "Versand fehlgeschlagen" }) };
}

/** Abmelden per Token: Eintrag löschen. Immer ok (auch wenn schon abgemeldet). */
export async function unsubscribe({ repo, token }) {
  const removed = await repo.deleteByUnsubscribeToken(token);
  return { ok: true, removed: !!removed };
}

/**
 * Ausgabe an alle aktiven Abonnenten, die sie noch nicht bekommen haben (in Paketen zu 100).
 * sendBatch(mails) → { ok, error? }; mails: [{ to, subject, text, html, headers }]
 * Rückgabe { sent, failed, errors[] }
 */
export async function sendIssue({ repo, report, reportUrl, siteUrl, sendBatch }) {
  const subs = await repo.activeWithoutDelivery(report.id);
  const result = { sent: 0, failed: 0, errors: [] };
  for (let i = 0; i < subs.length; i += BATCH_SIZE) {
    const chunk = subs.slice(i, i + BATCH_SIZE);
    const mails = chunk.map((s) => ({ to: s.email, ...buildIssueMail({ report, reportUrl, siteUrl, unsubscribeToken: s.unsubscribe_token }) }));
    const res = await sendBatch(mails);
    if (res?.ok) {
      await repo.recordDeliveries(report.id, chunk.map((s) => s.id));
      result.sent += chunk.length;
    } else {
      result.failed += chunk.length;
      result.errors.push(res?.error || "Versand fehlgeschlagen");
    }
  }
  return result;
}

/** Repo auf Supabase (Service-Role). */
export function createNewsletterRepo(db) {
  const T = "newsletter_subscribers";
  const one = ({ data, error }) => {
    if (error) throw new Error(error.message);
    return Array.isArray(data) ? data[0] || null : data || null;
  };
  return {
    async findByEmail(email) {
      return one(await db.from(T).select("*").eq("email", email).limit(1));
    },
    async findByConfirmHash(h) {
      return one(await db.from(T).select("*").eq("confirm_token_hash", h).limit(1));
    },
    async upsertPending(row) {
      return one(await db.from(T).upsert({ ...row, status: "pending" }, { onConflict: "email" }).select("id"));
    },
    async activate(id, nowIso) {
      return one(await db.from(T).update({ status: "active", confirmed_at: nowIso }).eq("id", id).eq("status", "pending").select("id"));
    },
    async deleteByUnsubscribeToken(token) {
      return one(await db.from(T).delete().eq("unsubscribe_token", token).select("id"));
    },
    async deleteByEmail(email) {
      return one(await db.from(T).delete().eq("email", email).select("id"));
    },
    async countRecentPending(sinceIso) {
      const { count, error } = await db.from(T).select("id", { count: "exact", head: true }).gte("confirm_sent_at", sinceIso);
      if (error) throw new Error(error.message);
      return count || 0;
    },
    async activeWithoutDelivery(reportId) {
      const { data: done, error: e1 } = await db.from("newsletter_deliveries").select("subscriber_id").eq("report_id", reportId);
      if (e1) throw new Error(e1.message);
      const skip = new Set((done || []).map((d) => d.subscriber_id));
      const { data, error } = await db.from(T).select("id,email,unsubscribe_token").eq("status", "active").order("confirmed_at", { ascending: true });
      if (error) throw new Error(error.message);
      return (data || []).filter((s) => !skip.has(s.id));
    },
    async recordDeliveries(reportId, ids) {
      const { error } = await db.from("newsletter_deliveries").insert(ids.map((subscriber_id) => ({ report_id: reportId, subscriber_id })));
      if (error) throw new Error(error.message);
    },
  };
}
