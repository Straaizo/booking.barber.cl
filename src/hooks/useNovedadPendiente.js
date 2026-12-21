import { useState } from 'react'
import { NOVEDADES_APP } from '../config/novedadesApp'

const PREFIJO_CLAVE = 'booking_barber_novedad_vista_'

function leer(clave) {
  try {
    return localStorage.getItem(clave)
  } catch {
    return null
  }
}

function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, valor)
  } catch {
    /* sin localStorage vuelve a salir en la próxima visita */
  }
}

// La última actualización grande (primera de NOVEDADES_APP), si este usuario
// todavía no la vio en este dispositivo. Se recuerda por usuario: en un
// celular compartido cada uno la ve una vez. Se compara por `id` y no por la
// versión de la build, así los deploys chicos no la vuelven a mostrar.
export function useNovedadPendiente(usuarioId) {
  const ultima = NOVEDADES_APP[0] ?? null
  const clave = usuarioId ? PREFIJO_CLAVE + usuarioId : null
  const [cerradaAhora, setCerradaAhora] = useState(null)

  const pendiente =
    clave && ultima && cerradaAhora !== clave + ultima.id && leer(clave) !== ultima.id ? ultima : null

  function marcarVista() {
    if (!clave || !ultima) return
    guardar(clave, ultima.id)
    setCerradaAhora(clave + ultima.id)
  }

  return { novedad: pendiente, marcarVista }
}
