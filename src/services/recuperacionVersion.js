// Cada deploy cambia los nombres de los archivos JS de cada sección. Una app
// abierta con la versión anterior (muy común en la PWA del iPhone, que queda
// días en segundo plano) pide al navegar un archivo que ya no existe y la
// pantalla se rompía. Ante ese error se recarga una sola vez para traer la
// versión nueva; el guardado evita un bucle si el problema es otro (sin red).

const CLAVE = 'booking_barber_recarga_por_chunk'
const VENTANA_MS = 30_000

export function esErrorDeVersion(error) {
  const mensaje = String(error?.message ?? error ?? '')
  return /dynamically imported module|Importing a module script failed|error loading dynamically|Failed to fetch dynamically|Unable to preload CSS|ChunkLoadError/i.test(
    mensaje
  )
}

export function recargarPorVersionNueva() {
  try {
    const ultima = Number(sessionStorage.getItem(CLAVE) || 0)
    if (Date.now() - ultima < VENTANA_MS) return false
    sessionStorage.setItem(CLAVE, String(Date.now()))
  } catch {
    /* sin sessionStorage: se recarga igual */
  }
  window.location.reload()
  return true
}

export function activarRecuperacionDeVersion() {
  window.addEventListener('vite:preloadError', (evento) => {
    if (recargarPorVersionNueva()) evento.preventDefault()
  })
}
