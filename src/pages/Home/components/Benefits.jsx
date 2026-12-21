import { AlEntrar, ParConversacion } from './Chat'
import { PanelesEquipo } from './TeamPanels'
import { PREGUNTAS_FUNCIONES } from '../data/preguntas'

const COLORES_MARCA = ['#7A4425', '#1E1C1B', '#E8E2D7']

export function Benefits() {
  return (
    <section className="lp-seccion lp-oscuro bg-lp-ink text-lp-cream">
      <AlEntrar>
        <h2 className="lp-h2 mx-auto max-w-[820px] text-center">
          Lo que nos preguntan los barberos <em className="lp-enfasis">(y lo que respondemos)</em>
        </h2>
      </AlEntrar>

      <div className="mx-auto mt-14 flex max-w-[820px] flex-col gap-8 md:mt-16">
        {PREGUNTAS_FUNCIONES.map((item) => (
          <ParConversacion key={item.pregunta} pregunta={item.pregunta} oscuro>
            {item.respuesta}
          </ParConversacion>
        ))}

        <ParConversacion pregunta="¿Se va a ver igual que todas las otras?" oscuro>
          <p>No. Cada barbería elige su color y su tipografía.</p>
          <div className="mt-2.5 flex gap-2" aria-hidden="true">
            {COLORES_MARCA.map((color) => (
              <span key={color} className="h-6 w-6 rounded-full border border-lp-line" style={{ backgroundColor: color }} />
            ))}
          </div>
        </ParConversacion>

        <PanelesEquipo />
      </div>
    </section>
  )
}
