// src/components/ContactPage.jsx
//
// Kontaktformular (#/kontakt). Sendet nur an die Server-Funktion api/contact.js,
// nie direkt an Supabase. Prüfung der Eingaben wie auf dem Server (src/lib/contact.js).
// Das Feld "website" ist eine Spam-Falle: für Menschen unsichtbar und nicht per Tab erreichbar.
// Aufbau: links Einleitung mit Hinweisen, rechts Formular (auf dem Handy untereinander).
// Thema als Auswahlknöpfe (Radio-Gruppe mit fieldset/legend, per Pfeiltasten bedienbar).

import { useEffect, useRef, useState } from "react";
import { routes } from "../lib/hashRoute.js";
import { CONTACT_TOPICS, MESSAGE_MAX, MESSAGE_MIN, NAME_MAX, contactPrefill, validateContact } from "../lib/contact.js";
import { AKADEMIE_HAS_LESSONS } from "../lib/lessonFiles.js";

const FAILED = "Deine Nachricht konnte nicht gesendet werden. Bitte versuch es später noch einmal.";
const THROTTLED = "Gerade kommen sehr viele Nachrichten an. Bitte versuch es später noch einmal.";

const labelClass = "block text-[15px] font-semibold text-[var(--text)]";
const hintClass = "mt-1 text-sm text-[var(--muted)]";

