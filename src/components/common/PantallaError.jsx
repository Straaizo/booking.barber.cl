import { useEffect } from 'react'
import { useRouteError } from 'react-router-dom'
import { esErrorDeVersion, recargarPorVersionNueva } from '../../services/recuperacionVersion'

// Reemplaza la pantalla técnica de React Router ("Unexpected Application
// Error") por una que la persona entiende y de la que puede salir sola.
export function PantallaError() {
  const error = useRouteError()
  const porVersion = esErrorDeVersion(error)

  useEffect(() => {
    if (porVersion) recargarPorVersionNueva()
  }, [porVersion])

  return (
    <div className="flex min-h-dvh items-center justify-center bg-hueso px-6 text-center">
      <div className="max-w-sm">
        <p className="font-display text-2xl text-negro-barbero">
          {porVersion ? 'Hay una versión nueva' : 'Algo no cargó bien'}
        </p>
        <p className="mt-2 text-[15px] text-gris-calido-500">
          {porVersion
            ? 'Actualiza para seguir con la última versión. Tu sesión se mantiene.'
            : 'Vuelve a intentarlo. Si sigue pasando, revisa tu conexión.'}
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-12 rounded-xl bg-negro-barbero px-5 text-base font-semibold text-hueso active:opacity-90"
          >
            {porVersion ? 'Actualizar' : 'Reintentar'}
          </button>
          <a href="/login" className="flex min-h-12 items-center justify-center text-[15px] text-gris-calido-500">
            Ir al inicio
          </a>
        </div>
      </div>
    </div>
  )
}
