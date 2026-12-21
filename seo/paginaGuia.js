// Arma cada guía (y /precios, ver seo/precios.js) como una página HTML
// completa y estática (sin React ni JS): carga al instante y buscadores e IA
// la leen entera. Estilos propios en línea con la paleta y tipografías de la
// landing.
import { PRECIO_DESDE } from '../src/pages/Home/data/planes.js'
import { formatoClp, scriptJsonLd } from '../api/_lib/seo.js'
import { escaparHtml } from '../api/_lib/texto.js'
import { GUIAS } from './guias.js'
import { nodoAplicacion } from './inicio.js'

const ORIGEN = 'https://bookingbarber.cl'
const IMAGEN = `${ORIGEN}/og-inicio.jpg?v=2`

const FORMATO_FECHA = new Intl.DateTimeFormat('es-CL', { month: 'long', year: 'numeric', timeZone: 'UTC' })

const ESTILOS = `<style>
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#f2ede3;color:#3a3532;font:400 17px/1.7 "DM Sans",ui-sans-serif,system-ui,sans-serif}
a{color:#7a4425}
a:focus-visible{outline:2px solid #a0582f;outline-offset:3px}
.cabecera,.pie,main{max-width:760px;margin:0 auto;padding:0 clamp(20px,5vw,32px)}
.cabecera{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-top:20px;padding-bottom:20px}
.marca{font:italic 400 24px/1 "DM Serif Display",ui-serif,Georgia,serif;color:#1e1c1b;text-decoration:none;letter-spacing:-.01em}
.pildora{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border:1.5px solid #1e1c1b;border-radius:999px;color:#1e1c1b;font-weight:600;font-size:15px;text-decoration:none}
.etiqueta{margin:40px 0 0;color:#7a4425;font-size:13px;font-weight:600;letter-spacing:.14em;text-transform:uppercase}
h1,h2,h3{color:#1e1c1b;font-family:"DM Serif Display",ui-serif,Georgia,serif;font-weight:400;letter-spacing:-.01em}
h1{margin:12px 0 0;font-size:clamp(32px,6vw,46px);line-height:1.1}
h2{margin:48px 0 0;font-size:clamp(25px,4.4vw,31px);line-height:1.2}
h3{margin:28px 0 0;font-size:21px;line-height:1.3}
.datos{margin:16px 0 0;color:#5e5650;font-size:14px}
.entrada{margin:28px 0 0;font-size:19px;color:#1e1c1b}
p{margin:14px 0 0}
ul,ol{margin:16px 0 0;padding-left:22px}
li{margin:8px 0 0;padding-left:4px}
li::marker{color:#a0582f;font-weight:600}
.llamado{margin:56px 0 0;padding:32px clamp(22px,5vw,36px);border-radius:20px;background:#1e1c1b;color:#e8e2d7}
.llamado h2{margin:0;color:#f2ede3}
.llamado p{margin:12px 0 0}
.llamado .precio{color:#d08a5e}
.acciones{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}
.boton{display:inline-flex;align-items:center;min-height:48px;padding:0 24px;border-radius:999px;background:#a0582f;color:#fff;font-weight:600;text-decoration:none}
.boton.secundario{background:transparent;border:1.5px solid #a59c90;color:#f2ede3}
.otras{margin:56px 0 0;padding-top:32px;border-top:1px solid #d9d0c2}
.otras h2{margin:0;font-size:24px}
.otras ul{list-style:none;padding:0}
.otras li{padding:0}
.otras a{display:inline-block;padding:6px 0;font-weight:500}
.pie{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-top:64px;padding-top:24px;padding-bottom:32px;border-top:1px solid #d9d0c2;color:#5e5650;font-size:13px}
.pie a{color:inherit}
</style>`

function lista(items, ordenada = false) {
  const etiqueta = ordenada ? 'ol' : 'ul'
  return `<${etiqueta}>${items.map((t) => `<li>${escaparHtml(t)}</li>`).join('')}</${etiqueta}>`
}

function seccion(s) {
  return [
    `<h2>${escaparHtml(s.titulo)}</h2>`,
    ...(s.parrafos ?? []).map((p) => `<p>${escaparHtml(p)}</p>`),
    s.lista ? lista(s.lista) : '',
    s.pasos ? lista(s.pasos, true) : '',
  ].join('\n')
}

function minutosDeLectura(guia) {
  const texto = [
    guia.entrada,
    ...guia.secciones.flatMap((s) => [s.titulo, ...(s.parrafos ?? []), ...(s.lista ?? []), ...(s.pasos ?? [])]),
    ...guia.preguntas.flatMap((q) => [q.pregunta, q.respuesta]),
  ].join(' ')
  return Math.max(1, Math.round(texto.split(/\s+/).length / 200))
}

