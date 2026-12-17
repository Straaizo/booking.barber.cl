import { useSecuenciaReserva } from '../hooks/useSecuenciaReserva'
import { Pill } from './Chat'
import { TelefonoReserva } from './TelefonoReserva'

export function Hero() {
  const secuencia = useSecuenciaReserva()

  return (
    <section ref={secuencia.contenedorRef} className="overflow-hidden px-[clamp(20px,4vw,48px)] pb-14 pt-8 md:pb-20 md:pt-10">
      <div className="lp-contenido grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div>
          <h1 className="lp-h1">
            Deja de agendar <em className="lp-enfasis">por chat.</em>
          </h1>
          <p className="lp-cuerpo mt-6 max-w-[30rem] text-lp-ink-2">
            Manda un link. Tu cliente elige servicio, barbero y hora en menos de un minuto, sin cuenta y sin
            app. Tú lo ves todo en tu panel.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Pill href="#planes">Quiero mi link de reservas</Pill>
          </div>
        </div>

        <TelefonoReserva secuencia={secuencia} />
      </div>
    </section>
  )
}
