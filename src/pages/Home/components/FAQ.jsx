import { AlEntrar, ParConversacion } from './Chat'

// Dudas que no cubre la conversación de funciones (Benefits.jsx).
const PREGUNTAS = [
  {
    pregunta: '¿Y yo tengo que instalar algo?',
    respuesta: 'No. Todo funciona desde el navegador, tanto para ti como para tus clientes.',
  },
  {
    pregunta: '¿Puedo hacer ofertas o descuentos?',
    respuesta:
      'Sí, y sin límite. A cualquier servicio le pones un precio de oferta —con fecha de vencimiento si quieres— y en tu página se muestra el precio normal tachado al lado.',
  },
  {
    pregunta: '¿Puedo manejar los horarios de cada barbero?',
    respuesta:
      'Sí. Cada barbero configura sus horarios y sus días libres. Si alguien no trabaja un feriado o se toma vacaciones, ese día no aparece disponible para reservar con él.',
  },
  {
    pregunta: '¿Qué pasa si dejo de pagar?',
    respuesta:
      'Tu página se desactiva y tus clientes ven que no está disponible por ahora. Nada se borra: si vuelves, todo sigue donde lo dejaste.',
  },
]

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
          {PREGUNTAS.map((item) => (
            <ParConversacion key={item.pregunta} pregunta={item.pregunta}>
              {item.respuesta}
            </ParConversacion>
          ))}
        </div>
      </div>
    </section>
  )
}
