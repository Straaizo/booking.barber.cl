import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../../services/supabaseClient'

// Tarjeta de sellos (ver 20261203000000_tarjeta_sellos.sql y
// 20261217000000_sellos_manual_y_presencial.sql): la tarjeta se entrega a mano;
// desde ahí la base suma el sello sola al marcar una reserva como atendida.

export const PROGRAMA_POR_DEFECTO = { activo: 0, sellos_meta: 10, premio: 'Corte gratis' }

export function useProgramaFidelidad(barberiaId) {
  return useQuery({
    queryKey: ['programa_fidelidad', barberiaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('programas_fidelidad')
        .select('activo, sellos_meta, premio')
        .eq('barberia_id', barberiaId)
        .maybeSingle()
      if (error) throw error
      return data ?? PROGRAMA_POR_DEFECTO
    },
    enabled: Boolean(barberiaId),
  })
}

export function useGuardarProgramaFidelidad(barberiaId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ activo, sellosMeta, premio }) => {
      const { error } = await supabase.rpc('guardar_programa_fidelidad', {
        p_activo: activo,
        p_sellos_meta: sellosMeta,
        p_premio: premio,
      })
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['programa_fidelidad', barberiaId] }),
  })
}

export function useTarjetasFidelidad(barberiaId) {
  return useQuery({
    queryKey: ['tarjetas_fidelidad', barberiaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tarjetas_fidelidad')
        .select('id, cliente_nombre, cliente_telefono, token, sellos, canjes, updated_at')
        .eq('barberia_id', barberiaId)
        .order('sellos', { ascending: false })
        .order('updated_at', { ascending: false })
      if (error) throw error
      return data
    },
    enabled: Boolean(barberiaId),
  })
}

// Nombre, logo y color de marca para la vista previa de la tarjeta.
export function useMarcaBarberia(barberiaId) {
  return useQuery({
    queryKey: ['marca_barberia', barberiaId],
    queryFn: async () => {
      const [barberia, personalizacion] = await Promise.all([
        supabase.from('barberias').select('nombre, logo_url, plan_id').eq('id', barberiaId).single(),
        supabase.from('personalizacion').select('color_primario').eq('barberia_id', barberiaId).maybeSingle(),
      ])
      if (barberia.error) throw barberia.error
      return {
        nombre: barberia.data.nombre,
        logoUrl: barberia.data.logo_url,
        planId: barberia.data.plan_id,
        color: personalizacion.data?.color_primario ?? null,
      }
    },
    enabled: Boolean(barberiaId),
    staleTime: 5 * 60 * 1000,
  })
}

export function useClientesFrecuentes(barberiaId) {
  return useQuery({
    queryKey: ['clientes_frecuentes', barberiaId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('clientes_frecuentes_fidelidad')
      if (error) throw error
      return data
    },
    enabled: Boolean(barberiaId),
  })
}

export function useDarTarjeta(barberiaId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ telefono, contarAnteriores }) => {
      const { data, error } = await supabase.rpc('dar_tarjeta_fidelidad', {
        p_telefono: telefono,
        p_contar_anteriores: contarAnteriores,
      })
      if (error) throw error
      return data?.[0]
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tarjetas_fidelidad', barberiaId] })
      queryClient.invalidateQueries({ queryKey: ['clientes_frecuentes', barberiaId] })
    },
  })
}

export function useCanjearPremio(barberiaId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (tarjetaId) => {
      const { data, error } = await supabase.rpc('canjear_premio_fidelidad', { p_tarjeta_id: tarjetaId })
      if (error) throw error
      return data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tarjetas_fidelidad', barberiaId] }),
  })
}
