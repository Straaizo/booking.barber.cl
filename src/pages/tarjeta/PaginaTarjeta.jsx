import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { supabase } from '../../services/supabaseClient'
import { Loader } from '../../components/common/Loader'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { TarjetaSellos, COLOR_TARJETA_POR_DEFECTO } from '../../components/fidelidad/TarjetaSellos'
import { linkGoogleMaps, linkWaze, linkWhatsApp } from '../../utils/formatos'
import { ES_IOS } from '../../services/pushService'

// Se enciende con VITE_GOOGLE_WALLET_ACTIVO=1 cuando la cuenta de emisor de
// Google Wallet está configurada (ver supabase/functions/google-wallet-tarjeta).
const GOOGLE_WALLET_ACTIVO = import.meta.env.VITE_GOOGLE_WALLET_ACTIVO === '1'

function BotonGoogleWallet({ token }) {
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)

  async function agregar() {
    setError(null)
    setCargando(true)
    try {
      const { data, error: errorFuncion } = await supabase.functions.invoke('google-wallet-tarjeta', { body: { token } })
      if (errorFuncion || !data?.url) throw errorFuncion ?? new Error('Sin link')
      window.location.href = data.url
    } catch {
      setError('No pudimos abrir Google Wallet. Intenta de nuevo en un momento.')
      setCargando(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={agregar}
        disabled={cargando}
        className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-white/20 bg-black px-5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <rect x="2" y="5" width="20" height="4" rx="2" fill="#4285F4" />
          <rect x="2" y="9" width="20" height="4" rx="2" fill="#34A853" />
          <rect x="2" y="13" width="20" height="4" rx="2" fill="#FBBC04" />
          <rect x="2" y="15" width="20" height="5" rx="2.5" fill="#EA4335" />
        </svg>
        {cargando ? 'Abriendo Google Wallet…' : 'Agregar a Google Wallet'}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-center text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  )
}

function useTarjetaPublica(token) {
  return useQuery({
    queryKey: ['tarjeta_publica', token],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('tarjeta_fidelidad_publica', { p_token: token })
      if (error) throw error
      return data?.[0] ?? null
    },
    enabled: /^[0-9a-f]{32}$/.test(token ?? ''),
    refetchOnWindowFocus: true,
  })
}

const PILDORA =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-sm text-hueso transition-colors hover:bg-white/10'

function Paso({ numero, titulo, detalle, color }) {
  return (
    <li className="flex gap-3">
      <span
        className="numeros-tabulares flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-hueso"
        style={{ background: color }}
      >
        {numero}
      </span>
      <div>
        <p className="text-sm font-medium text-hueso">{titulo}</p>
        <p className="text-sm text-gris-calido-300">{detalle}</p>
      </div>
    </li>
  )
}

