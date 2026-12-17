import { useNovedadesPublicas } from '../hooks/useNovedadesPublicas'
import { AlEntrar } from './Chat'

// `fecha` llega como "AAAA-MM-DD": se arma en hora local para no correr el mes
// en Chile (UTC-3/-4), mismo criterio que `utils/horaLocal.js`.
function formatoMesAno(fechaISO) {
  const [anio, mes] = fechaISO.split('-').map(Number)
  return new Date(anio, mes - 1, 1).toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })
}

// "Seguimos construyendo": una tarjeta por cada novedad activa del panel de
// superadmin. Sin novedades (o con error) la sección no se muestra.
export function Novedades() {
  const { data: novedades, isLoading, isError } = useNovedadesPublicas()
  if (isLoading || isError || !novedades?.length) return null

  return (
    <section className="lp-seccion">
      <div className="lp-contenido flex flex-col gap-20 md:gap-24">
        {novedades.map((novedad, indice) => (
          <AlEntrar
            key={novedad.id}
            className={`grid items-center gap-8 md:gap-14 ${novedad.imagen_url ? 'md:grid-cols-2' : ''}`}
          >
            <div className={indice % 2 === 1 && novedad.imagen_url ? 'md:order-2' : ''}>
              <p className="lp-eyebrow">
                {indice === 0 ? 'Seguimos construyendo' : novedad.etiqueta || 'Novedad'}
              </p>
              <h2 className="lp-h3 mt-3">{novedad.titulo}</h2>
              <p className="lp-cuerpo mt-4 max-w-[34rem] text-lp-ink-2">{novedad.descripcion}</p>
              <p className="mt-4 text-[13px] text-lp-muted first-letter:uppercase">{formatoMesAno(novedad.fecha)}</p>
            </div>
            {novedad.imagen_url && (
              <img
                src={novedad.imagen_url}
                alt={novedad.titulo}
                loading="lazy"
                decoding="async"
                className="aspect-[3/2] w-full rounded-[28px] bg-lp-sand object-cover"
              />
            )}
          </AlEntrar>
        ))}
      </div>
    </section>
  )
}
