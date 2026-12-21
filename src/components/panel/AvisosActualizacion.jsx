import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const CLAVE_VERSION = 'booking_barber_version_vista'

function leer(clave) {
  try {
    return localStorage.getItem(clave)
  } catch {
    return null
  }
}

function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, String(valor))
  } catch {
    /* sin localStorage el aviso vuelve a salir al recargar */
  }
}

// "App actualizada": aparece una vez después de que la app pasa a una versión
// nueva (sola al abrir, o con el botón "Actualizar"). La primera vez que se
// abre en un teléfono solo se anota la versión, sin aviso.
function useRecienActualizada() {
  const [mostrar, setMostrar] = useState(() => {
    if (import.meta.env.DEV) return false
    const anterior = leer(CLAVE_VERSION)
    return Boolean(anterior) && anterior !== __VERSION_APP__
  })
  useEffect(() => {
    if (import.meta.env.DEV) return
    guardar(CLAVE_VERSION, __VERSION_APP__)
    const t = setTimeout(() => setMostrar(false), 6000)
    return () => clearTimeout(t)
  }, [])
  return [mostrar, setMostrar]
}

export function ToastActualizada({ oculto = false }) {
  const [mostrar, setMostrar] = useRecienActualizada()
  return (
    <AnimatePresence>
      {mostrar && !oculto && (
        <motion.div
          role="status"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 300 }}
          onClick={() => setMostrar(false)}
          className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+4.75rem)] z-40 flex items-center gap-3 rounded-2xl bg-negro-barbero py-3 pl-4 pr-4 text-hueso shadow-xl md:inset-x-auto md:bottom-6 md:right-6 md:max-w-sm"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-verde-barberia text-base">
            ✓
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold leading-tight">App actualizada</p>
            <p className="text-[13px] text-gris-calido-400">Ya tienes la última versión.</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
