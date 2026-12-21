// Edge Function: meta
// ============================================================================
// El proyecto es una SPA de Vite: el mismo HTML base (app.html) se sirve
// para todas las rutas, y muchos rastreadores (WhatsApp, Facebook, ChatGPT,
// Perplexity, Claude...) NO ejecutan JavaScript. Para ellos y para los
// buscadores (ver el `has` de User-Agent en vercel.json; un navegador real
// nunca llega hasta acá) esta función sirve ese mismo app.html con:
// - título, descripción y etiquetas de vista previa propias de la página;
// - en barberías, una ficha de negocio local (JSON-LD) y su contenido
//   (servicios, precios, horario) como texto, dentro de #root.
// La app sigue ahí: Googlebot la ejecuta y React reemplaza ese texto por la
// página real, que muestra lo mismo.
//
// Puente por la limitación de SPA de Vite — ver BITACORA_PROYECTO.md: migrar
// a Next.js resolvería esto de forma nativa (junto con SEO real y
// middleware de redirección de barberías inactivas).
//
// Deliberadamente NO reemplaza el filtro de vercel.json: aunque el ruteo ya
// solo manda acá a User-Agents conocidos, esta función vuelve a chequear
// por las suyas y, si por lo que sea el User-Agent no matchea ningún
// rastreador conocido, sirve la SPA real en vez de este HTML mínimo — nunca
// al revés (un navegador real viendo esto sería una página en blanco).
//
// EXCEPCIÓN: la home ("/") nunca llega hasta acá — Vercel sirve el
// `index.html` estático directo desde su CDN para esa ruta exacta, antes de
// evaluar cualquier rewrite (comprobado en vivo, ni con `has` de por medio).
// No es un problema porque el home no tiene contenido dinámico: sus
// etiquetas están fijas y duplicadas a mano en index.html, IDÉNTICAS a
// `metaGenerico()` acá abajo — si se cambia una, hay que cambiar la otra.
import { buscarBarberiaPorSlug, buscarTarjetaPorToken } from './_lib/supabase.js'
import { ESTILO_RESPALDO, seoBarberia } from './_lib/seo.js'
import { clasificarRuta } from './_lib/rutas.js'
import { escaparHtml, truncar } from './_lib/texto.js'
import { BARBERIA_DEMO } from './_lib/demo.js'

// Runtime Node.js (no 'edge'): un rewrite de vercel.json hacia una Edge
// Function se pierde en silencio y cae al fallback de la SPA sin ningún
// error visible — comprobado en vivo (ver BITACORA_PROYECTO.md). Con
// runtime Node, el mismo rewrite sí invoca la función — pero con la firma
// clásica de Vercel (`req, res` al estilo Node, no `Request`/`Response` web
// estándar): `req.headers` es un objeto plano, no un `Headers` con `.get()`.

// Debe calzar con el `has` de vercel.json.
const RASTREADORES =
  /facebookexternalhit|Facebot|WhatsApp|Twitterbot|LinkedInBot|TelegramBot|Slackbot|Discordbot|Pinterest|Googlebot|Google-InspectionTool|Bingbot|Applebot|DuckDuckBot|YandexBot|SkypeUriPreview|vkShare|redditbot|GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-User|Claude-SearchBot|PerplexityBot|Perplexity-User|Amazonbot/i

const SITIO = 'bookingbarber.cl'
const TITULO_HOME = 'Booking Barber | Reservas online para barberías en Chile'
const DESCRIPCION_HOME =
  'Agenda online para tu barbería desde $6.000 al mes: página propia, reservas sin WhatsApp y horarios por barbero. Tus clientes reservan sin instalar nada.'

function metaGenerico(origen, noindex) {
  return {
    titulo: TITULO_HOME,
    descripcion: DESCRIPCION_HOME,
    url: `${origen}/`,
    imagen: `${origen}/og-inicio.jpg?v=2`,
    alt: 'Booking Barber, reservas online para barberías chilenas',
    noindex,
  }
}

function descripcionDesdeDatos(datos) {
  const lugar = datos.direccion ? ` (${datos.direccion})` : ''
  return `Reserva tu hora en ${datos.nombre}${lugar} en segundos: elige servicio, barbero y horario. Reservas online con Booking Barber.`
}

function metaBarberia(origen, slug, datos) {
  return {
    titulo: truncar(`${datos.nombre}: reserva tu hora online | Booking Barber`, 60),
    descripcion: truncar(descripcionDesdeDatos(datos), 155),
    url: `${origen}/${slug}`,
    imagen: `${origen}/api/og?slug=${encodeURIComponent(slug)}`,
    alt: `${datos.nombre} en Booking Barber`,
    noindex: false,
  }
}

// Sin nombre del cliente ni sellos: la vista previa se reenvía y queda en
// caché. noindex igual que el resto de rutas privadas.
function metaTarjeta(origen, token, datos) {
  return {
    titulo: truncar(`Tarjeta de fidelización · ${datos.nombre}`, 70),
    descripcion: truncar(
      `Junta ${datos.sellos_meta} sellos en ${datos.nombre} y gana ${datos.premio.toLowerCase()}. Revisa tus sellos y reserva tu próxima hora.`,
      155
    ),
    url: `${origen}/tarjeta/${token}`,
    imagen: `${origen}/api/og?slug=${encodeURIComponent(datos.slug)}&tarjeta=1&sellos=${datos.sellos_meta}`,
    alt: `Tarjeta de fidelización de ${datos.nombre}`,
    noindex: true,
  }
}

