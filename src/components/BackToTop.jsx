// src/components/BackToTop.jsx
//
// Runder Knopf „Nach oben“ unten rechts. Erscheint erst, wenn man weit gescrollt hat
// (lange Seiten wie Methodik oder Wochenbericht), und springt sanft an den Seitenanfang.

import { useEffect, useState } from "react";

const SHOW_AFTER = 1200; // Pixel

export default function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setShow(window.scrollY > SHOW_AFTER));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  if (!show) return null;
  const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return (
    <button
      type="button"
      onClick={() => {
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        document.getElementById("inhalt")?.focus({ preventScroll: true });
      }}
      aria-label="Nach oben"
      title="Nach oben"
      className="fixed bottom-5 right-5 z-40 inline-flex h-12 w-12 items-center justify-center border border-[var(--gold-line)] bg-[var(--green-deep)] text-[var(--gold-light)] shadow-md hover:text-[var(--paper)] print:hidden"
    >
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
