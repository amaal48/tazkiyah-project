// src/components/Wartung.jsx
//
// „Bald da“-Seite (13.12.2026): Solange VITE_WARTUNG=true gesetzt ist (Vercel, nur Production), zeigt
// tazkiyah.de nur diese Seite. Kein Formular, kein Konto, keine Datensammlung. Grund: Impressum und
// Datenschutzerklärung fehlen noch. Die Redaktion (/redaktion/…) bleibt erreichbar. Vorschauen zeigen die
// ganze Seite. Wieder öffnen: VITE_WARTUNG in Vercel löschen und neu bauen.

export default function Wartung() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#F6F1E4",
        color: "#14352A",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        boxSizing: "border-box",
        fontFamily: "'Source Sans 3', system-ui, sans-serif",
      }}
    >
      <div style={{ border: "1px solid #B08A3E", padding: 6, maxWidth: 560, width: "100%" }}>
        <div style={{ border: "1px solid #D9CDB0", padding: "48px 36px", textAlign: "center" }}>
          <svg aria-hidden="true" width="44" height="44" viewBox="0 0 64 64" style={{ display: "block", margin: "0 auto" }}>
            <g fill="none" stroke="#B08A3E" strokeWidth="2.5">
              <rect x="14" y="14" width="36" height="36" />
              <rect x="14" y="14" width="36" height="36" transform="rotate(45 32 32)" />
            </g>
            <circle cx="32" cy="32" r="6" fill="#14352A" />
          </svg>
          <h1 style={{ margin: "18px 0 0", fontFamily: "'Cormorant Garamond', serif", fontWeight: 600, fontSize: 52, lineHeight: 1 }}>Tazkiyah</h1>
          <p style={{ margin: "10px 0 0", fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: 24 }}>
            Investieren verstehen, mit islamischen Werten
          </p>
          <div style={{ width: 64, height: 2, background: "#B08A3E", margin: "28px auto" }} />
          <p style={{ margin: 0, fontSize: 18, lineHeight: 1.6, color: "#3D4A43" }}>
            Wir bereiten gerade den Start vor. Bald findest du hier Akademie, Wochenbericht, Kalender und Aktiensuche.
          </p>
        </div>
      </div>
    </main>
  );
}
