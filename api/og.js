// Edge Function: og
// ============================================================================
// Genera la imagen de previsualización (1200x630) con @vercel/og — sin slug,
// la genérica de la plataforma; con `?slug=`, la de esa barbería (su logo +
// nombre). Reutiliza los tokens de color/tipografía reales del proyecto
// (src/index.css) en vez de definir una paleta aparte para esta imagen.
//
// Runtime 'edge' acá SÍ, a diferencia de api/meta.js: esta función nunca es
// destino de un rewrite (el `og:image` de los metadatos apunta a su URL
// directa, /api/og, que cualquiera pide tal cual) — el problema de rewrites
// con Edge Functions no aplica. Además `@vercel/og` lo necesita de verdad:
// probado en runtime Node, su WASM (resvg) falla al cargar
// (`ERR_MODULE_NOT_FOUND` sobre un paquete interno 'wbg') — ver
// BITACORA_PROYECTO.md.
//
// SIN JSX a propósito, aunque `@vercel/og` normalmente se usa con JSX: un
// archivo `.jsx` bajo /api NO se reconoce como función (Vercel lo ignora en
// silencio, sin error — mismo hallazgo, ver BITACORA_PROYECTO.md). JSX no es
// más que azúcar sintáctico sobre `{ type, props }` — `h()` de acá abajo
// arma exactamente ese mismo árbol a mano, sin depender de que ningún paso
// de build transpile este archivo.
import { ImageResponse } from '@vercel/og'
import { buscarBarberiaPorSlug } from './_lib/supabase.js'
import { BARBERIA_DEMO } from './_lib/demo.js'
import { quitarEmojis } from './_lib/texto.js'
import { esClaro, hexValido, legibleSobre } from './_lib/color.js'

export const config = { runtime: 'edge' }

const ANCHO = 1200
const ALTO = 630

// Sin personalización se usan los colores de la plataforma; con ella, los
// mismos que ve el cliente en el encabezado de la página de la barbería
// (`color_header`, o negro si no eligió uno) y su color de marca.
const FONDO_DEFECTO = '#1c1b19' // --color-negro-barbero
const MARCA_DEFECTO = '#a85c32' // --color-cobre

function paleta(datos) {
  const fondo = hexValido(datos?.color_header) || FONDO_DEFECTO
  const marca = hexValido(datos?.color_primario) || MARCA_DEFECTO
  const claro = esClaro(fondo)
  return {
    fondo,
    texto: claro ? '#1c1b19' : '#f3eee3',
    tenue: claro ? 'rgba(28,27,25,0.6)' : 'rgba(243,238,227,0.6)',
    // El color de marca tal cual puede no leerse sobre el fondo (ej. azul
    // sobre azul oscuro): se aclara u oscurece lo justo.
    acento: legibleSobre(marca, fondo),
  }
}

function h(type, props, ...children) {
  return { type, props: { ...props, children: children.length <= 1 ? children[0] : children } }
}

function tamanoNombre(nombre) {
  if (nombre.length <= 20) return 84
  if (nombre.length <= 32) return 64
  if (nombre.length <= 46) return 50
  return 38
}

function marca(colores) {
  return h(
    'div',
    { style: { display: 'flex', alignItems: 'center', gap: 10 } },
    h('div', { style: { display: 'flex', width: 8, height: 8, borderRadius: 999, background: colores.acento } }),
    h(
      'div',
      { style: { display: 'flex', fontSize: 22, letterSpacing: 3, textTransform: 'uppercase', color: colores.tenue } },
      'bookingbarber.cl'
    )
  )
}

// Misma tijera que el sello marcado de la tarjeta real
// (src/components/fidelidad/TarjetaSellos.jsx).
function tijera(color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.6 7.6 20 18M8.6 16.4 20 6"/></g></svg>`
  return `data:image/svg+xml;base64,${btoa(svg)}`
}

// Fila de sellos como en la tarjeta real, leída de izquierda a derecha: el
// primero marcado (con la tijera) como ejemplo y el resto numerados. Nunca
// muestra los sellos reales de un cliente.
function filaSellos(cantidad, colores) {
  const circulos = Array.from({ length: cantidad }, (_, i) =>
    i === 0
      ? h(
          'div',
          {
            style: {
              display: 'flex',
              width: 56,
              height: 56,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 999,
              background: colores.acento,
            },
          },
          h('img', { src: tijera(colores.fondo), width: 28, height: 28 })
        )
      : h(
          'div',
          {
            style: {
              display: 'flex',
              width: 56,
              height: 56,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 999,
              border: `2px solid ${colores.tenue}`,
              color: colores.tenue,
              fontSize: 22,
            },
          },
          String(i + 1)
        )
  )
  return h('div', { style: { display: 'flex', gap: 16, marginTop: 40 } }, ...circulos)
}

