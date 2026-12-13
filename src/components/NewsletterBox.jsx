// src/components/NewsletterBox.jsx
//
// Abo-Feld für den Wochenbericht per Mail (Entwurf „Variante B · Brief auf Papier“, 13.12.2026):
// links eine schematische Vorschau der Montags-Mail, rechts Vorteile und Formular. Steht auf der
// Startseite und auf der Wochenbericht-Seite.
// Mit VITE_NEWSLETTER_ENABLED=true echtes Formular (api/newsletter.js, Double-Opt-in), sonst nur
// Optik („folgt in Kürze“), ohne etwas zu speichern oder zu senden.

import { useState } from "react";
import { NEWSLETTER_UI, newsletterRequest } from "../lib/newsletterClient.js";

const fieldClass =
  "block min-h-[50px] w-full border border-[var(--control-border)] bg-white px-3.5 text-[17px] text-[var(--text)] placeholder:text-[var(--muted)]";
const buttonClass = "min-h-[50px] flex-none bg-[var(--green-deep)] px-6 text-[16px] font-semibold text-[var(--paper)] hover:bg-[var(--primary)]";

function MailPreview() {
  return (
    <figure className="m-0 min-w-0 flex-[1_1_300px] max-w-[440px]" aria-label="Schematische Vorschau der Montags-Mail">
      <div className="border border-[var(--border)] bg-[var(--surface)] shadow-[0_18px_40px_-24px_rgba(20,53,42,.45)]">
        <div className="flex items-center justify-between bg-[var(--green-deep)] px-5 py-3.5 text-[var(--paper)]">
          <span className="font-display text-[22px] font-semibold">Tazkiyah</span>
          <span className="text-[13px] text-[var(--gold-light)]">Montag, 12 Uhr</span>
        </div>
        <div className="px-[22px] pb-[22px] pt-5" aria-hidden="true">
          <p className="text-[13px] font-semibold text-[var(--gold-soft)]">Wochenbericht</p>
          <p className="font-display mt-1.5 text-[25px] font-semibold leading-tight text-[var(--green-deep)]">Das Wichtigste in drei Sätzen</p>
          <div className="mt-3 flex flex-col gap-2">
            {["100%", "94%", "97%", "62%"].map((w) => (
              <div key={w} className="h-2.5 bg-[var(--border)]" style={{ width: w }} />
            ))}
          </div>
          <p className="mt-4 text-[15px] font-semibold text-[var(--primary)] underline underline-offset-[3px]">Ganze Ausgabe lesen</p>
        </div>
      </div>
      <figcaption className="mt-2.5 text-[13px] text-[var(--muted)]">Schematische Vorschau der Mail</figcaption>
    </figure>
  );
}

export default function NewsletterBox({ idPrefix = "abo", className = "" }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // Spam-Falle
  const [status, setStatus] = useState("ready"); // ready | sending | sent | error
  const [error, setError] = useState("");
  const id = (s) => `${idPrefix}-${s}`;

  async function submit(e) {
    e.preventDefault();
    if (status === "sending" || !email.trim()) return;
    setStatus("sending");
    setError("");
    const r = await newsletterRequest({ action: "anmelden", email, website });
    if (r.ok) setStatus("sent");
    else {
      setError(r.error);
      setStatus("error");
    }
  }

  return (
    <section aria-labelledby={id("titel")} className={"manuscript " + className}>
      <div className="manuscript-inner flex flex-wrap items-center gap-x-14 gap-y-8 px-[52px] py-12 max-[640px]:px-5 max-[640px]:py-8">
        <MailPreview />
        <div className="min-w-0 flex-[1_1_340px]">
          <p className="text-[15px] font-semibold text-[var(--gold-soft)]">Kostenlos · ohne Konto</p>
          <h2 id={id("titel")} className="font-display text-[40px] leading-[1.05] text-[var(--green-deep)] max-[640px]:text-[34px]" style={{ margin: "10px 0 0", fontWeight: 500 }}>
            Wissen, was die Börsen bewegt hat
          </h2>
          <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-[var(--text-soft)]">
            Jeden Montag die drei wichtigsten Sätze der Woche, verständlich und mit Quellen. Dazu eine kurze Einordnung für muslimische Anleger. Ohne Kauftipps.
          </p>

          {!NEWSLETTER_UI ? (
            <>
              <div className="mt-6 flex flex-wrap items-end gap-2.5">
                <div className="min-w-0 flex-[1_1_240px]">
                  <label htmlFor={id("mail")} className="block text-[14px] font-semibold text-[var(--green-deep)]">E-Mail-Adresse</label>
                  <input id={id("mail")} type="email" disabled aria-describedby={id("hinweis")} placeholder="name@beispiel.de" className={fieldClass + " mt-1.5 cursor-not-allowed opacity-70"} />
                </div>
                <button type="button" disabled aria-describedby={id("hinweis")} className={buttonClass + " cursor-not-allowed opacity-70"}>Abo folgt in Kürze</button>
              </div>
              <p id={id("hinweis")} className="mt-3 text-[14px] leading-relaxed text-[var(--muted)]">
                Das Abo startet in Kürze, mit Bestätigungsmail und Abmeldung per Klick. Bis dahin speichern wir keine E-Mail-Adressen.
              </p>
            </>
          ) : status === "sent" ? (
            <div role="status" className="mt-6 border border-[var(--gold-line)] bg-[var(--surface)] px-4 py-4">
              <p className="font-semibold text-[var(--green-deep)]">Fast geschafft</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--text-soft)]">
                Wir haben dir eine Mail geschickt. Bitte bestätige dein Abo über den Link darin. Keine Mail da? Schau auch im Spam-Ordner nach.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="relative mt-6">
              <div className="flex flex-wrap items-end gap-2.5">
                <div className="min-w-0 flex-[1_1_240px]">
                  <label htmlFor={id("mail")} className="block text-[14px] font-semibold text-[var(--green-deep)]">E-Mail-Adresse</label>
                  <input
                    id={id("mail")}
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === "error") setStatus("ready");
                    }}
                    aria-describedby={`${id("hinweis")} ${id("fehler")}`}
                    placeholder="name@beispiel.de"
                    className={fieldClass + " mt-1.5"}
                  />
                </div>
                <button type="submit" disabled={status === "sending"} className={buttonClass + " disabled:cursor-wait disabled:opacity-80"}>
                  {status === "sending" ? "Wird gesendet …" : "Kostenlos abonnieren"}
                </button>
              </div>
              <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: "1px", height: "1px", overflow: "hidden" }}>
                <label htmlFor={id("website")}>Website</label>
                <input id={id("website")} type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>
              <p id={id("fehler")} role="status" aria-live="polite" className="mt-2 text-[14px] font-semibold text-[var(--danger,#9B2C2C)]">
                {status === "error" ? error : ""}
              </p>
              <p id={id("hinweis")} className="mt-1 text-[14px] leading-relaxed text-[var(--muted)]">
                Du bekommst zuerst eine Mail zur Bestätigung. Abmelden geht jederzeit mit einem Klick. Wir nutzen deine Adresse nur für den Wochenbericht.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
