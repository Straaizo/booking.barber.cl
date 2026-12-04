// Edge Function: google-wallet-tarjeta
//
// Tarjeta de sellos en Google Wallet. Dos entradas:
//   1) Navegador (link público de la tarjeta): POST { token } → devuelve el
//      link "Guardar en Google Wallet" (JWT firmado con la cuenta de servicio).
//   2) Database Webhook en UPDATE de `tarjetas_fidelidad` (header
//      x-webhook-secret): actualiza los sellos del pase ya guardado.
//   3) Database Webhook en UPDATE de `barberias` o `personalizacion` (mismo
//      header): si cambió nombre, logo o color de marca, actualiza la clase
//      de esa barbería — Google lo refleja en todos sus pases guardados.
//
// Secretos requeridos (supabase secrets set ...):
//   GOOGLE_WALLET_ISSUER_ID — Issuer ID de Google Pay & Wallet Console.
//   GOOGLE_WALLET_SA_JSON   — JSON completo de la clave de la cuenta de servicio.
//   WEBHOOK_SECRET          — el mismo del webhook de notificar-reserva.
//   SITIO_URL (opcional)    — por defecto https://bookingbarber.cl
//   ORIGENES_PERMITIDOS (opcional) — mismo formato que crear-reserva.
//
// Desplegar con: supabase functions deploy google-wallet-tarjeta --no-verify-jwt
// (el cliente no tiene sesión; la tarjeta se identifica por su token de 128 bits).

import { createClient } from 'npm:@supabase/supabase-js@2.109.0'

