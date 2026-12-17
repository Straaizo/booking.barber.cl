import { PantallaReserva } from './PantallasReserva'
import { PASOS_RESERVA, RESTO_GIRO, duracionPaso } from '../hooks/useSecuenciaReserva'

// Grosor del cuerpo: copias del contorno redondeado entre la trasera y el frente
const CAPAS_CANTO = [-6, -4, -2, 0, 2, 4, 6]

function Telefono({ paso, t, giros }) {
  return (
    <div className="tel-cuerpo" style={{ transform: `rotateX(7deg) rotateY(${-16 + giros * 360}deg)` }}>
      <div className="tel-cara tel-frente">
        <div className="tel-pantalla">
          <span className="tel-isla" />
          <PantallaReserva paso={paso} t={t} />
        </div>
        <div className="tel-reflejo" />
      </div>
      <div className="tel-cara tel-trasera">
        <div className="tel-camara">
          <span className="tel-lente" style={{ top: 12, left: 12 }} />
          <span className="tel-lente" style={{ top: 56, left: 12 }} />
          <span className="tel-lente" style={{ top: 34, left: 56 }} />
        </div>
        <p className="absolute inset-0 flex items-center justify-center font-lp-serif text-6xl italic text-lp-cream/85">
          b<span className="text-lp-copper-3">.</span>
        </p>
      </div>
      {CAPAS_CANTO.map((z) => (
        <span key={z} className="tel-capa" style={{ transform: `translateZ(${z}px)` }} />
      ))}
    </div>
  )
}

// Teléfono 3D flotante + leyenda del paso actual con su barra de avance.
// El teléfono es decorativo; la leyenda y el botón de pausa son accesibles.
export function TelefonoReserva({ secuencia }) {
  const { estado, corriendo, pausado, alternarPausa, prefiereReducido, tVisible, pasoActivo } = secuencia
  const paso = PASOS_RESERVA[pasoActivo]

  return (
    <div className={corriendo ? '' : 'tel-pausado'}>
      <div aria-hidden="true" className="tel-escena -mb-24 origin-top scale-[0.85] md:mb-0 md:scale-100">
        <div className="tel-flota">
          <Telefono paso={estado.paso} t={tVisible} giros={estado.giros} />
        </div>
        <div className="tel-sombra" />
      </div>

      <div className="mx-auto mt-4 w-full max-w-[320px]">
        <div className="flex items-baseline justify-between gap-3 text-[14px]">
          <p>
            <span className="font-bold text-lp-copper">
              {pasoActivo + 1}/{PASOS_RESERVA.length}
            </span>{' '}
            <span className="text-lp-ink">{paso.titulo}</span>
          </p>
          {!prefiereReducido && (
            <button
              type="button"
              onClick={alternarPausa}
              className="min-h-11 shrink-0 text-[13px] text-lp-ink-2 underline underline-offset-4 hover:text-lp-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-copper-2"
            >
              {pausado ? 'Reanudar' : 'Pausar'}
            </button>
          )}
        </div>
        <div className="h-[3px] overflow-hidden rounded-full bg-lp-line">
          {!prefiereReducido && (
            <span
              key={estado.ciclo}
              className="tel-progreso block h-full bg-lp-copper"
              style={{ animationDuration: `${duracionPaso(estado.paso) + RESTO_GIRO}ms` }}
            />
          )}
        </div>
        <p className="mt-2 text-[12px] text-lp-muted">Simulación con una barbería de ejemplo.</p>
      </div>
    </div>
  )
}
