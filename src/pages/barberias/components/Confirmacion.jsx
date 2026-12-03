import { motion } from 'framer-motion'
import { TextReveal } from '../../../components/animations/TextReveal'
import { EASE_REBOTE } from '../../../components/animations/easing'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../../services/supabaseClient'

function useProgramaFidelidadPublico(barberiaId) {
  return useQuery({
    queryKey: ['programa_fidelidad_publico', barberiaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('programas_fidelidad')
        .select('sellos_meta, premio')
        .eq('barberia_id', barberiaId)
        .eq('activo', 1)
        .maybeSingle()
      if (error) throw error
      return data
    },
    enabled: Number.isInteger(barberiaId),
  })
}

export function Confirmacion({ resumen, barberiaId }) {
  const { data: programa } = useProgramaFidelidadPublico(barberiaId)
  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.6, ease: EASE_REBOTE }}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-verde-barberia text-2xl text-hueso"
      >
        ✓
      </motion.div>

      <TextReveal
        texto="¡Reserva confirmada!"
        as="h2"
        className="font-display text-2xl font-light tracking-tight text-[var(--pb-texto)] md:text-3xl"
      />

      <p className="max-w-sm border-t border-cobre/25 pt-4 text-sm text-[var(--pb-texto-secundario)]">
        {resumen}
      </p>
      <p className="versalitas text-xs text-[var(--pb-texto-sutil)]">
        Te esperamos. Cualquier cambio, contacta directamente a la barbería.
      </p>
      {programa && (
        <p className="max-w-sm rounded-xl border border-cobre/30 bg-cobre/10 px-4 py-3 text-sm text-[var(--pb-texto)]">
          🎁 Esta barbería tiene tarjeta de sellos: cada visita suma uno y al completar {programa.sellos_meta} ganas{' '}
          <strong>{programa.premio}</strong>.
        </p>
      )}
    </div>
  )
}
