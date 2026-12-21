// Contenido del inicio para buscadores e IA, armado en el build (ver
// vite.config.js) desde los mismos datos que muestra la página: planes y
// preguntas. Así un cambio de precio o de respuesta se publica igual en los
// dos lados, sin copiar textos a mano.
import { PLANES, PRECIO_DESDE } from '../src/pages/Home/data/planes.js'
import { PREGUNTAS_FRECUENTES, PREGUNTAS_FUNCIONES } from '../src/pages/Home/data/preguntas.js'
import { envolverRespaldo, formatoClp, scriptJsonLd } from '../api/_lib/seo.js'
import { escaparHtml } from '../api/_lib/texto.js'
import { GUIAS } from './guias.js'

const ORIGEN = 'https://bookingbarber.cl'
const INSTAGRAM = 'https://www.instagram.com/booking.barber.cl/'

const RESUMEN =
  'Booking Barber es un sistema de reservas online para barberías en Chile. Cada barbería tiene su propia página con servicios, precios, horarios y barberos, y sus clientes reservan desde el celular en menos de un minuto, sin crear cuenta ni instalar nada. El dueño y cada barbero ven sus reservas en un panel.'

const FUNCIONES = [
  'Página propia para tu barbería, con tu color y tu tipografía',
  'Reservas online sin agendar por WhatsApp: el cliente elige servicio, barbero y hora',
  'Panel para el dueño y un panel propio para cada barbero',
  'Horarios, días libres y excepciones por barbero; nunca dos reservas a la misma hora',
  'Precios y ofertas que cambias tú mismo y se publican al momento',
  'Registro de clientes que llegan sin reserva',
  'Tarjeta de sellos para premiar a los clientes que vuelven, con Google Wallet (plan Estudio)',
]

const PREGUNTAS = [...PREGUNTAS_FUNCIONES, ...PREGUNTAS_FRECUENTES]

function lista(items) {
  return `<ul>${items.map((t) => `<li>${escaparHtml(t)}</li>`).join('')}</ul>`
}

export function htmlInicio({ whatsapp } = {}) {
  const planes = PLANES.map(
    (p) =>
      `<h3>Plan ${escaparHtml(p.nombre)}: ${formatoClp(p.precio)} al mes</h3><p>${escaparHtml(p.subtitulo)}</p>${lista(p.funciones)}`
  ).join('')
  const preguntas = PREGUNTAS.map(
    (q) => `<h3>${escaparHtml(q.pregunta)}</h3><p>${escaparHtml(q.respuesta)}</p>`
  ).join('')
  const contacto = whatsapp
    ? `<p><a href="https://wa.me/${escaparHtml(whatsapp.replace(/\D/g, ''))}">Escríbenos por WhatsApp para tener tu página</a></p>`
    : ''

  return envolverRespaldo(
    [
      '<h1>Booking Barber: reservas online para barberías en Chile</h1>',
      '<p>Deja de agendar por chat. Manda un link: tu cliente elige servicio, barbero y hora en menos de un minuto, sin cuenta y sin app. Tú lo ves todo en tu panel.</p>',
      `<p>${escaparHtml(RESUMEN)}</p>`,
      '<h2>Qué incluye</h2>',
      lista(FUNCIONES),
      `<h2>Planes y precios</h2><p>Un pago mensual fijo desde ${formatoClp(PRECIO_DESDE)}. Sin letra chica.</p>`,
      planes,
      '<h2>Preguntas frecuentes</h2>',
      preguntas,
      contacto,
    ].join('\n')
  )
}

// Ficha del software con sus planes: la usan el inicio y /precios.
export function nodoAplicacion() {
  return {
    '@type': 'SoftwareApplication',
    name: 'Booking Barber',
    url: `${ORIGEN}/`,
    description: RESUMEN,
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'Sistema de reservas y agenda online para barberías',
    operatingSystem: 'Web, Android, iOS',
    inLanguage: 'es-CL',
    areaServed: { '@type': 'Country', name: 'Chile' },
    featureList: FUNCIONES,
    publisher: { '@id': `${ORIGEN}/#organizacion` },
    offers: PLANES.map((p) => ({
      '@type': 'Offer',
      name: `Plan ${p.nombre}`,
      description: `${p.subtitulo} ${p.funciones.join(', ')}.`,
      price: String(p.precio),
      priceCurrency: 'CLP',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: String(p.precio),
        priceCurrency: 'CLP',
        billingDuration: 'P1M',
        unitText: 'mes',
      },
    })),
  }
}

export function jsonLdInicio() {
  return scriptJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${ORIGEN}/#organizacion`,
        name: 'Booking Barber',
        url: `${ORIGEN}/`,
        logo: `${ORIGEN}/icon-512.png`,
        areaServed: { '@type': 'Country', name: 'Chile' },
        // Une el sitio con su Instagram para que buscadores e IA no lo
        // confundan con apps de nombre parecido.
        sameAs: [INSTAGRAM],
      },
      {
        '@type': 'WebSite',
        name: 'Booking Barber',
        url: `${ORIGEN}/`,
        inLanguage: 'es-CL',
        publisher: { '@id': `${ORIGEN}/#organizacion` },
      },
      nodoAplicacion(),
      {
        '@type': 'FAQPage',
        mainEntity: PREGUNTAS.map((q) => ({
          '@type': 'Question',
          name: q.pregunta,
          acceptedAnswer: { '@type': 'Answer', text: q.respuesta },
        })),
      },
    ],
  })
}

// Ficha en texto plano para asistentes de IA (convención /llms.txt).
export function llmsTxt() {
  const planes = PLANES.map(
    (p) => `- Plan ${p.nombre}: ${formatoClp(p.precio)} CLP al mes. ${p.subtitulo} Incluye: ${p.funciones.join(', ')}.`
  ).join('\n')
  const preguntas = PREGUNTAS.map((q) => `- ${q.pregunta} ${q.respuesta}`).join('\n')
  return `# Booking Barber

> ${RESUMEN}

Sitio: ${ORIGEN}/
Instagram: ${INSTAGRAM}
País: Chile. Idioma: español.
No confundir con apps de nombre parecido ("Barber Booking" u otras): Booking Barber es el sitio ${ORIGEN}.

## Para quién es
Barberías chilenas, desde un barbero hasta equipos de 10, que hoy agendan por WhatsApp o Instagram y quieren que sus clientes reserven solos.

## Funciones
${FUNCIONES.map((f) => `- ${f}`).join('\n')}

## Planes y precios
Pago mensual fijo desde ${formatoClp(PRECIO_DESDE)} CLP. Detalle: ${ORIGEN}/precios
${planes}
- Precio final, sin costos adicionales. Sin comisión por reserva.
- Pago mensual por transferencia, en la misma fecha en que se activó la barbería. Sin contrato ni permanencia mínima: cada pago cubre un mes.
- Si no se renueva, la página se pausa y no se borra nada.
- Todavía no incluye: recordatorios automáticos al cliente, cobro de abonos en línea, emisión de boletas ni plan gratuito o de prueba.

## Preguntas frecuentes
${preguntas}

## Cómo funciona para el cliente
Cada barbería tiene su link (${ORIGEN}/nombre-de-la-barberia). El cliente elige servicio, barbero y hora, deja su nombre y teléfono, y la reserva llega al panel de la barbería.

## Guías para dueños de barberías
${GUIAS.map((g) => `- [${g.titulo}](${ORIGEN}/guias/${g.slug}): ${g.descripcion}`).join('\n')}
`
}