export default function ContactPage({ onBack, onOpenPrivacy, prefillTopic = null, prefillTicker = null }) {
  const [form, setForm] = useState(() => ({ email: "", name: "", website: "", ...contactPrefill(prefillTopic, prefillTicker) }));
  const [status, setStatus] = useState("ready"); // ready | sending | sent | error
  const [errorText, setErrorText] = useState("");
  const sentHeading = useRef(null);
  const messageField = useRef(null);

  // Neue Vorbelegung (z. B. anderer Knopf „Prüfung wünschen“), solange noch nichts gesendet ist
  useEffect(() => {
    if (!prefillTopic) return;
    setForm((f) => ({ ...f, ...contactPrefill(prefillTopic, prefillTicker) }));
  }, [prefillTopic, prefillTicker]);

  // Nach dem Senden den Fokus auf die Bestätigung setzen (Bildschirmleser liest sie vor)
  useEffect(() => {
    if (status === "sent") sentHeading.current?.focus();
  }, [status]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (status === "error") setStatus("ready");
  };

  const messageLength = form.message.trim().length;
  const canSend = status !== "sending" && form.email.trim() !== "" && messageLength >= MESSAGE_MIN && messageLength <= MESSAGE_MAX;

  async function submit(e) {
    e.preventDefault();
    if (!canSend) return;
    const checked = validateContact(form);
    if (!checked.ok) {
      setErrorText(checked.error);
      setStatus("error");
      return;
    }
    setStatus("sending");
    setErrorText("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        setStatus("sent");
        return;
      }
      let message = "";
      if (response.status === 400) {
        try {
          message = String((await response.json())?.error || "");
        } catch {
          // Antwort ohne JSON
        }
      }
      setErrorText(response.status === 429 ? THROTTLED : message || FAILED);
    } catch {
      setErrorText(FAILED);
    }
    setStatus("error"); // Eingaben bleiben stehen
  }

  // „Weitere Nachricht schreiben“: E-Mail und Name bleiben, Thema und Text werden leer
  function writeAnother() {
    setForm((f) => ({ ...f, website: "", topic: "allgemein", message: "" }));
    setStatus("ready");
    setTimeout(() => messageField.current?.focus(), 0);
  }

  return (
    <div className="font-body">
      <header className="flex page items-center gap-3 py-6 text-sm text-[var(--muted)]">
        <button type="button" onClick={onBack} className="-my-3 inline-flex min-h-[44px] items-center hover:text-[var(--text)]">Tazkiyah</button>
        <span>/</span>
        <span className="text-[var(--text)]">Kontakt</span>
      </header>
      <main className="page pb-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          {/* Einleitung */}
          <div>
            <p className="kicker">Kontakt</p>
            <h1 className="font-display mt-1 text-[40px] leading-tight text-[var(--heading)]">Schreib uns</h1>
            <div aria-hidden="true" className="my-5 h-px w-12 bg-[var(--gold)]" />
            <p className="max-w-[48ch] leading-relaxed text-[var(--text-soft)]">
              Fragen zu einer Aktie, zur Methodik oder ein Fehler auf der Seite: Wir lesen jede Nachricht.
            </p>
            <ul className="mt-6 space-y-3 leading-relaxed text-[var(--text)]">
              {[
                "Wir antworten in der Regel innerhalb weniger Tage.",
                "Eine Aktie fehlt? Wähle das Thema „Prüfung wünschen“.",
                "Wir geben keine Anlageberatung und keine religiösen Rechtsgutachten (Fatwas).",
              ].map((text) => (
                <li key={text} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--primary)]" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-[48ch] border-l-2 border-[var(--gold)] pl-4 text-sm leading-relaxed text-[var(--muted)]">
              Vielleicht steht die Antwort schon in der{" "}
              <a href={routes.methodik()} className="text-[var(--primary)] underline underline-offset-2 hover:text-[var(--primary-hover)]">Methodik</a>
              {AKADEMIE_HAS_LESSONS && (
                <>
                  {" "}oder in der{" "}
                  <a href={routes.lernen()} className="text-[var(--primary)] underline underline-offset-2 hover:text-[var(--primary-hover)]">Akademie</a>
                </>
              )}
              .
            </p>
          </div>

          {/* Formular oder Bestätigung */}
          <div>
            {status === "sent" ? (
              <div role="status" className="card">
                <h2 ref={sentHeading} tabIndex={-1} className="font-display text-[26px] leading-snug text-[var(--heading)] focus:outline-none">
                  Danke, deine Nachricht ist angekommen
                </h2>
                <p className="mt-3 leading-relaxed text-[var(--text-soft)]">
                  Wir antworten an {form.email.trim()}, in der Regel innerhalb weniger Tage.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" onClick={onBack} className="btn-primary">Zur Startseite</button>
                  <button type="button" onClick={writeAnother} className="btn-secondary">Weitere Nachricht schreiben</button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="card relative space-y-6">
                <fieldset>
                  <legend className={labelClass}>Worum geht es?</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {CONTACT_TOPICS.map((t) => (
                      <label key={t.value} className="cursor-pointer">
                        <input
                          type="radio"
                          name="topic"
                          value={t.value}
                          checked={form.topic === t.value}
                          onChange={set("topic")}
                          className="peer sr-only"
                        />
                        <span className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-[15px] text-[var(--text)] transition-colors hover:border-[var(--primary)] peer-checked:border-[var(--primary)] peer-checked:bg-[var(--primary)] peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--primary)]">
                          {t.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-email" className={labelClass}>E-Mail</label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={set("email")}
                      className="field mt-2 w-full"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-name" className={labelClass}>
                      Name <span className="font-normal text-[var(--muted)]">(freiwillig)</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      maxLength={NAME_MAX}
                      value={form.name}
                      onChange={set("name")}
                      className="field mt-2 w-full"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className={labelClass}>Nachricht</label>
                  <textarea
                    id="contact-message"
                    ref={messageField}
                    required
                    rows={7}
                    minLength={MESSAGE_MIN}
                    maxLength={MESSAGE_MAX}
                    value={form.message}
                    onChange={set("message")}
                    aria-describedby="contact-message-count"
                    className="field mt-2 w-full resize-y py-3 leading-relaxed"
                  />
                  <p id="contact-message-count" className={hintClass + " flex justify-between gap-4"}>
                    <span>Mindestens {MESSAGE_MIN} Zeichen.</span>
                    <span>{form.message.length} / {MESSAGE_MAX}</span>
                  </p>
                </div>

                {/* Spam-Falle: für Menschen unsichtbar, nicht per Tab erreichbar */}
                <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: "1px", height: "1px", overflow: "hidden" }}>
                  <label htmlFor="contact-website">Website</label>
                  <input id="contact-website" type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
                </div>

                <div role="status" aria-live="polite">
                  {status === "error" && <p className="text-sm text-[var(--bad-text)]">{errorText}</p>}
                </div>

                <button type="submit" disabled={!canSend} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
                  {status === "sending" ? "Wird gesendet …" : "Nachricht senden"}
                </button>
              </form>
            )}

            <p className="mt-6 text-sm leading-relaxed text-[var(--muted)]">
              Deine Angaben nutzen wir nur, um deine Nachricht zu beantworten. Nach 6 Monaten werden sie gelöscht. Mehr in der{" "}
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="-my-[10px] inline-block py-[10px] text-[var(--primary)] underline underline-offset-2 hover:text-[var(--primary-hover)]"
              >
                Datenschutzerklärung
              </button>
              .
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
