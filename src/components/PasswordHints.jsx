// src/components/PasswordHints.jsx
//
// Hilfe unter dem Passwortfeld: Stufe (unsicher / sicher / sehr sicher) mit Balken und die Regeln als
// Liste mit Haken. Regeln in src/lib/password.js.

import { checkPassword } from "../lib/password.js";

const LEVEL = {
  unsicher: { text: "Unsicher", color: "var(--red-soft)", width: "33%" },
  sicher: { text: "Sicher", color: "var(--primary)", width: "72%" },
  "sehr sicher": { text: "Sehr sicher", color: "var(--green-deep)", width: "100%" },
};

export default function PasswordHints({ password, id }) {
  const c = checkPassword(password);
  const lv = LEVEL[c.level];
  return (
    <div id={id} className="mt-2 text-[14px]">
      {lv && (
        <div className="mb-2">
          <div className="h-1.5 w-full bg-[var(--border)]" aria-hidden="true">
            <div className="h-full transition-[width]" style={{ width: lv.width, background: lv.color }} />
          </div>
          <p className="mt-1.5 font-semibold" style={{ color: lv.color }} aria-live="polite">
            Passwort: {lv.text}
          </p>
        </div>
      )}
      <ul className="grid gap-0.5 text-[var(--text-soft)]" style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {c.rules.map((r) => (
          <li key={r.key} className="flex items-center gap-2">
            <span aria-hidden="true" className="inline-block w-4 text-center font-semibold" style={{ color: r.ok ? "var(--primary)" : "var(--muted)" }}>
              {r.ok ? "✓" : "·"}
            </span>
            <span className={r.ok ? "text-[var(--text)]" : ""}>
              {r.label}
              <span className="sr-only-label">{r.ok ? " (erfüllt)" : " (fehlt)"}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-1.5 text-[13px] text-[var(--muted)]">Drei der vier Zeichenarten reichen. Ein langer Satz ist oft am sichersten.</p>
      {c.common && <p className="mt-1 text-[13px] font-semibold text-[var(--red-soft)]">Bitte kein leicht zu erratendes Wort verwenden.</p>}
    </div>
  );
}
