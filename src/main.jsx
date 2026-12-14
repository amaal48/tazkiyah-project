import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Schriften selbst gehostet statt von Google Fonts (Datenschutz, Ladezeit); nur Lateinisch, nur benutzte Schnitte
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/source-sans-3/latin-400.css'
import '@fontsource/source-sans-3/latin-500.css'
import '@fontsource/source-sans-3/latin-600.css'
import '@fontsource/source-serif-4/latin-400.css'
import '@fontsource/source-serif-4/latin-400-italic.css'
import '@fontsource/source-serif-4/latin-600.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './index.css'
import App from './App.jsx'
import Wartung from './components/Wartung.jsx'
import { Analytics } from '@vercel/analytics/react'
import { cleanAnalyticsEvent } from './lib/analytics.js'

// „Bald da“-Seite, solange VITE_WARTUNG=true (nur Production); Redaktion bleibt erreichbar
const WARTUNG = import.meta.env.VITE_WARTUNG === 'true' && !window.location.pathname.startsWith('/redaktion')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {WARTUNG ? <Wartung /> : <App />}
    {/* Vercel Web Analytics: zählt erst, wenn im Dashboard eingeschaltet; ohne Suchparameter, ohne /redaktion */}
    {!WARTUNG && <Analytics beforeSend={cleanAnalyticsEvent} />}
  </StrictMode>,
)


