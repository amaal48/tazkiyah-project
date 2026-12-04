// api/newsletter.js
//
// Newsletter zum Wochenbericht (Double-Opt-in). Besucher schreiben nur über diese Funktion, nie direkt in
// Supabase: newsletter_subscribers hat keinen Zugriff für Besucher (supabase_newsletter.sql).
//
//   POST { action: "anmelden", email, website }   Formular; website = Spam-Falle
//   POST { action: "konto", optIn } + Authorization: Bearer <Supabase-Token>   Häkchen im Konto
//   POST { action: "bestaetigen", token }         Seite #/newsletter/bestaetigen (Knopf)
//   POST { action: "abmelden", token }            Seite #/newsletter/abmelden (Knopf)
//   POST ?abmelden=<token>                        Abmelden mit einem Klick (List-Unsubscribe, RFC 8058)
//   GET  ?abmelden=<token>                        leitet auf die Abmelde-Seite weiter
//
// Anmelden nur mit NEWSLETTER_ENABLED=true (sonst 503). Bestätigen und Abmelden gehen immer.
// Antworten verraten nie, ob eine Adresse schon eingetragen ist. Log ohne Adressen und Token.
//
// Umgebungsvariablen: VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, RESEND_FROM_EMAIL
// (eigene Domain, sonst kein Versand an fremde Adressen), NEWSLETTER_ENABLED, SITE_URL (optional).

import { createHash, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { cleanToken, unsubscribePageUrl, validateNewsletterEmail } from "../src/lib/newsletter.js";
import { sendResendEmail } from "../src/lib/resend.js";
import { confirm, createNewsletterRepo, subscribe, unsubscribe } from "../src/newsletter/service.js";

const FROM = (process.env.RESEND_FROM_EMAIL || "").trim() || "Tazkiyah <onboarding@resend.dev>";
const LIMIT_TOTAL = 50; // Bestätigungsmails insgesamt in 10 Minuten
const WINDOW = 10 * 60 * 1000;
const FAILED = "Das hat gerade nicht geklappt. Bitte versuch es später noch einmal.";

const log = (text) => console.warn("newsletter: " + text);
const newToken = () => randomBytes(24).toString("base64url");
const hash = (t) => createHash("sha256").update(String(t)).digest("hex");
const enabled = () => String(process.env.NEWSLETTER_ENABLED || "").toLowerCase() === "true";

function siteUrl() {
  // In der Vorschau zeigen Links auf die Vorschau des Branches (dort gibt es die Newsletter-Seiten schon)
  const branch = (process.env.VERCEL_BRANCH_URL || "").trim();
  if (process.env.VERCEL_ENV === "preview" && branch) return `https://${branch}`;
  const own = (process.env.SITE_URL || "").trim();
  if (own) return own;
  const prod = (process.env.VERCEL_PROJECT_PRODUCTION_URL || "").trim();
  return prod ? `https://${prod}` : "https://tazkiyah-project-kohl.vercel.app";
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return {};
}

export default async function handler(req, res) {
  const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const queryToken = cleanToken(String(req.query?.abmelden || ""));

  if (req.method === "GET") {
    if (queryToken) {
      res.setHeader("Location", unsubscribePageUrl(siteUrl(), queryToken));
      return res.status(303).end();
    }
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Nur POST erlaubt." });
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Nur POST erlaubt." });
  }
  if (!url || !serviceKey) {
    log("Umgebungsvariable fehlt: VITE_SUPABASE_URL oder SUPABASE_SERVICE_ROLE_KEY");
    return res.status(500).json({ error: FAILED });
  }
  const db = createClient(url, serviceKey, { auth: { persistSession: false } });
  const repo = createNewsletterRepo(db);
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const sendMail = async ({ to, subject, text, html, headers }) => {
    if (!apiKey) return { ok: false, error: "RESEND_API_KEY fehlt" };
    return sendResendEmail({ apiKey, from: FROM, to, replyTo: FROM, subject, text, html, headers });
  };

  try {
    // Abmelden mit einem Klick aus dem Mailprogramm
    if (queryToken) {
      await unsubscribe({ repo, token: queryToken });
      return res.status(200).json({ ok: true });
    }

    const body = readBody(req);
    const action = String(body.action || "");

    if (action === "abmelden") {
      const token = cleanToken(body.token);
      if (!token) return res.status(400).json({ error: "Der Abmeldelink ist ungültig." });
      await unsubscribe({ repo, token });
      return res.status(200).json({ ok: true });
    }

    if (action === "bestaetigen") {
      const token = cleanToken(body.token);
      if (!token) return res.status(200).json({ ok: false, status: "unbekannt" });
      const r = await confirm({ repo, token, hash, siteUrl: siteUrl(), sendMail });
      if (r.mailError) log(`Willkommensmail fehlgeschlagen: ${r.mailError}`);
      return res.status(200).json({ ok: r.ok, status: r.status });
    }

    if (action === "anmelden" || action === "konto") {
      let email;
      let source = "formular";
      if (action === "konto") {
        const jwt = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim();
        const { data, error } = jwt ? await db.auth.getUser(jwt) : { data: null, error: true };
        const user = data?.user;
        if (error || !user?.email) return res.status(401).json({ error: "Bitte melde dich an." });
        if (!user.email_confirmed_at) return res.status(400).json({ error: "Bitte bestätige zuerst die E-Mail-Adresse deines Kontos." });
        email = String(user.email).trim().toLowerCase();
        source = "konto";
        if (body.optIn !== true) {
          await repo.deleteByEmail(email);
          return res.status(200).json({ ok: true });
        }
      } else {
        // Spam-Falle: ausgefüllt → so tun, als wäre alles gut
        if (typeof body.website === "string" && body.website.trim() !== "") return res.status(200).json({ ok: true });
        const checked = validateNewsletterEmail(body.email);
        if (!checked.ok) return res.status(400).json({ error: checked.error });
        email = checked.email;
      }
      if (!enabled()) return res.status(503).json({ error: "Der Newsletter startet bald." });
      const recent = await repo.countRecentPending(new Date(Date.now() - WINDOW).toISOString());
      if (recent >= LIMIT_TOTAL) {
        log("gedrosselt: insgesamt");
        return res.status(429).json({ error: "Gerade melden sich sehr viele an. Bitte versuch es später noch einmal." });
      }
      const r = await subscribe({ repo, email, source, siteUrl: siteUrl(), sendMail, newToken, hash });
      if (!r.ok) {
        log(`Bestätigungsmail fehlgeschlagen: ${r.error}`);
        return res.status(500).json({ error: FAILED });
      }
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: "Unbekannte Aktion." });
  } catch (e) {
    log(`Fehler: ${e?.message || "unbekannt"}`);
    return res.status(500).json({ error: FAILED });
  }
}