export function PaginaTarjeta() {
  const { token } = useParams()
  const { data: tarjeta, isLoading, isError } = useTarjetaPublica(token)
  const sinMovimiento = usePrefersReducedMotion()

  useEffect(() => {
    document.title = tarjeta ? `Tarjeta de sellos · ${tarjeta.barberia_nombre}` : 'Tarjeta de sellos'
  }, [tarjeta])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-negro-barbero">
        <Loader label="Cargando tu tarjeta" />
      </div>
    )
  }

  if (isError || !tarjeta) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-negro-barbero px-6 text-center text-hueso">
        <p className="font-display text-2xl font-light">No encontramos esta tarjeta</p>
        <p className="max-w-xs text-sm text-gris-calido-300">
          Revisa que el link esté completo o pídele uno nuevo a tu barbería.
        </p>
        <Link to="/" className="text-sm text-cobre-claro underline underline-offset-4">
          Ir a Booking Barber
        </Link>
      </div>
    )
  }

  const color = tarjeta.color_primario || COLOR_TARJETA_POR_DEFECTO
  const meta = tarjeta.sellos_meta
  const marcados = Math.min(tarjeta.sellos, meta)
  const completa = tarjeta.sellos >= meta
  const faltan = meta - marcados
  const porcentaje = Math.round((marcados / meta) * 100)

  return (
    <div className="relative min-h-screen overflow-hidden bg-negro-barbero text-hueso">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/3 rounded-full opacity-25 blur-[120px]"
        style={{ background: color }}
      />

      <main className="relative mx-auto grid max-w-5xl gap-8 px-4 py-10 md:py-16 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start lg:gap-14">
        <motion.div
          initial={sinMovimiento ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mx-auto w-full max-w-sm lg:sticky lg:top-16 lg:max-w-none"
        >
          <TarjetaSellos
            barberiaNombre={tarjeta.barberia_nombre}
            logoUrl={tarjeta.logo_url}
            color={color}
            clienteNombre={tarjeta.cliente_nombre}
            sellos={tarjeta.sellos}
            meta={meta}
            premio={tarjeta.premio}
            canjes={tarjeta.canjes}
          />
          {!tarjeta.programa_activo && (
            <p className="mt-4 text-center text-xs text-gris-calido-400">
              La barbería pausó la tarjeta de sellos por ahora.
            </p>
          )}
        </motion.div>

        <motion.div
          initial={sinMovimiento ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
          className="mx-auto flex w-full max-w-sm flex-col gap-8 lg:max-w-none"
        >
          <section>
            <p className="versalitas text-xs tracking-[0.18em] text-gris-calido-400">Tu progreso</p>
            <p className="font-display mt-2 text-3xl font-light leading-tight md:text-4xl">
              {completa ? (
                <>
                  ¡Tu <span className="italic">{tarjeta.premio.toLowerCase()}</span> te espera!
                </>
              ) : (
                <>
                  {faltan === 1 ? 'Una visita más' : `${faltan} visitas más`} y ganas{' '}
                  <span className="italic">{tarjeta.premio.toLowerCase()}</span>
                </>
              )}
            </p>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={sinMovimiento ? false : { width: 0 }}
                animate={{ width: `${porcentaje}%` }}
                transition={{ duration: 0.9, delay: 0.4, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ background: color }}
              />
            </div>
            <p className="numeros-tabulares mt-2 text-sm text-gris-calido-300">
              {marcados} de {meta} sellos
            </p>
          </section>

          <Link
            to={`/${tarjeta.barberia_slug}`}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl text-sm font-semibold text-hueso shadow-lg transition-opacity hover:opacity-90"
            style={{ background: color }}
          >
            {completa ? 'Reservar y canjear mi premio' : 'Reservar mi próxima hora'}
          </Link>

          {GOOGLE_WALLET_ACTIVO && !ES_IOS && <BotonGoogleWallet token={token} />}

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="versalitas text-xs tracking-[0.18em] text-gris-calido-400">Cómo funciona</p>
            <ol className="mt-4 flex flex-col gap-4">
              <Paso numero="1" color={color} titulo="Vienes a la barbería" detalle="Cada visita atendida suma un sello automáticamente." />
              <Paso numero="2" color={color} titulo={`Completas ${meta} sellos`} detalle="Tu tarjeta se actualiza sola en este mismo link." />
              <Paso numero="3" color={color} titulo="Canjeas tu premio" detalle={`Muestra esta tarjeta y recibe: ${tarjeta.premio}.`} />
            </ol>
          </section>

          {(tarjeta.direccion || tarjeta.telefono_whatsapp) && (
            <section>
              <p className="versalitas text-xs tracking-[0.18em] text-gris-calido-400">{tarjeta.barberia_nombre}</p>
              {tarjeta.direccion && (
                <p className="mt-2 flex items-center gap-2 text-sm text-gris-calido-200">
                  <span aria-hidden="true">📍</span>
                  {tarjeta.direccion}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {tarjeta.direccion && (
                  <>
                    <a href={linkGoogleMaps(tarjeta.direccion)} target="_blank" rel="noreferrer" className={PILDORA}>
                      <span aria-hidden="true">🗺️</span> Google Maps
                    </a>
                    <a href={linkWaze(tarjeta.direccion)} target="_blank" rel="noreferrer" className={PILDORA}>
                      <span aria-hidden="true">🚗</span> Waze
                    </a>
                  </>
                )}
                {tarjeta.telefono_whatsapp && (
                  <a
                    href={linkWhatsApp(tarjeta.telefono_whatsapp, `Hola, tengo una consulta para ${tarjeta.barberia_nombre}`)}
                    target="_blank"
                    rel="noreferrer"
                    className={PILDORA}
                  >
                    <span aria-hidden="true">💬</span> WhatsApp
                  </a>
                )}
              </div>
            </section>
          )}

          <p className="text-xs text-gris-calido-500">
            {GOOGLE_WALLET_ACTIVO && !ES_IOS
              ? 'Al guardarla en Google Wallet, tus sellos se actualizan solos después de cada visita.'
              : 'Consejo: guarda esta página en la pantalla de inicio de tu teléfono para tenerla siempre a mano.'}
          </p>
        </motion.div>
      </main>

      <p className="relative pb-8 text-center text-[11px] text-gris-calido-500">Booking Barber</p>
    </div>
  )
}
