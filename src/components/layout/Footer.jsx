import { linkWhatsApp } from '../../utils/formatos'
import { AlEntrar, Pill } from '../../pages/Home/components/Chat'

const NUMERO_WHATSAPP_CONTACTO = import.meta.env.VITE_WHATSAPP_CONTACTO

const ENLACE_PIE = 'inline-flex min-h-11 items-center rounded-sm hover:text-lp-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-copper-2'

export function Footer() {
  return (
    <footer className="px-[clamp(20px,4vw,48px)] pb-8 pt-[72px] md:pt-24">
      <AlEntrar className="mx-auto max-w-[900px] text-center">
        <h2 className="lp-h2">
          ¿Qué esperas para llevar tu barbería <em className="lp-enfasis">al siguiente nivel?</em>
        </h2>
        {NUMERO_WHATSAPP_CONTACTO && (
          <Pill
            href={linkWhatsApp(NUMERO_WHATSAPP_CONTACTO, 'Hola, quiero información sobre booking.barber.cl para mi barbería')}
            target="_blank"
            rel="noreferrer"
            variante="oscuro"
            className="mt-8"
          >
            Escríbenos por WhatsApp
          </Pill>
        )}
      </AlEntrar>

      <div className="lp-contenido mt-20 flex flex-col gap-3 border-t border-lp-line pt-6 text-[13px] text-lp-muted sm:flex-row sm:items-center sm:justify-between md:mt-28">
        <nav aria-label="Pie de página" className="flex flex-wrap items-center gap-x-2">
          <span>booking.barber.cl</span>
          <span aria-hidden="true">·</span>
          <a href="#como-funciona" className={ENLACE_PIE}>
            Cómo funciona
          </a>
          <span aria-hidden="true">·</span>
          <a href="#planes" className={ENLACE_PIE}>
            Planes
          </a>
        </nav>
        <p>Un proyecto de Emia Studios</p>
      </div>
    </footer>
  )
}
