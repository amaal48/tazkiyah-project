// src/lib/analytics.js
//
// Vercel Web Analytics (cookielos). Gezählt wird erst, wenn Analytics im Vercel-Dashboard eingeschaltet ist.
// Datenschutz: Vor dem Senden werden Suchparameter (?…) und Anker (#…) aus der Adresse entfernt, weil dort
// Bestätigungs-, Abmelde- oder Passwort-Links Token tragen können. Die Redaktion (/redaktion) wird nicht gezählt.

/** Adresse ohne Suchparameter und Anker; null, wenn das Ereignis nicht gesendet werden soll. */
export function cleanAnalyticsEvent(event) {
  if (!event || typeof event.url !== "string") return event;
  let url;
  try {
    url = new URL(event.url);
  } catch {
    return event;
  }
  if (url.pathname === "/redaktion" || url.pathname.startsWith("/redaktion/")) return null;
  url.search = "";
  url.hash = "";
  return { ...event, url: url.toString() };
}
