import { formatoCLP } from '../../../utils/formatos'
import { CUPOS_OCUPADOS, CUPOS_TOTALES } from '../../../config/fundadores'
import { PRECIO_DESDE } from '../data/planes'

// Franja de confianza justo bajo el hero: lo que más pesa al decidir, en una línea.
export function Franja() {
  const datos = [
    `Desde ${formatoCLP(PRECIO_DESDE)} al mes`,
    'Sin app ni cuenta para tus clientes',
    'The Linderos Barber ya agenda así',
    `${CUPOS_TOTALES - CUPOS_OCUPADOS}/${CUPOS_TOTALES} cupos fundadores`,
  ]
  return (
    <div className="border-y border-lp-line px-[clamp(20px,4vw,48px)]">
      <ul className="lp-contenido grid grid-cols-2 gap-x-6 gap-y-3 py-5 text-[14px] font-medium text-lp-ink-2 md:flex md:justify-between md:text-[15px]">
        {datos.map((dato) => (
          <li key={dato} className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-lp-copper-2" />
            {dato}
          </li>
        ))}
      </ul>
    </div>
  )
}
