// src/lib/deployHook.js
//
// Deploy Hook (Vercel, Branch main): Nach dem Veröffentlichen eines Wochenberichts wird die Seite neu gebaut,
// damit die neue Ausgabe beim Build ihre eigene HTML-Datei mit Titel, Beschreibung und Vorschaubild bekommt
// (scripts/prerender.mjs). Die Adresse steht in DEPLOY_HOOK_URL; ohne sie passiert nichts.

/** Ruft den Deploy Hook auf. Gibt { ok, skipped?, status?, error? } zurück, wirft nie. */
export async function triggerDeployHook({ url, fetchImpl = globalThis.fetch } = {}) {
  const hook = String(url || "").trim();
  if (!hook) return { ok: false, skipped: true, error: "DEPLOY_HOOK_URL fehlt" };
  if (!/^https:\/\/api\.vercel\.com\//.test(hook)) return { ok: false, error: "DEPLOY_HOOK_URL ist keine Vercel-Adresse" };
  try {
    const res = await fetchImpl(hook, { method: "POST" });
    return res.ok ? { ok: true, status: res.status } : { ok: false, status: res.status, error: `Vercel antwortet ${res.status}` };
  } catch (e) {
    return { ok: false, error: `Deploy Hook nicht erreichbar (${e?.message || "unbekannt"})` };
  }
}