function jsonLd(guia, url) {
  // /precios no es un artículo: lleva la ficha del software con sus planes.
  const principal = guia.ruta
    ? [{ '@type': 'WebPage', name: guia.titulo, description: guia.descripcion, url, inLanguage: 'es-CL', dateModified: guia.actualizada }, nodoAplicacion()]
    : [
        {
          '@type': 'Article',
          headline: guia.titulo,
          description: guia.descripcion,
          image: IMAGEN,
          datePublished: guia.actualizada,
          dateModified: guia.actualizada,
          inLanguage: 'es-CL',
          mainEntityOfPage: url,
          author: { '@type': 'Organization', name: 'Booking Barber', url: `${ORIGEN}/` },
          publisher: { '@type': 'Organization', name: 'Booking Barber', url: `${ORIGEN}/`, logo: `${ORIGEN}/icon-512.png` },
        },
      ]

  return scriptJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      ...principal,
      {
        '@type': 'FAQPage',
        mainEntity: guia.preguntas.map((q) => ({
          '@type': 'Question',
          name: q.pregunta,
          acceptedAnswer: { '@type': 'Answer', text: q.respuesta },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Booking Barber', item: `${ORIGEN}/` },
          { '@type': 'ListItem', position: 2, name: guia.titulo, item: url },
        ],
      },
    ],
  })
}

export function urlGuia(slug) {
  return `${ORIGEN}/guias/${slug}`
}

export function htmlGuia(guia, { whatsapp } = {}) {
  const url = guia.ruta ? `${ORIGEN}${guia.ruta}` : urlGuia(guia.slug)
  const desde = `Desde ${formatoClp(PRECIO_DESDE)} al mes.`
  const precio = guia.ruta === '/precios' ? desde : `<a class="precio" href="/precios">${desde}</a>`
  const titulo = escaparHtml(guia.tituloSeo)
  const descripcion = escaparHtml(guia.descripcion)
  const fecha = FORMATO_FECHA.format(new Date(`${guia.actualizada}T12:00:00Z`))
  const numero = whatsapp ? whatsapp.replace(/\D/g, '') : ''
  const contacto = numero
    ? `<a class="boton secundario" href="https://wa.me/${numero}?text=${encodeURIComponent('Hola, quiero información sobre bookingbarber.cl para mi barbería')}">Escríbenos por WhatsApp</a>`
    : ''
  const otras = GUIAS.filter((g) => g !== guia)
    .map((g) => `<li><a href="/guias/${g.slug}">${escaparHtml(g.titulo)}</a></li>`)
    .join('')

  return `<!doctype html>
<html lang="es-CL">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${titulo}</title>
<meta name="description" content="${descripcion}">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/x-icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#f2ede3">
<meta property="og:type" content="article">
<meta property="og:site_name" content="bookingbarber.cl">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${descripcion}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${IMAGEN}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="es_CL">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${titulo}">
<meta name="twitter:description" content="${descripcion}">
<meta name="twitter:image" content="${IMAGEN}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@400..700&display=swap">
${ESTILOS}
${jsonLd(guia, url)}
</head>
<body>
<header class="cabecera">
<a class="marca" href="/">bookingbarber.cl</a>
<a class="pildora" href="/#planes">Ver planes</a>
</header>
<main>
<article>
<p class="etiqueta">${escaparHtml(guia.etiqueta ?? 'Guía para barberías')}</p>
<h1>${escaparHtml(guia.titulo)}</h1>
<p class="datos">Actualizada en ${fecha} · ${minutosDeLectura(guia)} min de lectura</p>
<p class="entrada">${escaparHtml(guia.entrada)}</p>
${guia.secciones.map(seccion).join('\n')}
<h2>Preguntas frecuentes</h2>
${guia.preguntas.map((q) => `<h3>${escaparHtml(q.pregunta)}</h3>\n<p>${escaparHtml(q.respuesta)}</p>`).join('\n')}
<section class="llamado">
<h2>Reservas online para tu barbería</h2>
<p>Booking Barber te da tu propia página con reservas, un panel para cada barbero y tarjeta de sellos. Tus clientes reservan sin instalar nada. ${precio}</p>
<div class="acciones"><a class="boton" href="/">Conoce Booking Barber</a>${contacto}</div>
</section>
</article>
<nav class="otras" aria-label="Guías">
<h2>${guia.ruta ? 'Guías para barberías' : 'Otras guías'}</h2>
<ul>${otras}</ul>
</nav>
</main>
<footer class="pie">
<a href="/">bookingbarber.cl</a>
<span>Un proyecto de Emia Studios</span>
</footer>
</body>
</html>
`
}
