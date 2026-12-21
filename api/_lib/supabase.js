import { createClient } from '@supabase/supabase-js'

// Clave pública (misma que usa el cliente, `sb_publishable_...`), NUNCA la
// de servicio: la política `barberias_publico` (RLS) ya deja leer, sin
// sesión, cualquier barbería con `estado_id = 1` — no hace falta más
// privilegio que ese para esta función. Variables de entorno propias
// (`SUPABASE_URL`/`SUPABASE_ANON_KEY`, sin el prefijo `VITE_`) porque estas
// funciones corren en el servidor: `import.meta.env` no existe acá, esas
// solo se inyectan en el bundle del navegador en build time.
const cliente = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
})

const TIMEOUT_MS = 2500
const TIMEOUT_SITEMAP_MS = 4000

// Nunca deja la consulta colgada: WhatsApp/Facebook abandonan la petición
// de previsualización en pocos segundos, así que si Supabase no responde a
// tiempo hay que degradar a metadatos genéricos ya, no esperar más.
//
// Devuelve `null` tanto si el slug no existe COMO si la barbería existe
// pero no está activa (`estado_id != 1`) — la misma política RLS que
// permite leer sin sesión ya filtra por `estado_id = 1`, así que un slug de
// una barbería suspendida simplemente no aparece: nunca hay que acordarse
// de chequear el estado a mano acá, y es imposible filtrarlo por error.
// Con `completa`, trae además lo que se publica como texto para buscadores
// (servicios, barberos y horarios), lo mismo que muestra su página pública.
const COLUMNAS_BASICAS = 'nombre, direccion, logo_url, personalizacion(eslogan, color_primario, color_header, tema)'
const COLUMNAS_COMPLETAS =
  'nombre, direccion, logo_url, telefono_whatsapp, personalizacion(eslogan, descripcion, color_primario, color_header, tema), ' +
  'servicios(nombre, precio_clp, precio_oferta, oferta_activa, oferta_vence, duracion_minutos, activo), ' +
  'barberos(nombre, activo, horarios_disponibles(dia_semana, hora_inicio, hora_fin, activo))'

export async function buscarBarberiaPorSlug(slug, { completa = false } = {}) {
  const controlador = new AbortController()
  const temporizador = setTimeout(() => controlador.abort(), TIMEOUT_MS)
  try {
    const { data, error } = await cliente
      .from('barberias')
      .select(completa ? COLUMNAS_COMPLETAS : COLUMNAS_BASICAS)
      .eq('slug', slug)
      .abortSignal(controlador.signal)
      .maybeSingle()

    if (error) return null
    // false = no existe o está dada de baja (RLS solo deja ver activas);
    // null = no se pudo consultar. meta.js trata distinto cada caso.
    if (!data) return false
    return {
      nombre: data.nombre,
      direccion: data.direccion || '',
      logo_url: data.logo_url || null,
      eslogan: data.personalizacion?.eslogan || '',
      color_primario: data.personalizacion?.color_primario || null,
      color_header: data.personalizacion?.color_header || null,
      tema: data.personalizacion?.tema || 'claro',
      ...(completa && {
        telefono_whatsapp: data.telefono_whatsapp || null,
        descripcion: data.personalizacion?.descripcion || '',
        servicios: data.servicios ?? [],
        barberos: data.barberos ?? [],
      }),
    }
  } catch {
    return null
  } finally {
    clearTimeout(temporizador)
  }
}

// Para la previsualización del link de una tarjeta de sellos. Usa la misma
// RPC pública que la página de la tarjeta, pero devuelve solo datos de la
// barbería y del programa: nunca el nombre del cliente ni sus sellos, que no
// deben quedar en la vista previa (se reenvía y los rastreadores la cachean).
export async function buscarTarjetaPorToken(token) {
  const controlador = new AbortController()
  const temporizador = setTimeout(() => controlador.abort(), TIMEOUT_MS)
  try {
    const { data, error } = await cliente
      .rpc('tarjeta_fidelidad_publica', { p_token: token })
      .abortSignal(controlador.signal)

    const fila = data?.[0]
    if (error || !fila) return null
    return {
      nombre: fila.barberia_nombre,
      slug: fila.barberia_slug,
      sellos_meta: fila.sellos_meta,
      premio: fila.premio || 'Corte gratis',
    }
  } catch {
    return null
  } finally {
    clearTimeout(temporizador)
  }
}

// Para el sitemap: igual que arriba, la política `barberias_publico` (RLS)
// ya filtra por `estado_id = 1` sola — nunca hay que acordarse de excluir a
// mano una barbería inactiva/suspendida/pendiente, es imposible que se cuele
// una por error. Nunca lanza: si Supabase no responde a tiempo o falla,
// devuelve `[]` y quien llama arma un sitemap mínimo (solo la home) en vez
// de colgar la respuesta o caer con un 500.
export async function listarSlugsActivos() {
  const controlador = new AbortController()
  const temporizador = setTimeout(() => controlador.abort(), TIMEOUT_SITEMAP_MS)
  try {
    const { data, error } = await cliente
      .from('barberias')
      .select('slug, updated_at')
      .abortSignal(controlador.signal)

    if (error || !data) return []
    return data
  } catch {
    return []
  } finally {
    clearTimeout(temporizador)
  }
}
