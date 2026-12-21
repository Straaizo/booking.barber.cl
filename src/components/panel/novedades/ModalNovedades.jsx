import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../../../hooks/useAuth'
import { useMarcaBarberia } from '../../../pages/panel/hooks/useFidelidad'
import { ES_IOS } from '../../../services/pushService'
import { tieneTarjetaSellos } from '../../../utils/planes'
import { ROL_SUPERADMIN } from '../../../utils/roles'
import { IconoX } from '../IconoX'
import { VisualNovedad } from './VisualesNovedades'

const GOOGLE_WALLET_ACTIVO = import.meta.env.VITE_GOOGLE_WALLET_ACTIVO === '1'
const UMBRAL_DESLIZAR = 60

function filtrarDiapositivas(diapositivas, rolId) {
  const esSuperadmin = rolId === ROL_SUPERADMIN
  return diapositivas.filter((d) => {
    if (d.roles && !esSuperadmin && !d.roles.includes(rolId)) return false
    if (d.requiere === 'wallet' && (!GOOGLE_WALLET_ACTIVO || ES_IOS)) return false
    return true
  })
}

// Presentación de la actualización: una diapositiva por novedad, con una
// escena animada arriba (zoom a lo importante) y el texto abajo. Se cierra
// con la X, "Saltar", Escape o al terminar; cualquiera la marca como vista.
export function ModalNovedades({ novedad, alCerrar }) {
  const { perfil } = useAuth()
  const { data: marca, isLoading: cargandoMarca } = useMarcaBarberia(perfil?.barberia_id)
  const diapositivas = filtrarDiapositivas(novedad.diapositivas, perfil?.rol_id)
  const [indice, setIndice] = useState(0)
  const [direccion, setDireccion] = useState(1)
  const dialogo = useRef(null)

  const total = diapositivas.length
  const actual = diapositivas[indice]
  const esUltima = indice === total - 1
  // Sin plan Estudio igual se cuenta, pero avisando que viene en ese plan.
  const sinEstudio = Boolean(marca) && !tieneTarjetaSellos(marca.planId) && perfil?.rol_id !== ROL_SUPERADMIN

  function ir(nuevo) {
    if (nuevo < 0 || nuevo >= total) return
    setDireccion(nuevo > indice ? 1 : -1)
    setIndice(nuevo)
  }

  function siguiente() {
    if (esUltima) alCerrar()
    else ir(indice + 1)
  }

  useEffect(() => {
    for (const d of diapositivas) {
      for (const p of d.pasos ?? []) new Image().src = p.imagen
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const html = document.documentElement
    const antes = html.style.overflow
    html.style.overflow = 'hidden'
    dialogo.current?.focus()
    return () => {
      html.style.overflow = antes
    }
  }, [])

  useEffect(() => {
    function alTeclear(e) {
      if (e.key === 'Escape') alCerrar()
      else if (e.key === 'ArrowRight') siguiente()
      else if (e.key === 'ArrowLeft') ir(indice - 1)
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  })

  if (cargandoMarca || !actual) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center md:items-center md:p-6">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-black/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
      />
      <motion.div
        ref={dialogo}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={`Novedades de la versión ${novedad.version}`}
        className="relative flex max-h-dvh w-full flex-col overflow-hidden rounded-t-3xl bg-white outline-none md:max-w-md md:rounded-3xl"
        initial={{ y: 60, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      >
        {/* Escena */}
        <div className="relative shrink-0 overflow-hidden bg-negro-barbero pt-[env(safe-area-inset-top)]">
          <div className="absolute inset-x-4 top-[calc(env(safe-area-inset-top)+0.75rem)] z-10 flex items-center gap-3">
            <div className="flex flex-1 gap-1">
              {diapositivas.map((d, i) => (
                <button
                  key={d.titulo}
                  type="button"
                  onClick={() => ir(i)}
                  aria-label={`Ir a ${d.titulo}`}
                  className="h-6 flex-1"
                >
                  <span
                    className={`block h-1 rounded-full transition-colors ${i <= indice ? 'bg-cobre-claro' : 'bg-white/20'}`}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={alCerrar}
              aria-label="Cerrar novedades"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-hueso active:bg-white/20"
            >
              <IconoX className="h-5 w-5" />
            </button>
          </div>

          <motion.div
            className="h-[min(56dvh,400px)] cursor-grab touch-pan-y px-3 pb-3 pt-12 active:cursor-grabbing"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(_, info) => {
              if (info.offset.x < -UMBRAL_DESLIZAR) siguiente()
              else if (info.offset.x > UMBRAL_DESLIZAR) ir(indice - 1)
            }}
          >
            <AnimatePresence mode="wait" custom={direccion}>
              <motion.div
                key={actual.titulo}
                custom={direccion}
                initial={{ opacity: 0, x: direccion * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direccion * -40 }}
                transition={{ duration: 0.25 }}
                className="relative h-full overflow-hidden rounded-2xl"
              >
                <VisualNovedad diapositiva={actual} />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Texto */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={actual.titulo}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="min-h-[10.5rem]"
            >
              <p className="versalitas text-[12px] tracking-[0.16em] text-cobre-texto">{actual.etiqueta}</p>
              <h2 className="font-display mt-1 text-[26px] font-light leading-tight text-negro-barbero">
                {actual.titulo}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-gris-calido-700">{actual.texto}</p>
              {actual.soloEstudio && sinEstudio && (
                <p className="mt-3 inline-block rounded-full bg-cobre/10 px-3 py-1 text-[13px] text-cobre-texto">
                  Disponible en el plan Estudio
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-5 flex items-center gap-3">
            {indice > 0 ? (
              <button
                type="button"
                onClick={() => ir(indice - 1)}
                className="min-h-12 rounded-xl px-4 text-[15px] font-medium text-gris-calido-700 active:bg-gris-calido-100"
              >
                Atrás
              </button>
            ) : (
              <button
                type="button"
                onClick={alCerrar}
                className="min-h-12 rounded-xl px-4 text-[15px] font-medium text-gris-calido-500 active:bg-gris-calido-100"
              >
                Saltar
              </button>
            )}
            <span className="numeros-tabulares flex-1 text-center text-[13px] text-gris-calido-400">
              {indice + 1} de {total}
            </span>
            <button
              type="button"
              onClick={siguiente}
              className="min-h-12 rounded-xl bg-negro-barbero px-6 text-[15px] font-semibold text-hueso active:opacity-90"
            >
              {esUltima ? 'Empezar' : 'Siguiente'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
