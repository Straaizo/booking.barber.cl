import { motion } from 'framer-motion'
import { EASE_ENTRADA } from '../../../components/animations/easing'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'

const VARIANTES_PILL = {
  primario: 'bg-lp-copper text-lp-cream hover:brightness-110',
  secundario: 'border border-lp-ink text-lp-ink hover:bg-lp-ink hover:text-lp-cream',
  oscuro: 'bg-lp-ink text-lp-cream hover:bg-lp-ink-2',
  claro: 'border border-lp-cream/70 text-lp-cream hover:bg-lp-cream hover:text-lp-ink',
}

export function Pill({ variante = 'primario', compacto = false, className = '', ...props }) {
  return (
    <a
      data-cursor="boton"
      className={`inline-flex items-center justify-center rounded-full text-center font-bold transition-[background-color,color,filter] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-copper-2 ${
        compacto ? 'min-h-11 px-5 text-sm' : 'min-h-[54px] px-7 text-[15px]'
      } ${VARIANTES_PILL[variante]} ${className}`}
      {...props}
    />
  )
}

// Burbuja de chat: izquierda = quien pregunta (cliente), derecha = quien
// responde (barbería). La esquina inferior del lado del emisor queda casi recta.
export function Burbuja({ lado = 'izq', className = '', children }) {
  const forma = lado === 'izq' ? 'rounded-[18px] rounded-bl-[5px]' : 'ml-auto rounded-[18px] rounded-br-[5px]'
  return <div className={`w-fit max-w-[85%] px-4 py-3 ${forma} ${className}`}>{children}</div>
}

// Aparece al entrar en pantalla, uno tras otro según `indice`.
export function AlEntrar({ indice = 0, className = '', children }) {
  const prefiereReducido = usePrefersReducedMotion()
  if (prefiereReducido) return <div className={className}>{children}</div>
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: indice * 0.08, ease: EASE_ENTRADA }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// Par pregunta → respuesta; `oscuro` para secciones fondo ink.
export function ParConversacion({ pregunta, children, oscuro = false, indice = 0 }) {
  return (
    <div className="flex flex-col gap-3">
      <AlEntrar indice={indice * 2}>
        <Burbuja lado="izq" className={oscuro ? 'bg-lp-ink-2 text-lp-cream' : 'bg-lp-sand text-lp-ink'}>
          <p className="text-[15px] leading-snug md:text-base">{pregunta}</p>
        </Burbuja>
      </AlEntrar>
      <AlEntrar indice={indice * 2 + 1}>
        <Burbuja lado="der" className={oscuro ? 'bg-lp-cream text-lp-ink' : 'bg-lp-ink text-lp-cream'}>
          <div className="text-[15px] leading-snug md:text-base">{children}</div>
        </Burbuja>
      </AlEntrar>
    </div>
  )
}
