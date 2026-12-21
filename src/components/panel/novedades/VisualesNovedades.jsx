import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'

const MS_VISTA = 1400
const MS_ZOOM = 3200
const ZOOM_MAXIMO = 2
const EASE = [0.4, 0, 0.2, 1]

function Portada() {
  return (
    <div className="flex h-full flex-col items-center justify-center">
      <p className="font-display text-[17px] italic tracking-tight text-hueso">
        booking<span className="text-cobre">.</span>barber.cl
      </p>
      <motion.p
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 180, damping: 14, delay: 0.15 }}
        className="font-display mt-2 text-[96px] font-light leading-none text-cobre-claro"
      >
        2.0
      </motion.p>
      <p className="versalitas mt-3 text-[12px] tracking-[0.22em] text-gris-calido-400">Fidelización</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {['Tarjeta de sellos', 'Cliente sin reserva', 'Página nueva'].map((t, i) => (
          <motion.span
            key={t}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 + i * 0.12 }}
            className="rounded-full border border-white/15 px-3 py-1 text-[12px] text-gris-calido-200"
          >
            {t}
          </motion.span>
        ))}
      </div>
    </div>
  )
}

// Posición de la captura dentro del escenario (W x H): completa y centrada,
// o acercada al rectángulo `foco` sin dejar bordes vacíos cuando se puede.
function encuadre(paso, W, H, conZoom) {
  const { ancho, alto, foco } = paso
  const base = Math.min(W / ancho, H / alto)
  if (!conZoom) return { s: base, x: (W - ancho * base) / 2, y: (H - alto * base) / 2 }

  const s = Math.max(base, Math.min((W * 0.9) / foco.w, (H * 0.6) / foco.h, ZOOM_MAXIMO))
  const ajustar = (centro, lado, total) => {
    const tamano = lado * s
    if (tamano <= total) return (total - tamano) / 2
    return Math.min(0, Math.max(total - tamano, total / 2 - centro * s))
  }
  return {
    s,
    x: ajustar(foco.x + foco.w / 2, ancho, W),
    y: ajustar(foco.y + foco.h / 2, alto, H),
  }
}

// Recorre los pasos: muestra la captura completa, acerca al elemento del que
// habla la nota (lo demás se oscurece) y pasa al siguiente. Al final vuelve
// a empezar mientras la diapositiva siga abierta.
function EscenaCapturas({ pasos }) {
  const reducido = usePrefersReducedMotion()
  const caja = useRef(null)
  const [tam, setTam] = useState(null)
  const [indice, setIndice] = useState(0)
  const [zoom, setZoom] = useState(reducido)

  useLayoutEffect(() => {
    const el = caja.current
    if (!el) return
    const medir = () => setTam({ W: el.clientWidth, H: el.clientHeight })
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(el)
    return () => observador.disconnect()
  }, [])

  useEffect(() => {
    if (reducido) {
      const t = setTimeout(() => setIndice((i) => (i + 1) % pasos.length), MS_VISTA + MS_ZOOM)
      return () => clearTimeout(t)
    }
    if (!zoom) {
      const t = setTimeout(() => setZoom(true), MS_VISTA)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => {
      setZoom(false)
      setIndice((i) => (i + 1) % pasos.length)
    }, MS_ZOOM)
    return () => clearTimeout(t)
  }, [zoom, indice, reducido, pasos.length])

  const paso = pasos[indice]
  const pos = tam && encuadre(paso, tam.W, tam.H, zoom)
  const transicion = reducido ? { duration: 0 } : { duration: 0.9, ease: EASE }

  return (
    <div ref={caja} className="relative h-full w-full overflow-hidden">
      {pos && (
        <AnimatePresence initial={false}>
          <motion.div
            key={indice}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <motion.img
              src={paso.imagen}
              alt=""
              draggable={false}
              className="absolute left-0 top-0 max-w-none select-none rounded-xl"
              style={{ width: paso.ancho, height: paso.alto, transformOrigin: '0 0' }}
              initial={false}
              animate={{ x: pos.x, y: pos.y, scale: pos.s }}
              transition={transicion}
            />
            {/* Foco: marco cobre sobre el elemento y el resto oscurecido. */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute rounded-xl border-2 border-cobre-claro"
              style={{ boxShadow: '0 0 0 9999px rgba(10, 9, 8, 0.55)' }}
              initial={false}
              animate={{
                left: paso.foco.x * pos.s + pos.x,
                top: paso.foco.y * pos.s + pos.y,
                width: paso.foco.w * pos.s,
                height: paso.foco.h * pos.s,
                opacity: zoom ? 1 : 0,
              }}
              transition={
                zoom ? { ...transicion, opacity: { duration: 0.4, delay: reducido ? 0 : 0.6 } } : { duration: 0.2 }
              }
            />
          </motion.div>
        </AnimatePresence>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={indice}
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -6, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="rounded-full bg-negro-barbero/90 px-4 py-2 text-center text-[13px] font-medium text-hueso shadow-lg"
          >
            {pasos.length > 1 && <span className="mr-1.5 text-cobre-claro">{indice + 1}.</span>}
            {paso.nota}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}

export function VisualNovedad({ diapositiva }) {
  return diapositiva.pasos ? <EscenaCapturas pasos={diapositiva.pasos} /> : <Portada />
}
