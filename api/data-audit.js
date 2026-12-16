// api/data-audit.js
//
// Daten-Audit (nur lesen): meldet Aktien, deren Screening-Daten veraltet oder auffällig sind.
// Schreibt nichts, ruft keine Finanzdaten-Anbieter auf und verbraucht kein API-Budget.
// Bewusst NICHT in vercel.json als Cron eingetragen, solange niemand die Meldung liest.
//
// Aufruf (nur mit CRON_SECRET, Geheimwort nicht in den Chat kopieren):
//   curl -s -H "Authorization: Bearer $CRON_SECRET" "https://DEINE-DOMAIN/api/data-audit"
//   optional: ?maxAgeDays=100&graceDays=14

import { createClient } from "@supabase/supabase-js";
import { createSupabaseRepo } from "../src/screening/supabaseRepo.js";
import { auditDataFreshness } from "../src/screening/freshness.js";

export default async function handler(req, res) {
  const secret = (process.env.CRON_SECRET || "").trim();
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim();
  if (!secret || token !== secret) return res.status(401).json({ error: "Unauthorized" });

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return res.status(500).json({ error: "Umgebungsvariablen fehlen: SUPABASE_URL/VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY" });

  const num = (v, d) => (v !== undefined && Number.isFinite(parseInt(v, 10)) ? Math.max(0, parseInt(v, 10)) : d);
  try {
    const repo = createSupabaseRepo(createClient(url, serviceKey, { auth: { persistSession: false } }));
    const state = await repo.loadState({ provider: "audit", day: new Date().toISOString().slice(0, 10) });
    const report = auditDataFreshness(state, { maxFetchAgeDays: num(req.query.maxAgeDays, 100), graceDays: num(req.query.graceDays, 14) });
    return res.status(200).json(report);
  } catch (err) {
    return res.status(500).json({ error: "Daten-Audit fehlgeschlagen", detail: String(err.message || err) });
  }
}
