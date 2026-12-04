// src/components/NewsletterPage.jsx
//
// #/newsletter/bestaetigen?t=… und #/newsletter/abmelden?t=… (Links aus den Newsletter-Mails).
// Bestätigen und Abmelden erst nach einem Klick auf den Knopf, nicht beim Öffnen der Seite:
// Virenscanner in Postfächern rufen Links oft automatisch auf.

import { useEffect, useRef, useState } from "react";
import { routes } from "../lib/hashRoute.js";
import { newsletterRequest } from "../lib/newsletterClient.js";

const LINK = "inline-flex min-h-[44px] items-center text-[var(--primary)] underline underline-offset-2 hover:text-[var(--primary-hover)]";

const TEXT = {
  bestaetigen: {
    kicker: "Wochenbericht per Mail",
    title: "Abo bestätigen",
    lead: "Ein Klick noch, dann bekommst du jeden Montag den Tazkiyah-Wochenbericht.",
    button: "Abo bestätigen",
  },
  abmelden: {
    kicker: "Wochenbericht per Mail",
    title: "Vom Wochenbericht abmelden",
    lead: "Du bekommst danach keine Mails mehr von uns. Deine Adresse wird gelöscht.",
    button: "Ja, abmelden",
  },
};

const RESULT = {
  bestaetigt: { title: "Dein Abo ist bestätigt", text: "Willkommen! Wir haben dir eine Begrüßung geschickt. Die nächste Ausgabe kommt am Montag gegen 12 Uhr." },
  schon: { title: "Dein Abo ist schon aktiv", text: "Du bekommst den Wochenbericht bereits. Du musst nichts weiter tun." },
  abgelaufen: { title: "Der Link ist abgelaufen", text: "Bestätigungslinks gelten 48 Stunden. Melde dich einfach noch einmal an, dann schicken wir dir einen neuen." },
  unbekannt: { title: "Dieser Link funktioniert nicht", text: "Vielleicht ist er unvollständig oder schon ersetzt worden. Melde dich einfach noch einmal an." },
  abgemeldet: { title: "Du bist abgemeldet", text: "Du bekommst keine Mails mehr von uns, und deine Adresse ist gelöscht. Schade, dass du gehst. Den Wochenbericht kannst du jederzeit auf der Website lesen." },
};

export default function NewsletterPage({ mode, token }) {
  const t = TEXT[mode] || TEXT.bestaetigen;
  const [status, setStatus] = useState("ready"); // ready | sending | done | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const resultHeading = useRef(null);

  useEffect(() => {
    if (status === "done") resultHeading.current?.focus();
  }, [status]);

  async function run() {
    setStatus("sending");
    setError("");
    const r = await newsletterRequest({ action: mode, token });
    if (!r.ok) {
      setError(r.error);
      setStatus("error");
      return;
    }
    setResult(mode === "abmelden" ? "abgemeldet" : r.data?.status || "unbekannt");
    setStatus("done");
  }

  const res = result && RESULT[result];
  const ok = result === "bestaetigt" || result === "schon" || result === "abgemeldet";

  return (
    <main className="page pb-24 pt-16 font-body">
      <p className="kicker">{t.kicker}</p>
      {status === "done" && res ? (
        <>
          <h1 ref={resultHeading} tabIndex={-1} className="font-display mt-3 text-[40px] leading-tight text-[var(--heading)] focus:outline-none">
            {res.title}
          </h1>
          <div aria-hidden="true" className="my-5 h-px w-12 bg-[var(--gold)]" />
          <p role="status" className="max-w-[60ch] leading-relaxed text-[var(--text-soft)]">
            {res.text}
          </p>
          <ul className="mt-6 space-y-1">
            {ok && result !== "abgemeldet" && (
              <li>
                <a href={routes.wochenbericht()} className={LINK}>Zum aktuellen Wochenbericht</a>
              </li>
            )}
            {!ok && (
              <li>
                <a href={routes.wochenbericht()} className={LINK}>Neu anmelden</a>
              </li>
            )}
            <li>
              <a href={routes.home()} className={LINK}>Zur Startseite</a>
            </li>
          </ul>
        </>
      ) : !token ? (
        <>
          <h1 className="font-display mt-3 text-[40px] leading-tight text-[var(--heading)]">Dieser Link ist unvollständig</h1>
          <p className="mt-4 max-w-[60ch] text-[var(--text-soft)]">
            Öffne den Link bitte direkt aus der Mail. Wenn das nicht klappt, kopiere die ganze Adresse in den Browser.
          </p>
          <a href={routes.home()} className={LINK + " mt-4"}>Zur Startseite</a>
        </>
      ) : (
        <>
          <h1 className="font-display mt-3 text-[40px] leading-tight text-[var(--heading)]">{t.title}</h1>
          <div aria-hidden="true" className="my-5 h-px w-12 bg-[var(--gold)]" />
          <p className="max-w-[60ch] leading-relaxed text-[var(--text-soft)]">{t.lead}</p>
          <button type="button" onClick={run} disabled={status === "sending"} className="btn-primary mt-6 disabled:cursor-wait disabled:opacity-60">
            {status === "sending" ? "Einen Moment …" : t.button}
          </button>
          <div role="status" aria-live="polite" className="mt-3">
            {status === "error" && <p className="text-sm text-[var(--bad-text)]">{error}</p>}
          </div>
        </>
      )}
    </main>
  );
}
