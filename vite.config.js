import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Identificador único de cada build: va dentro del JS (`__VERSION_APP__`) y
// también como `/version.json` publicado. La app instalada compara ambos
// para avisar cuando hay una versión nueva (ver useActualizacionApp.js).
const VERSION_APP = String(Date.now())

function versionPublicada() {
  return {
    name: 'version-publicada',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: VERSION_APP }) })
    },
  }
}

// SEO del build:
// - index.html: lo sirve Vercel tal cual para "/" (sin pasar por api/meta),
//   así que lleva el contenido del inicio legible sin JavaScript + datos
//   estructurados.
// - app.html: el mismo HTML sin ese contenido; es la base de todas las demás
//   rutas (vercel.json) y la que api/meta.js completa para cada barbería.
// - llms.txt: ficha del producto para asistentes de IA.
// - guias/<slug>.html y precios.html: páginas estáticas para dueños de
//   barberías (seo/guias.js, seo/precios.js).
// Los comentarios del HTML se quitan: son notas internas, no para el público.
function seoPublicado(env) {
  return {
    name: 'seo-publicado',
    apply: 'build',
    async writeBundle(opciones) {
      const dir = opciones.dir ?? 'dist'
      const { htmlInicio, jsonLdInicio, llmsTxt } = await import('./seo/inicio.js')
      const { ESTILO_RESPALDO } = await import('./api/_lib/seo.js')
      const { GUIAS } = await import('./seo/guias.js')
      const { htmlGuia } = await import('./seo/paginaGuia.js')
      const { PRECIOS } = await import('./seo/precios.js')
      const original = await readFile(path.join(dir, 'index.html'), 'utf8')
      const base = original.replace(/<!--[\s\S]*?-->/g, '').replace(/\n\s*\n+/g, '\n')
      if (!base.includes('<div id="root"></div>')) throw new Error('index.html sin <div id="root"></div>')

      const inicio = base
        .replace('</head>', () => `${ESTILO_RESPALDO}\n${jsonLdInicio()}\n</head>`)
        .replace('<div id="root"></div>', () => `<div id="root">${htmlInicio({ whatsapp: env.VITE_WHATSAPP_CONTACTO })}</div>`)

      await writeFile(path.join(dir, 'app.html'), base)
      await writeFile(path.join(dir, 'index.html'), inicio)
      await writeFile(path.join(dir, 'llms.txt'), llmsTxt())
      // vercel.json lista las guías una por una (así /guias/<otra> cae en
      // "no encontrado" con noindex): si falta una, se corta el build.
      const vercel = await readFile('vercel.json', 'utf8')
      const permitidas = vercel.match(/\/guias\/:slug\(([^)]*)\)/)?.[1].split('|') ?? []
      const faltantes = GUIAS.filter((g) => !permitidas.includes(g.slug))
      if (faltantes.length) throw new Error(`Agrega a vercel.json (rewrite de /guias): ${faltantes.map((g) => g.slug).join(', ')}`)
      await mkdir(path.join(dir, 'guias'), { recursive: true })
      await writeFile(path.join(dir, 'precios.html'), htmlGuia(PRECIOS, { whatsapp: env.VITE_WHATSAPP_CONTACTO }))
      for (const guia of GUIAS) {
        await writeFile(path.join(dir, 'guias', `${guia.slug}.html`), htmlGuia(guia, { whatsapp: env.VITE_WHATSAPP_CONTACTO }))
      }
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), versionPublicada(), seoPublicado(loadEnv(mode, process.cwd(), 'VITE_'))],
  define: {
    __VERSION_APP__: JSON.stringify(VERSION_APP),
  },
  build: {
    rollupOptions: {
      output: {
        // React/Supabase/React Query casi no cambian entre deploys — en su
        // propio chunk, el navegador los deja en caché entre visitas en vez
        // de volver a bajarlos cada vez que se sube código nuevo.
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (/react-router-dom|\/react\/|\/react-dom\//.test(id)) return 'vendor-react'
          if (id.includes('@supabase/supabase-js')) return 'vendor-supabase'
          if (id.includes('@tanstack/react-query')) return 'vendor-query'
        },
      },
    },
  },
}))
