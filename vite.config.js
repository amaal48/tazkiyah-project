import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

// Nach dem Bauen: eigene HTML-Datei mit fertigem Kopf je Seite, sitemap.xml, robots.txt (scripts/prerender.mjs)
function prerenderPlugin(mode) {
  let outDir
  return {
    name: 'tazkiyah-prerender',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }
      const prod = env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : ''
      const { prerender } = await import('./scripts/prerender.mjs')
      await prerender({
        outDir,
        root: process.cwd(),
        siteUrl: (env.SITE_URL || prod || 'https://tazkiyah-project-kohl.vercel.app').trim(),
        supabaseUrl: env.VITE_SUPABASE_URL,
        supabaseKey: env.VITE_SUPABASE_ANON_KEY,
        preview: env.VERCEL_ENV === 'preview',
        closed: String(env.VITE_WARTUNG || '').trim() === 'true',
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), prerenderPlugin(mode)],
}))
