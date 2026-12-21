import { escaparHtml } from './texto.js'

// Contenido de respaldo para buscadores e IA que NO ejecutan JavaScript
// (ChatGPT, Perplexity, Claude...): el mismo contenido de la página, como
// HTML simple dentro de <div id="root">. React lo reemplaza al montar, así
// que una persona con JavaScript nunca lo ve (queda oculto los primeros
// segundos por CSS; si el JS no carga, aparece como página de texto).
export const ESTILO_RESPALDO = `<style>
.seo-respaldo{max-width:720px;margin:0 auto;padding:32px 20px;font-family:system-ui,sans-serif;line-height:1.55;color:#1c1b19;background:#f3eee3;animation:seo-aparecer 0s 3s both}
.seo-respaldo a{color:#8f4e2a}
@keyframes seo-aparecer{from{visibility:hidden}to{visibility:visible}}
</style>`

export function envolverRespaldo(html) {
  return `<div class="seo-respaldo">${html}</div>`
}

// JSON dentro de <script>: "</" cortaría el bloque antes de tiempo.
export function scriptJsonLd(datos) {
  const json = JSON.stringify(datos).replace(/</g, '\\u003c')
  return `<script type="application/ld+json">${json}</script>`
}

export function formatoClp(valor) {
  const n = Math.round(Number(valor) || 0)
  return '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const DIAS_SCHEMA = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const activo = (v) => v === 1 || v === true

function ofertaVigente(s) {
  if (!activo(s.oferta_activa) || s.precio_oferta == null) return false
  return !s.oferta_vence || new Date(s.oferta_vence) >= new Date()
}

// Horario de la barbería: por día, desde el primer barbero que abre hasta
// el último que cierra.
function horarioPorDia(barberos) {
  const dias = new Map()
  for (const b of barberos) {
    for (const h of b.horarios_disponibles ?? []) {
      if (!activo(h.activo) || h.dia_semana == null || !h.hora_inicio || !h.hora_fin) continue
      const inicio = String(h.hora_inicio).slice(0, 5)
      const fin = String(h.hora_fin).slice(0, 5)
      const actual = dias.get(h.dia_semana)
      dias.set(h.dia_semana, {
        inicio: actual && actual.inicio < inicio ? actual.inicio : inicio,
        fin: actual && actual.fin > fin ? actual.fin : fin,
      })
    }
  }
  // Lunes primero, domingo al final.
  return [1, 2, 3, 4, 5, 6, 0].filter((d) => dias.has(d)).map((d) => ({ dia: d, ...dias.get(d) }))
}

// Página de una barbería: texto legible + ficha de negocio local.
export function seoBarberia(datos, url, origen) {
  const servicios = (datos.servicios ?? []).filter((s) => activo(s.activo))
  const barberos = (datos.barberos ?? []).filter((b) => activo(b.activo))
  const horario = horarioPorDia(barberos)
  const precio = (s) => (ofertaVigente(s) ? s.precio_oferta : s.precio_clp)
  const nombre = escaparHtml(datos.nombre)

  const partes = [
    `<p>Reservas online con <a href="${origen}/">Booking Barber</a></p>`,
    `<h1>${nombre}</h1>`,
    datos.eslogan ? `<p>${escaparHtml(datos.eslogan)}</p>` : '',
    datos.direccion ? `<p>Dirección: ${escaparHtml(datos.direccion)}</p>` : '',
    `<p>Reserva tu hora en ${nombre} en menos de un minuto: eliges servicio, barbero y horario, sin crear cuenta ni instalar nada.</p>`,
    `<p><a href="${escaparHtml(url)}">Reservar hora en ${nombre}</a></p>`,
    datos.descripcion ? `<p>${escaparHtml(datos.descripcion)}</p>` : '',
  ]
  if (servicios.length) {
    partes.push(
      '<h2>Servicios y precios</h2><ul>' +
        servicios
          .map((s) => `<li>${escaparHtml(s.nombre)}: ${formatoClp(precio(s))}${s.duracion_minutos ? ` (${s.duracion_minutos} min)` : ''}</li>`)
          .join('') +
        '</ul>'
    )
  }
  if (barberos.length) {
    partes.push(`<h2>Barberos</h2><ul>${barberos.map((b) => `<li>${escaparHtml(b.nombre)}</li>`).join('')}</ul>`)
  }
  if (horario.length) {
    partes.push(`<h2>Horario</h2><ul>${horario.map((h) => `<li>${DIAS[h.dia]}: ${h.inicio} a ${h.fin}</li>`).join('')}</ul>`)
  }

  const precios = servicios.map(precio).filter((p) => Number(p) > 0)
  const ficha = {
    '@context': 'https://schema.org',
    '@type': 'HairSalon',
    name: datos.nombre,
    url,
    image: datos.logo_url || `${origen}/og-inicio.jpg`,
    ...(datos.direccion && { address: { '@type': 'PostalAddress', streetAddress: datos.direccion, addressCountry: 'CL' } }),
    ...(datos.telefono_whatsapp && { telephone: datos.telefono_whatsapp }),
    ...(datos.eslogan && { slogan: datos.eslogan }),
    ...(precios.length && {
      priceRange: `${formatoClp(Math.min(...precios))} - ${formatoClp(Math.max(...precios))}`,
      currenciesAccepted: 'CLP',
    }),
    ...(horario.length && {
      openingHoursSpecification: horario.map((h) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: `https://schema.org/${DIAS_SCHEMA[h.dia]}`,
        opens: h.inicio,
        closes: h.fin,
      })),
    }),
    ...(servicios.length && {
      makesOffer: servicios.map((s) => ({
        '@type': 'Offer',
        price: String(precio(s)),
        priceCurrency: 'CLP',
        itemOffered: { '@type': 'Service', name: s.nombre },
      })),
    }),
    potentialAction: { '@type': 'ReserveAction', target: url, name: `Reservar hora en ${datos.nombre}` },
  }

  return { cuerpo: envolverRespaldo(partes.filter(Boolean).join('\n')), jsonLd: scriptJsonLd(ficha) }
}
