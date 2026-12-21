import { AlEntrar, ParConversacion } from './Chat'
import { PREGUNTAS_FRECUENTES } from '../data/preguntas'

export function FAQ() {
  return (
    <section className="lp-seccion">
      <div className="mx-auto max-w-[820px] border-t border-lp-line pt-[72px] md:pt-24">
        <AlEntrar>
          <h2 className="lp-h2 text-center">
            Antes de que <em className="lp-enfasis">preguntes.</em>
          </h2>
        </AlEntrar>
        <div className="mt-12 flex flex-col gap-8">
          {PREGUNTAS_FRECUENTES.map((item) => (
            <ParConversacion key={item.pregunta} pregunta={item.pregunta}>
              {item.respuesta}
            </ParConversacion>
          ))}
        </div>
      </div>
    </section>
  )
}