const ORIGENES_PERMITIDOS = (Deno.env.get('ORIGENES_PERMITIDOS') ?? 'https://bookingbarber.cl,http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)
const SITIO_URL = (Deno.env.get('SITIO_URL') ?? 'https://bookingbarber.cl').replace(/\/$/, '')
const ISSUER_ID = Deno.env.get('GOOGLE_WALLET_ISSUER_ID') ?? ''
const API_WALLET = 'https://walletobjects.googleapis.com/walletobjects/v1'
const COLOR_POR_DEFECTO = '#a85c32'

type CuentaServicio = { client_email: string; private_key: string }
type Marca = {
  barberia_id: number
  barberia_nombre: string
  logo_url: string | null
  color_primario: string | null
}
type DatosTarjeta = Marca & {
  tarjeta_id: number
  token: string
  cliente_nombre: string
  sellos: number
  canjes: number
  sellos_meta: number
  premio: string
}

function encabezadosCors(origen: string | null) {
  return {
    'Access-Control-Allow-Origin': origen && ORIGENES_PERMITIDOS.includes(origen) ? origen : ORIGENES_PERMITIDOS[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}

function json(cuerpo: unknown, estado: number, cors: Record<string, string> = {}) {
  return new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
}

// Comparación en tiempo constante del secreto del webhook.
function secretoValido(recibido: string | null, esperado: string | undefined) {
  if (!recibido || !esperado) return false
  const a = new TextEncoder().encode(recibido)
  const b = new TextEncoder().encode(esperado)
  let diferencia = a.length ^ b.length
  for (let i = 0; i < Math.max(a.length, b.length); i++) diferencia |= (a[i] ?? 0) ^ (b[i] ?? 0)
  return diferencia === 0
}

// Solo logos del Storage propio (la base ya lo exige; doble chequeo antes de
// pasarle la URL a Google).
function logoPropio(url: string | null) {
  const prefijo = `${Deno.env.get('SUPABASE_URL')}/storage/v1/object/public/imagenes-barberias/`
  return url && url.startsWith(prefijo) ? url : null
}

function cuentaServicio(): CuentaServicio | null {
  try {
    const datos = JSON.parse(Deno.env.get('GOOGLE_WALLET_SA_JSON') ?? '')
    return datos?.client_email && datos?.private_key ? datos : null
  } catch {
    return null
  }
}

// ---------- JWT RS256 con la clave de la cuenta de servicio ----------
function base64url(datos: Uint8Array | string) {
  const bytes = typeof datos === 'string' ? new TextEncoder().encode(datos) : datos
  let binario = ''
  for (const b of bytes) binario += String.fromCharCode(b)
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function firmarJwt(payload: Record<string, unknown>, clavePem: string) {
  const der = Uint8Array.from(
    atob(clavePem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')),
    (c) => c.charCodeAt(0)
  )
  const clave = await crypto.subtle.importKey(
    'pkcs8',
    der,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const cabecera = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const cuerpo = base64url(JSON.stringify(payload))
  const firma = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', clave, new TextEncoder().encode(`${cabecera}.${cuerpo}`))
  return `${cabecera}.${cuerpo}.${base64url(new Uint8Array(firma))}`
}

async function tokenAccesoGoogle(cuenta: CuentaServicio) {
  const ahora = Math.floor(Date.now() / 1000)
  const asercion = await firmarJwt(
    {
      iss: cuenta.client_email,
      scope: 'https://www.googleapis.com/auth/wallet_object.issuer',
      aud: 'https://oauth2.googleapis.com/token',
      iat: ahora,
      exp: ahora + 3600,
    },
    cuenta.private_key
  )
  const respuesta = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: asercion }),
  })
  if (!respuesta.ok) throw new Error(`OAuth ${respuesta.status}`)
  return (await respuesta.json()).access_token as string
}

// ---------- Datos de la tarjeta ----------
const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

async function cargarTarjeta(filtro: { token?: string; id?: number }): Promise<DatosTarjeta | null> {
  let consulta = supabase
    .from('tarjetas_fidelidad')
    .select('id, token, cliente_nombre, sellos, canjes, barberia_id, barberias!inner(nombre, logo_url, estado_id)')
  consulta = filtro.token ? consulta.eq('token', filtro.token) : consulta.eq('id', filtro.id!)
  const { data: tarjeta, error } = await consulta.maybeSingle()
  if (error || !tarjeta) return null
  const barberia = tarjeta.barberias as unknown as { nombre: string; logo_url: string | null; estado_id: number }
  if (barberia.estado_id !== 1) return null

  const [{ data: programa }, { data: marca }] = await Promise.all([
    supabase.from('programas_fidelidad').select('sellos_meta, premio, activo').eq('barberia_id', tarjeta.barberia_id).maybeSingle(),
    supabase.from('personalizacion').select('color_primario').eq('barberia_id', tarjeta.barberia_id).maybeSingle(),
  ])
  // Programa pausado o barbería fuera del plan Estudio: no se emiten ni actualizan pases.
  if (programa?.activo !== 1) return null

  return {
    tarjeta_id: tarjeta.id,
    token: tarjeta.token,
    cliente_nombre: tarjeta.cliente_nombre.trim().split(/\s+/)[0],
    sellos: tarjeta.sellos,
    canjes: tarjeta.canjes,
    barberia_id: tarjeta.barberia_id,
    barberia_nombre: barberia.nombre,
    logo_url: barberia.logo_url,
    color_primario: marca?.color_primario ?? null,
    sellos_meta: programa?.sellos_meta ?? 10,
    premio: programa?.premio ?? 'Corte gratis',
  }
}

async function cargarMarca(barberiaId: number): Promise<Marca | null> {
  const [{ data: barberia }, { data: marca }] = await Promise.all([
    supabase.from('barberias').select('nombre, logo_url, estado_id').eq('id', barberiaId).maybeSingle(),
    supabase.from('personalizacion').select('color_primario').eq('barberia_id', barberiaId).maybeSingle(),
  ])
  if (!barberia || barberia.estado_id !== 1) return null
  return {
    barberia_id: barberiaId,
    barberia_nombre: barberia.nombre,
    logo_url: barberia.logo_url,
    color_primario: marca?.color_primario ?? null,
  }
}

// ---------- Pase (clase por barbería + objeto por cliente) ----------
const idClase = (d: Marca) => `${ISSUER_ID}.barberia_${d.barberia_id}`
const idObjeto = (d: DatosTarjeta) => `${ISSUER_ID}.tarjeta_${d.tarjeta_id}`
const colorValido = (c: string | null) => (c && /^#[0-9a-fA-F]{6}$/.test(c) ? c : COLOR_POR_DEFECTO)

function clase(d: Marca) {
  return {
    id: idClase(d),
    issuerName: d.barberia_nombre.slice(0, 20),
    programName: 'Tarjeta de sellos',
    programLogo: {
      sourceUri: { uri: logoPropio(d.logo_url) || `${SITIO_URL}/icon-512.png` },
      contentDescription: { defaultValue: { language: 'es-CL', value: d.barberia_nombre } },
    },
    hexBackgroundColor: colorValido(d.color_primario),
    reviewStatus: 'UNDER_REVIEW',
  }
}

function camposVariables(d: DatosTarjeta) {
  const marcados = Math.min(d.sellos, d.sellos_meta)
  const completa = d.sellos >= d.sellos_meta
  return {
    loyaltyPoints: {
      label: 'Sellos',
      balance: { string: `${marcados} / ${d.sellos_meta}` },
    },
    // Banner con la grilla de sellos: PNG transparente pregenerado en
    // public/wallet/sellos/{meta}-{marcados}.png (meta 3..20).
    heroImage: {
      sourceUri: { uri: `${SITIO_URL}/wallet/sellos/${d.sellos_meta}-${marcados}.png?v=1` },
      contentDescription: { defaultValue: { language: 'es-CL', value: `${marcados} de ${d.sellos_meta} sellos` } },
    },
    textModulesData: [
      {
        id: 'premio',
        header: completa ? '🎁 ¡Premio listo!' : 'Tu premio',
        body: completa
          ? `${d.premio}. Muestra esta tarjeta en tu próxima visita.`
          : `${d.premio} al completar ${d.sellos_meta} sellos. Te faltan ${d.sellos_meta - marcados}.`,
      },
    ],
  }
}

function objeto(d: DatosTarjeta) {
  const url = `${SITIO_URL}/tarjeta/${d.token}`
  return {
    id: idObjeto(d),
    classId: idClase(d),
    state: 'ACTIVE',
    accountName: d.cliente_nombre,
    accountId: String(d.tarjeta_id),
    barcode: { type: 'QR_CODE', value: url, alternateText: 'Tarjeta de sellos' },
    linksModuleData: {
      uris: [{ uri: url, description: 'Ver mi tarjeta', id: 'tarjeta' }],
    },
    ...camposVariables(d),
  }
}

async function linkGuardar(d: DatosTarjeta, cuenta: CuentaServicio) {
  const jwt = await firmarJwt(
    {
      iss: cuenta.client_email,
      aud: 'google',
      typ: 'savetowallet',
      origins: ORIGENES_PERMITIDOS,
      payload: { loyaltyClasses: [clase(d)], loyaltyObjects: [objeto(d)] },
    },
    cuenta.private_key
  )
  return `https://pay.google.com/gp/v/save/${jwt}`
}

async function actualizarPase(d: DatosTarjeta, cuenta: CuentaServicio) {
  const acceso = await tokenAccesoGoogle(cuenta)
  const respuesta = await fetch(`${API_WALLET}/loyaltyObject/${encodeURIComponent(idObjeto(d))}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${acceso}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(camposVariables(d)),
  })
  // 404: el cliente nunca guardó la tarjeta en su Wallet; no hay nada que actualizar.
  if (respuesta.status === 404) return 'sin-pase'
  if (!respuesta.ok) throw new Error(`Wallet ${respuesta.status}`)
  return 'actualizado'
}

async function actualizarClase(m: Marca, cuenta: CuentaServicio) {
  const acceso = await tokenAccesoGoogle(cuenta)
  const { id: _id, ...campos } = clase(m)
  const respuesta = await fetch(`${API_WALLET}/loyaltyClass/${encodeURIComponent(idClase(m))}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${acceso}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(campos),
  })
  // 404: ningún cliente de esta barbería guardó todavía su tarjeta; la clase
  // se creará con la marca vigente cuando el primero lo haga.
  if (respuesta.status === 404) return 'sin-clase'
  if (!respuesta.ok) throw new Error(`Wallet ${respuesta.status}`)
  return 'clase-actualizada'
}

// Webhook de `barberias` / `personalizacion`: solo interesa si cambió la marca.
function barberiaConMarcaCambiada(tabla: string, registro: Record<string, unknown>, anterior?: Record<string, unknown>) {
  const campos = tabla === 'barberias' ? ['nombre', 'logo_url'] : ['color_primario']
  if (anterior && campos.every((c) => anterior[c] === registro[c])) return null
  const id = Number(tabla === 'barberias' ? registro.id : registro.barberia_id)
  return Number.isInteger(id) && id > 0 ? id : null
}

Deno.serve(async (req) => {
  const origen = req.headers.get('origin')
  const cors = encabezadosCors(origen)
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405, cors)

  const cuenta = cuentaServicio()
  if (!ISSUER_ID || !cuenta) return json({ error: 'Google Wallet todavía no está configurado.' }, 503, cors)

  let cuerpo: Record<string, unknown>
  try {
    cuerpo = await req.json()
  } catch {
    return json({ error: 'Solicitud inválida' }, 400, cors)
  }

  // Webhook de la base: actualizar sellos del pase.
  const secretoWebhook = req.headers.get('x-webhook-secret')
  if (secretoWebhook !== null) {
    if (!secretoValido(secretoWebhook, Deno.env.get('WEBHOOK_SECRET'))) return new Response('No autorizado', { status: 401 })

    const tabla = typeof cuerpo.table === 'string' ? cuerpo.table : 'tarjetas_fidelidad'
    if (tabla === 'barberias' || tabla === 'personalizacion') {
      const barberiaId = barberiaConMarcaCambiada(
        tabla,
        (cuerpo.record ?? {}) as Record<string, unknown>,
        cuerpo.old_record as Record<string, unknown> | undefined
      )
      if (!barberiaId) return json({ ok: true, omitido: 'sin cambios de marca' }, 200)
      try {
        const marca = await cargarMarca(barberiaId)
        if (!marca) return json({ ok: true, omitido: 'barbería no disponible' }, 200)
        return json({ ok: true, resultado: await actualizarClase(marca, cuenta) }, 200)
      } catch (error) {
        console.error('Error actualizando clase', error)
        return json({ error: 'No se pudo actualizar la clase' }, 500)
      }
    }
    if (tabla !== 'tarjetas_fidelidad') return json({ ok: true, omitido: 'tabla no soportada' }, 200)

    const registro = cuerpo.record as { id?: number; sellos?: number; canjes?: number } | undefined
    const anterior = cuerpo.old_record as { sellos?: number; canjes?: number } | undefined
    if (!registro?.id) return json({ ok: true, omitido: 'sin registro' }, 200)
    if (anterior && anterior.sellos === registro.sellos && anterior.canjes === registro.canjes) {
      return json({ ok: true, omitido: 'sin cambios de sellos' }, 200)
    }
    try {
      const datos = await cargarTarjeta({ id: registro.id })
      if (!datos) return json({ ok: true, omitido: 'tarjeta no disponible' }, 200)
      return json({ ok: true, resultado: await actualizarPase(datos, cuenta) }, 200)
    } catch (error) {
      console.error('Error actualizando pase', error)
      return json({ error: 'No se pudo actualizar el pase' }, 500)
    }
  }

  // Navegador: link "Guardar en Google Wallet".
  const token = typeof cuerpo.token === 'string' ? cuerpo.token : ''
  if (!/^[0-9a-f]{32}$/.test(token)) return json({ error: 'Tarjeta no encontrada' }, 404, cors)
  try {
    const datos = await cargarTarjeta({ token })
    if (!datos) return json({ error: 'Tarjeta no encontrada' }, 404, cors)
    return json({ url: await linkGuardar(datos, cuenta) }, 200, cors)
  } catch (error) {
    console.error('Error generando link de Wallet', error)
    return json({ error: 'No pudimos generar el pase. Intenta más tarde.' }, 500, cors)
  }
})
