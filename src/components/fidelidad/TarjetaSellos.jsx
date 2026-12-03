import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

export const COLOR_TARJETA_POR_DEFECTO = '#a85c32'

function IconoTijera({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="6" cy="6" r="3" />
        <circle cx="6" cy="18" r="3" />
        <path d="M8.6 7.6 20 18M8.6 16.4 20 6" />
      </g>
    </svg>
  )
}

// La tarjeta tal como la ve el cliente — la misma en su link público y en la
// vista previa del panel, para que el dueño vea exactamente lo que entrega.
export function TarjetaSellos({
  barberiaNombre,
  logoUrl,
  color,
  clienteNombre,
  sellos,
  meta,
  premio,
  canjes = 0,
  animar = true,
  className = '',
}) {
  const sinMovimiento = usePrefersReducedMotion() || !animar
  const tono = color || COLOR_TARJETA_POR_DEFECTO
  const marcados = Math.min(sellos, meta)
  const completa = sellos >= meta
  const faltan = meta - marcados
  const columnas = meta <= 6 ? meta : meta <= 10 ? 5 : meta <= 12 ? 6 : 5

  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border border-white/10 p-6 text-hueso shadow-2xl ${className}`}
      style={{ background: `linear-gradient(150deg, color-mix(in srgb, ${tono} 35%, #1c1b19) 0%, #1c1b19 70%)` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-30 blur-3xl"
        style={{ background: tono }}
      />

      <div className="relative flex items-center gap-3">
        {logoUrl ? (
          <img src={logoUrl} alt="" className="h-12 w-12 rounded-full border border-white/20 object-cover" />
        ) : (
          <span
            className="font-display flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 text-xl italic"
            style={{ color: tono }}
          >
            {(barberiaNombre || 'B').trim().charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="font-display truncate text-lg leading-tight">{barberiaNombre}</p>
          <p className="versalitas text-[11px] tracking-[0.18em] text-gris-calido-300">Tarjeta de sellos</p>
        </div>
      </div>

      <p className="font-display relative mt-6 text-2xl font-light">
        Hola, <span className="italic">{clienteNombre}</span>
      </p>

      <div
        className="relative mt-5 grid gap-3"
        style={{ gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))` }}
        aria-label={`${marcados} de ${meta} sellos`}
      >
        {Array.from({ length: meta }, (_, i) => {
          const sellado = i < marcados
          return (
            <motion.span
              key={`${meta}-${i}`}
              initial={sinMovimiento || !sellado ? false : { scale: 0.3, opacity: 0, rotate: -25 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ delay: 0.25 + i * 0.07, type: 'spring', stiffness: 320, damping: 16 }}
              className={`flex aspect-square items-center justify-center rounded-full ${
                sellado ? 'text-hueso shadow-lg' : 'border border-dashed border-white/25 text-white/25'
              }`}
              style={sellado ? { background: tono } : undefined}
            >
              {sellado ? <IconoTijera className="h-1/2 w-1/2" /> : <span className="numeros-tabulares text-xs">{i + 1}</span>}
            </motion.span>
          )
        })}
      </div>

      <div className="relative mt-6 border-t border-white/10 pt-5">
        {completa ? (
          <>
            <p className="font-display text-xl">🎁 ¡Completaste tu tarjeta!</p>
            <p className="mt-1 text-sm text-gris-calido-200">
              Tu premio: <strong className="text-hueso">{premio}</strong>. Muestra esta tarjeta en tu próxima visita.
            </p>
          </>
        ) : (
          <>
            <p className="numeros-tabulares text-sm text-gris-calido-200">
              Llevas <strong className="text-hueso">{marcados}</strong> de {meta}
            </p>
            <p className="mt-1 text-sm text-gris-calido-300">
              Te falta{faltan === 1 ? '' : 'n'} {faltan} para: <strong className="text-hueso">{premio}</strong>
            </p>
          </>
        )}
        {canjes > 0 && (
          <p className="mt-2 text-xs text-gris-calido-400">
            Ya ganaste {canjes} premio{canjes === 1 ? '' : 's'}.
          </p>
        )}
      </div>
    </div>
  )
}
