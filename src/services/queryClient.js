import { MutationCache, QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  // Cualquier cambio guardado en el panel (servicios, horarios, barberos,
  // ofertas, personalización…) refresca la página pública y la vista previa
  // de Personalización, sin tener que volver a guardar ahí.
  mutationCache: new MutationCache({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['barberia'] })
      queryClient.invalidateQueries({ queryKey: ['personalizacion_admin'] })
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
})
