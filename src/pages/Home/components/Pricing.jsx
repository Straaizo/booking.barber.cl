import { formatoCLP, linkWhatsApp } from '../../../utils/formatos'
import { CUPOS_TOTALES, CUPOS_OCUPADOS } from '../../../config/fundadores'
import { AlEntrar, Pill } from './Chat'
import { PLANES } from '../data/planes'

const NUMERO_WHATSAPP_CONTACTO = import.meta.env.VITE_WHATSAPP_CONTACTO

// No hay alta automatizada todavía: "Elegir" lleva a WhatsApp con Enzo.
function linkElegirPlan(nombrePlan) {
  return linkWhatsApp(
    NUMERO_WHATSAPP_CONTACTO,
    `Hola, quiero conversar sobre el plan ${nombrePlan} de booking.barber.cl para mi barbería`
  )
}

function TarjetaPlan({ plan }) {
  return (
    <div
      className={`flex w-full flex-col rounded-[28px] p-7 md:p-9 ${
        plan.oscuro ? 'bg-lp-ink text-lp-cream' : 'bg-lp-cream text-lp-ink'
      }`}
    >
      <h3 className="font-lp-serif text-3xl">{plan.nombre}</h3>
      <p className="mt-3 flex items-baseline gap-1.5">
        <span className="text-5xl font-bold tracking-tight">{formatoCLP(plan.precio)}</span>
        <span className={`text-sm ${plan.oscuro ? 'text-lp-muted-d' : 'text-lp-muted'}`}>/mes</span>
      </p>
      <p className={`mt-2 text-[15px] ${plan.oscuro ? 'text-lp-muted-d' : 'text-lp-muted'}`}>{plan.subtitulo}</p>
      <ul className="mb-8 mt-6 flex list-disc flex-col gap-2 pl-5 text-[15px]">
        {plan.funciones.map((funcion) => (
          <li key={funcion}>{funcion}</li>
        ))}
      </ul>
      <Pill
        href={linkElegirPlan(plan.nombre)}
        target="_blank"
        rel="noreferrer"
        variante={plan.oscuro ? 'primario' : 'secundario'}
        className="mt-auto w-full"
      >
        Elegir {plan.nombre}
      </Pill>
    </div>
  )
}

export function Pricing() {
  const disponibles = CUPOS_TOTALES - CUPOS_OCUPADOS

  return (
    <section id="planes" className="lp-seccion scroll-mt-4 bg-lp-sand">
      <div className="mx-auto max-w-[1000px]">
        <AlEntrar className="text-center">
          <h2 className="lp-h2">
            Un pago mensual fijo. <em className="lp-enfasis text-lp-copper">Sin letra chica.</em>
          </h2>
          <p className="mt-4 text-[15px] text-lp-muted">
            Si entras ahora como fundadora, ese precio queda congelado de por vida.
          </p>
        </AlEntrar>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {PLANES.map((plan, indice) => (
            <AlEntrar key={plan.nombre} indice={indice} className="flex">
              <TarjetaPlan plan={plan} />
            </AlEntrar>
          ))}
        </div>

          <AlEntrar className="mt-6 flex flex-col items-start gap-5 rounded-[28px] border border-dashed border-lp-copper p-6 md:flex-row md:items-center md:gap-6 md:px-8">
            <p className="shrink-0 font-lp-serif leading-none text-lp-copper" aria-hidden="true">
              <span className="text-5xl">{disponibles}</span>
              <span className="text-2xl">/{CUPOS_TOTALES}</span>
            </p>
            <p className="flex-1 text-[15px] leading-snug text-lp-ink-2">
              <strong className="font-bold text-lp-ink">
                <span className="sr-only">
                  {disponibles} de {CUPOS_TOTALES}{' '}
                </span>
                Cupos fundadores disponibles.
              </strong>{' '}
              Precio congelado de por vida, onboarding acompañado (cargamos tus servicios y horarios contigo) y
              prioridad en lo nuevo.
            </p>
            <Pill
              href="https://www.instagram.com/p/Dcg1LIKKql5/"
              target="_blank"
              rel="noreferrer"
              compacto
              className="shrink-0"
            >
              Quiero ser fundadora
            </Pill>
          </AlEntrar>
      </div>
    </section>
  )
}