function lienzo({ nombre, descripcion, logoUrl, colores, etiqueta, sellos }) {
  const hijosFila = []

  if (logoUrl) {
    hijosFila.push(
      h(
        'div',
        {
          style: {
            display: 'flex',
            width: 140,
            height: 140,
            flexShrink: 0,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 20,
            background: '#f3eee3',
            overflow: 'hidden',
          },
        },
        h('img', { src: logoUrl, width: 140, height: 140, style: { objectFit: 'contain' } })
      )
    )
  }

  const anchoColumna = logoUrl ? 860 : 1000

  const hijosTexto = [
    h(
      'div',
      {
        style: {
          display: 'flex',
          width: '100%',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          fontSize: tamanoNombre(nombre),
          fontWeight: 600,
          lineHeight: 1.15,
          color: colores.texto,
        },
      },
      nombre
    ),
  ]
  if (etiqueta) {
    hijosTexto.push(
      h(
        'div',
        { style: { display: 'flex', marginTop: 22 } },
        h(
          'div',
          {
            style: {
              display: 'flex',
              padding: '8px 22px',
              borderRadius: 999,
              background: colores.acento,
              color: colores.fondo,
              fontSize: 28,
              fontWeight: 600,
            },
          },
          etiqueta
        )
      )
    )
  } else if (descripcion) {
    hijosTexto.push(
      h(
        'div',
        {
          style: {
            display: 'flex',
            width: '100%',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            marginTop: 22,
            fontSize: 30,
            fontWeight: 400,
            color: colores.acento,
          },
        },
        descripcion
      )
    )
  }
  hijosFila.push(
    h('div', { style: { display: 'flex', flexDirection: 'column', width: anchoColumna } }, ...hijosTexto)
  )

  const arriba = [h('div', { style: { display: 'flex', width: '100%', alignItems: 'center', gap: 32 } }, ...hijosFila)]
  if (sellos) arriba.push(filaSellos(sellos, colores))

  return h(
    'div',
    {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        width: '100%',
        height: '100%',
        padding: '72px',
        background: colores.fondo,
        fontFamily: 'Fraunces',
      },
    },
    h('div', { style: { display: 'flex', flexDirection: 'column' } }, ...arriba),
    marca(colores),
    h('div', {
      style: { display: 'flex', position: 'absolute', left: 0, right: 0, bottom: 0, height: 14, background: colores.acento },
    })
  )
}

async function cargarFuentes() {
  const [regular, semibold] = await Promise.all([
    fetch(new URL('./_lib/fonts/Fraunces-Regular.ttf', import.meta.url)).then((r) => r.arrayBuffer()),
    fetch(new URL('./_lib/fonts/Fraunces-SemiBold.ttf', import.meta.url)).then((r) => r.arrayBuffer()),
  ])
  return [
    { name: 'Fraunces', data: regular, weight: 400, style: 'normal' },
    { name: 'Fraunces', data: semibold, weight: 600, style: 'normal' },
  ]
}

export default async function handler(request) {
  const url = new URL(request.url)
  const slug = url.searchParams.get('slug')
  const esTarjeta = url.searchParams.get('tarjeta') === '1'

  let nombre = 'Booking Barber'
  let descripcion = 'Reservas online para barberías chilenas'
  let logoUrl = null
  let colores = paleta(null)
  const etiqueta = esTarjeta ? 'Tarjeta de fidelización' : null
  // Solo para la fila de sellos de la tarjeta; acotado para no generar
  // variantes sin límite de la misma imagen.
  const sellosPedidos = Number.parseInt(url.searchParams.get('sellos'), 10)
  const sellos = esTarjeta && sellosPedidos >= 3 ? Math.min(sellosPedidos, 12) : 0

  if (slug === 'demo') {
    nombre = BARBERIA_DEMO.nombre
    descripcion = BARBERIA_DEMO.eslogan
  } else if (slug) {
    const datos = await buscarBarberiaPorSlug(slug)
    if (datos) {
      nombre = datos.nombre
      descripcion = datos.eslogan || datos.direccion || 'Reserva tu hora online'
      colores = paleta(datos)
      // Solo logos del Storage propio: el servidor no descarga URLs arbitrarias.
      const prefijoStorage = `${process.env.SUPABASE_URL}/storage/v1/object/public/imagenes-barberias/`
      logoUrl = datos.logo_url?.startsWith(prefijoStorage) ? datos.logo_url : null
    } else {
      // Un `slug` que no existe (o una barbería inactiva) no debe forzar un
      // render completo (fuente + WASM) por cada valor distinto que alguien
      // pruebe — eso es una forma barata de hacer gastar cómputo sin límite
      // variando el slug en la URL. Redirige a la imagen genérica, que sí
      // converge en una sola URL cacheada fuerte.
      return Response.redirect(`${url.origin}/og-inicio.jpg`, 302)
    }
  }

  nombre = quitarEmojis(nombre) || 'Booking Barber'
  descripcion = quitarEmojis(descripcion)

  const fonts = await cargarFuentes()
  const cabeceras = {
    // Horas, no días: si el dueño cambia su logo o nombre, la
    // previsualización se pone al día en un plazo razonable.
    'cache-control': 'public, s-maxage=10800, stale-while-revalidate=86400',
  }

  try {
    return new ImageResponse(lienzo({ nombre, descripcion, logoUrl, colores, etiqueta, sellos }), {
      width: ANCHO,
      height: ALTO,
      fonts,
      headers: cabeceras,
    })
  } catch {
    // El logo puede ser una URL rota, un formato que Satori no soporta, o no
    // cargar a tiempo — nunca dejar caer la imagen entera por eso: se
    // reintenta sin logo, solo tipografía.
    return new ImageResponse(lienzo({ nombre, descripcion, logoUrl: null, colores, etiqueta, sellos }), {
      width: ANCHO,
      height: ALTO,
      fonts,
      headers: cabeceras,
    })
  }
}