function etiquetasHead({ titulo, descripcion, url, imagen, alt, noindex }) {
  const t = escaparHtml(titulo)
  const d = escaparHtml(descripcion)
  const u = escaparHtml(url)
  const img = escaparHtml(imagen)
  const a = escaparHtml(alt)

  return `<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${u}">
${noindex ? '<meta name="robots" content="noindex, nofollow">' : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITIO}">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${u}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${a}">
<meta property="og:locale" content="es_CL">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${t}">
<meta name="twitter:description" content="${d}">
<meta name="twitter:image" content="${img}">`
}

// Sin app.html disponible (no debería pasar): HTML mínimo, que igual sirve
// para la vista previa de los links.
function htmlMinimo(meta, extra) {
  return `<!doctype html>
<html lang="es-CL">
<head>
<meta charset="UTF-8">
${etiquetasHead(meta)}
<meta name="theme-color" content="#1c1b19">
${extra.head}
</head>
<body>${extra.cuerpo}</body>
</html>`
}

// app.html trae las etiquetas genéricas del inicio: se quitan y se ponen
// las de esta página.
function completarShell(shell, meta, extra) {
  const limpio = shell
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="(description|robots)"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<meta\s+(property="og:|name="twitter:)[^>]*>\s*/gi, '')
  if (!limpio.includes('</head>') || !limpio.includes('<div id="root"></div>')) return null
  return limpio
    .replace('</head>', () => `${etiquetasHead(meta)}\n${extra.head}\n</head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${extra.cuerpo}</div>`)
}

let shellEnCache = null

async function obtenerShell(origen) {
  if (shellEnCache) return shellEnCache
  const controlador = new AbortController()
  const temporizador = setTimeout(() => controlador.abort(), 2500)
  try {
    const respuesta = await fetch(new URL('/app.html', origen), { signal: controlador.signal })
    if (!respuesta.ok) return null
    shellEnCache = await respuesta.text()
    return shellEnCache
  } catch {
    return null
  } finally {
    clearTimeout(temporizador)
  }
}

export default async function handler(req, res) {
  // Origen solo de hosts conocidos (no de headers que pueda manipular el cliente).
  const host = req.headers.host || ''
  const origen = /^(www\.)?bookingbarber\.cl$|\.vercel\.app$/.test(host) ? `https://${host}` : 'https://bookingbarber.cl'
  const userAgent = req.headers['user-agent'] || ''
  const pathSolicitado = req.query.path || '/'

  // Defensa además del filtro de vercel.json, no en su lugar (ver comentario
  // de arriba) — nunca servir este HTML a algo que no matcheó como bot.
  if (!RASTREADORES.test(userAgent)) {
    try {
      const spa = await fetch(new URL('/app.html', origen))
      const texto = await spa.text()
      res.status(spa.status).setHeader('content-type', 'text/html; charset=utf-8')
      return res.send(texto)
    } catch {
      res.statusCode = 302
      res.setHeader('location', `${origen}/`)
      return res.end()
    }
  }

  const ruta = clasificarRuta(pathSolicitado)
  let meta
  let extra = { head: '', cuerpo: '' }

  if (ruta.tipo === 'demo') {
    meta = metaBarberia(origen, 'demo', BARBERIA_DEMO)
  } else if (ruta.tipo === 'barberia') {
    const datos = await buscarBarberiaPorSlug(ruta.slug, { completa: true })
    // Dada de baja o inexistente: noindex para que Google la saque. Si solo
    // falló la consulta, sin noindex: una caída no debe desindexar una activa.
    meta = datos ? metaBarberia(origen, ruta.slug, datos) : metaGenerico(origen, datos === false)
    if (datos) {
      const { cuerpo, jsonLd } = seoBarberia(datos, meta.url, origen)
      extra = { head: `${ESTILO_RESPALDO}\n${jsonLd}`, cuerpo }
    }
  } else if (ruta.tipo === 'tarjeta') {
    const datos = await buscarTarjetaPorToken(ruta.token)
    meta = datos ? metaTarjeta(origen, ruta.token, datos) : metaGenerico(origen, true)
  } else if (ruta.tipo === 'privado' || ruta.tipo === 'no-encontrado') {
    meta = metaGenerico(origen, true)
  } else {
    meta = metaGenerico(origen, false)
  }

  res.setHeader('content-type', 'text/html; charset=utf-8')
  // Horas, no días — si el dueño cambia nombre/eslogan/logo, la
  // previsualización se pone al día en un plazo razonable. Los
  // rastreadores igual cachean por su cuenta encima de esto.
  res.setHeader('cache-control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  const shell = await obtenerShell(origen)
  const html = (shell && completarShell(shell, meta, extra)) || htmlMinimo(meta, extra)
  return res.status(200).send(html)
}
