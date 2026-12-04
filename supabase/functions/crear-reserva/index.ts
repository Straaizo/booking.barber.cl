// Edge Function: crear-reserva
//
// Única puerta para crear una reserva desde la página pública. Valida el
// captcha (Cloudflare Turnstile) y recién ahí inserta — la tabla `reservas`
// ya no acepta inserts directos de anon/authenticated, así que un bot no
// puede saltarse el captcha llamando a la API de Supabase por su cuenta.
//
// Inserta con la clave de servicio, pero solo las columnas que llena el
// formulario: precio, duración, fin, estado y token los siguen calculando
// los triggers de la base, y todas las validaciones (horario, solape,
// enfriamiento por teléfono, freno por barbería) corren igual que antes.
//
// Secretos requeridos (supabase secrets set ...):
//   TURNSTILE_SECRET_KEY — "Secret Key" del widget en Cloudflare Turnstile.
//   ORIGENES_PERMITIDOS (opcional) — mismo formato que gestionar-usuario.
//   TURNSTILE_HOSTNAMES (opcional) — hosts válidos del captcha, separados por coma.
//
// Desplegar con: supabase functions deploy crear-reserva --no-verify-jwt
// (la llama un visitante sin sesión; la autenticación es el captcha).

import { createClient } from 'npm:@supabase/supabase-js@2.109.0'

const ORIGENES_PERMITIDOS = (
  Deno.env.get('ORIGENES_PERMITIDOS') ??
    'https://bookingbarber.cl,http://localhost:5173'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

function encabezadosCors(origenSolicitante: string | null) {
  const origenPermitido =
    origenSolicitante && ORIGENES_PERMITIDOS.includes(origenSolicitante) ? origenSolicitante : ORIGENES_PERMITIDOS[0]
  return {
    'Access-Control-Allow-Origin': origenPermitido,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}

const ERROR_GENERICO = 'No pudimos confirmar tu reserva. Intenta nuevamente.'
const ACCION_CAPTCHA = 'reserva'
const HOSTS_CAPTCHA = (Deno.env.get('TURNSTILE_HOSTNAMES') ?? 'bookingbarber.cl,www.bookingbarber.cl,localhost')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean)
// Reservas web por IP y por hora (además de los frenos por teléfono y por barbería de la base).
const MAX_RESERVAS_POR_IP_HORA = 6

async function hashIp(ip: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`booking-barber:${ip}`))
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

async function captchaValido(token: string, ip: string | null) {
  const datos = new FormData()
  datos.append('secret', Deno.env.get('TURNSTILE_SECRET_KEY') ?? '')
  datos.append('response', token)
  if (ip) datos.append('remoteip', ip)
  try {
    const respuesta = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: datos,
    })
    const resultado = await respuesta.json()
    // Además de `success`, el token debe venir de nuestro sitio y del paso de reserva.
    return (
      resultado.success === true &&
      HOSTS_CAPTCHA.includes(resultado.hostname) &&
      resultado.action === ACCION_CAPTCHA
    )
  } catch {
    return false
  }
}

const esEntero = (valor: unknown) => Number.isInteger(valor) && (valor as number) > 0
const esTexto = (valor: unknown, max: number) => typeof valor === 'string' && valor.length > 0 && valor.length <= max

Deno.serve(async (req) => {
  const corsHeaders = encabezadosCors(req.headers.get('Origin'))
  const responder = (cuerpo: unknown, estado = 200) =>
    new Response(JSON.stringify(cuerpo), {
      status: estado,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  if (req.method !== 'POST') {
    return responder({ error: ERROR_GENERICO }, 405)
  }

  try {
    const body = await req.json()
    const { barberia_id, barbero_id, servicio_id, fecha_hora, cliente_nombre, cliente_telefono, captcha } = body ?? {}

    if (
      !esEntero(barberia_id) ||
      !esEntero(barbero_id) ||
      !esEntero(servicio_id) ||
      !esTexto(fecha_hora, 40) ||
      Number.isNaN(Date.parse(fecha_hora)) ||
      !esTexto(cliente_nombre, 80) ||
      !esTexto(cliente_telefono, 20) ||
      !esTexto(captcha, 4096)
    ) {
      return responder({ error: ERROR_GENERICO }, 400)
    }

    // IP fijada por la plataforma; si no viene, el último salto de x-forwarded-for
    // (el que agrega el proxy), no el primero, que lo controla el cliente.
    const ip =
      req.headers.get('cf-connecting-ip') ??
      req.headers.get('x-real-ip') ??
      req.headers.get('x-forwarded-for')?.split(',').pop()?.trim() ??
      null
    if (!(await captchaValido(captcha, ip))) {
      return responder(
        { error: 'No pudimos verificar que no eres un robot. Intenta nuevamente.', code: 'P0001' },
        400
      )
    }

    const clienteAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    if (ip) {
      const { data: permitido, error: errorLimite } = await clienteAdmin.rpc('registrar_intento_reserva_ip', {
        p_ip_hash: await hashIp(ip),
        p_maximo: MAX_RESERVAS_POR_IP_HORA,
      })
      // Si el control falla (p. ej. base caída), no se bloquean reservas legítimas.
      if (!errorLimite && permitido === false) {
        return responder(
          { error: 'Hiciste varias reservas seguidas. Intenta de nuevo en un rato.', code: 'P0001' },
          429
        )
      }
    }

    // Lo que antes exigía la policy `reservas_insert_publico` (la clave de
    // servicio se salta RLS): solo barberías activas reciben reservas.
    const { data: barberia } = await clienteAdmin
      .from('barberias')
      .select('estado_id')
      .eq('id', barberia_id)
      .maybeSingle()
    if (barberia?.estado_id !== 1) {
      return responder({ error: ERROR_GENERICO }, 400)
    }

    const { error } = await clienteAdmin.from('reservas').insert({
      barberia_id,
      barbero_id,
      servicio_id,
      fecha_hora,
      cliente_nombre,
      cliente_telefono,
      estado: 'confirmada',
    })
    if (error) {
      // P0001 = validaciones de negocio, con mensaje en español para el
      // cliente; cualquier otro error se responde genérico.
      return responder(
        error.code === 'P0001' ? { error: error.message, code: 'P0001' } : { error: ERROR_GENERICO },
        400
      )
    }

    return responder({ ok: true })
  } catch {
    return responder({ error: ERROR_GENERICO }, 500)
  }
})
