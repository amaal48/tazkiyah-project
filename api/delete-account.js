// api/delete-account.js
//
// Konto löschen (Konto → Datenschutz → „Konto löschen“, 13.12.2026).
// Der Browser schickt sein Anmelde-Token (Authorization: Bearer …) und das aktuelle Passwort.
// Die Funktion prüft Token und Passwort bei Supabase (so kann niemand an einem offen gelassenen Gerät
// ein fremdes Konto löschen), löscht Watchlist, Benachrichtigungen und Profil und danach das Konto selbst.
// Dafür braucht sie den Service-Role-Key (nur hier auf dem Server, nie im Browser).
//
// Nicht gelöscht (gehört nicht zum Konto): Newsletter-Abo (eigene Abmeldung per Link in jeder Ausgabe),
// Kontaktformular-Nachrichten (6 Monate), anonyme Akademie-Fragen.
// Admin-Konten (Redaktion) lassen sich hier nicht löschen, damit die Redaktion nicht aus Versehen verschwindet.
//
// Umgebungsvariablen: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY (Passwort prüfen), SUPABASE_SERVICE_ROLE_KEY.
// Log ohne E-Mail-Adressen oder Tokens.

import { createClient } from "@supabase/supabase-js";

function log(text) {
  console.warn("delete-account: " + text);
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try {
    return JSON.parse(req.body || "{}");
  } catch {
    return {};
  }
}

/** Token aus „Authorization: Bearer …“, sonst "". */
export function bearerToken(header) {
  const m = String(header || "").match(/^Bearer\s+(\S+)$/i);
  return m ? m[1] : "";
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Nur POST erlaubt." });
  }
  const token = bearerToken(req.headers?.authorization);
  if (!token) return res.status(401).json({ error: "Bitte melde dich an." });
  const password = String(readBody(req).password || "");
  if (!password) return res.status(400).json({ error: "Bitte gib zur Sicherheit dein Passwort ein." });

  const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    log("Supabase-Angaben fehlen");
    return res.status(500).json({ error: "Das Konto konnte gerade nicht gelöscht werden. Bitte versuch es später noch einmal." });
  }
  const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  const userId = userData?.user?.id;
  if (userError || !userId) return res.status(401).json({ error: "Deine Anmeldung ist abgelaufen. Bitte melde dich neu an." });

  // Passwort prüfen: Anmeldung mit dem öffentlichen Schlüssel, ohne Sitzung zu speichern
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  const email = userData.user.email;
  if (!anonKey || !email) {
    log("Passwortprüfung nicht möglich");
    return res.status(500).json({ error: "Das Konto konnte gerade nicht gelöscht werden. Bitte versuch es später noch einmal." });
  }
  const check = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: signIn, error: signInError } = await check.auth.signInWithPassword({ email, password });
  if (signInError || signIn?.user?.id !== userId) return res.status(403).json({ error: "Das Passwort stimmt nicht." });
  await check.auth.signOut().catch(() => {});

  const { data: admin } = await supabase.from("admins").select("user_id").eq("user_id", userId).maybeSingle();
  if (admin) return res.status(403).json({ error: "Redaktionskonten lassen sich hier nicht löschen." });

  for (const [table, column] of [
    ["watchlist_items", "user_id"],
    ["user_notifications", "user_id"],
    ["profiles", "id"],
  ]) {
    const { error } = await supabase.from(table).delete().eq(column, userId);
    if (error) log(`${table} nicht gelöscht (${error.code || "unbekannt"})`);
  }

  const { error: deleteError } = await supabase.auth.admin.deleteUser(userId);
  if (deleteError) {
    log(`Konto nicht gelöscht (${deleteError.status || deleteError.code || "unbekannt"})`);
    return res.status(500).json({ error: "Das Konto konnte gerade nicht gelöscht werden. Bitte versuch es später noch einmal." });
  }
  return res.status(200).json({ ok: true });
}
