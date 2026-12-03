import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Loader } from '../../components/common/Loader'
import { Interruptor } from '../../components/panel/Interruptor'
import { ModalConfirmacion } from '../../components/panel/ModalConfirmacion'
import { ModalFormulario } from '../../components/panel/ModalFormulario'
import { TarjetaSellos } from '../../components/fidelidad/TarjetaSellos'
import { linkWhatsApp } from '../../utils/formatos'
import { tieneTarjetaSellos } from '../../utils/planes'
import {
  PROGRAMA_POR_DEFECTO,
  useProgramaFidelidad,
  useGuardarProgramaFidelidad,
  useTarjetasFidelidad,
  useCanjearPremio,
  useMarcaBarberia,
  useClientesFrecuentes,
  useDarTarjeta,
} from './hooks/useFidelidad'

const PREMIOS_SUGERIDOS = ['Corte gratis', 'Barba gratis', '50% en tu próximo corte']
const ETIQUETA = 'text-xs font-semibold uppercase tracking-[0.07em] text-gris-calido-500'
const TARJETA_BLANCA = 'rounded-2xl border border-gris-calido-200 bg-white'

function linkTarjeta(token) {
  return `${window.location.origin}/tarjeta/${token}`
}

function telefonoLegible(telefono) {
  const local = telefono.replace(/^56/, '')
  return `+56 ${local.slice(0, 1)} ${local.slice(1, 5)} ${local.slice(5)}`
}

function primerNombre(nombre) {
  return nombre.trim().split(/\s+/)[0]
}

function haceCuanto(fechaISO) {
  const dias = Math.floor((Date.now() - new Date(fechaISO).getTime()) / 86_400_000)
  if (dias <= 0) return 'hoy'
  if (dias === 1) return 'ayer'
  if (dias < 30) return `hace ${dias} días`
  const meses = Math.floor(dias / 30)
  return `hace ${meses} ${meses === 1 ? 'mes' : 'meses'}`
}

function mensajeTarjeta({ nombre, barberia, sellos, meta, premio, token }) {
  const url = linkTarjeta(token)
  return sellos >= meta
    ? `Hola ${primerNombre(nombre)}, ¡completaste tu tarjeta de sellos en ${barberia}! Tu premio: ${premio}. Mírala aquí: ${url}`
    : `Hola ${primerNombre(nombre)}, esta es tu tarjeta de sellos de ${barberia}. Cada visita suma un sello y al completar ${meta} ganas ${premio}. Llevas ${sellos}: ${url}`
}

function Avatar({ nombre }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cobre/10 font-display text-base text-cobre-texto"
    >
      {nombre.trim().charAt(0).toUpperCase()}
    </span>
  )
}

function Progreso({ sellos, meta }) {
  const porcentaje = Math.min(100, Math.round((Math.min(sellos, meta) / meta) * 100))
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-gris-calido-100">
        <div className="h-full rounded-full bg-cobre transition-all" style={{ width: `${porcentaje}%` }} />
      </div>
      <span className="numeros-tabulares w-12 shrink-0 text-right text-sm font-semibold text-negro-barbero">
        {Math.min(sellos, meta)}/{meta}
      </span>
    </div>
  )
}

function Estadistica({ valor, etiqueta, destacado = false }) {
  return (
    <div className={`${TARJETA_BLANCA} px-4 py-3`}>
      <p className={`numeros-tabulares font-display text-2xl ${destacado ? 'text-cobre-texto' : 'text-negro-barbero'}`}>{valor}</p>
      <p className="text-xs text-gris-calido-500">{etiqueta}</p>
    </div>
  )
}

function ComoFunciona({ meta, premio }) {
  const pasos = [
    ['Atiendes al cliente', 'Al marcar su reserva como atendida, se suma un sello solo.'],
    ['Le envías su tarjeta', 'Desde la lista, por WhatsApp. Él ve sus sellos en un link.'],
    [`Completa ${meta} sellos`, `Aparece "Premio listo" y canjeas: ${premio}.`],
  ]
  return (
    <div className={`${TARJETA_BLANCA} p-5`}>
      <p className={ETIQUETA}>Cómo funciona</p>
      <ol className="mt-4 flex flex-col gap-4">
        {pasos.map(([titulo, detalle], i) => (
          <li key={titulo} className="flex gap-3">
            <span className="numeros-tabulares flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-negro-barbero text-xs font-semibold text-hueso">
              {i + 1}
            </span>
            <div>
              <p className="text-sm font-medium text-negro-barbero">{titulo}</p>
              <p className="text-sm text-gris-calido-500">{detalle}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Configuracion({ borrador, setBorrador, cambiado, guardando, mensaje, onGuardar }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onGuardar()
      }}
      className={`${TARJETA_BLANCA} divide-y divide-gris-calido-100`}
    >
      <div className="flex items-center justify-between gap-4 p-5">
        <div>
          <p className="font-medium text-negro-barbero">Tarjeta activa</p>
          <p className="text-sm text-gris-calido-500">
            {borrador.activo ? 'Cada atención suma un sello.' : 'Pausada: no se suman sellos nuevos.'}
          </p>
        </div>
        <Interruptor
          activo={borrador.activo}
          onCambiar={(activo) => setBorrador((b) => ({ ...b, activo }))}
          etiqueta="Tarjeta activa"
        />
      </div>

      <div className="flex items-center justify-between gap-4 p-5">
        <div>
          <p className="font-medium text-negro-barbero">Sellos para ganar</p>
          <p className="text-sm text-gris-calido-500">Entre 3 y 20.</p>
        </div>
        <div className="flex items-center rounded-xl border border-gris-calido-200">
          <button
            type="button"
            aria-label="Menos sellos"
            disabled={borrador.meta <= 3}
            onClick={() => setBorrador((b) => ({ ...b, meta: b.meta - 1 }))}
            className="flex h-11 w-11 items-center justify-center text-lg text-gris-calido-700 disabled:opacity-30"
          >
            −
          </button>
          <span className="numeros-tabulares w-10 text-center font-display text-xl text-negro-barbero">{borrador.meta}</span>
          <button
            type="button"
            aria-label="Más sellos"
            disabled={borrador.meta >= 20}
            onClick={() => setBorrador((b) => ({ ...b, meta: b.meta + 1 }))}
            className="flex h-11 w-11 items-center justify-center text-lg text-gris-calido-700 disabled:opacity-30"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 p-5">
        <label htmlFor="premio-fidelidad" className="font-medium text-negro-barbero">
          Premio
        </label>
        <input
          id="premio-fidelidad"
          type="text"
          value={borrador.premio}
          maxLength={60}
          onChange={(e) => setBorrador((b) => ({ ...b, premio: e.target.value }))}
          placeholder="Ej: Corte gratis"
          className="min-h-11 rounded-xl border border-gris-calido-200 bg-white px-3.5 text-negro-barbero outline-none focus:border-cobre"
        />
        <div className="flex flex-wrap gap-2">
          {PREMIOS_SUGERIDOS.map((sugerido) => (
            <button
              key={sugerido}
              type="button"
              onClick={() => setBorrador((b) => ({ ...b, premio: sugerido }))}
              className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                borrador.premio === sugerido
                  ? 'border-cobre bg-cobre/10 text-cobre-texto'
                  : 'border-gris-calido-200 text-gris-calido-600 hover:border-cobre'
              }`}
            >
              {sugerido}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <span
          role={mensaje?.tipo === 'error' ? 'alert' : undefined}
          className={`text-sm ${mensaje?.tipo === 'error' ? 'text-red-700' : mensaje ? 'text-verde-barberia' : 'text-gris-calido-400'}`}
        >
          {mensaje?.texto ?? (cambiado ? 'Tienes cambios sin guardar.' : 'Todo guardado.')}
        </span>
        <button
          type="submit"
          disabled={!cambiado || guardando}
          className="min-h-11 rounded-xl bg-negro-barbero px-5 text-sm font-semibold text-hueso transition-colors hover:bg-cobre disabled:cursor-not-allowed disabled:opacity-40"
        >
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  )
}

function FilaConTarjeta({ tarjeta, meta, premio, barberia, onCanjear }) {
  const [copiado, setCopiado] = useState(false)
  const completa = tarjeta.sellos >= meta

  async function copiar() {
    const url = linkTarjeta(tarjeta.token)
    try {
      await navigator.clipboard.writeText(url)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1800)
    } catch {
      window.prompt('Copia el link de la tarjeta:', url)
    }
  }

  return (
    <li className={`grid gap-3 px-4 py-4 md:grid-cols-[minmax(0,1fr)_11rem_17rem] md:items-center md:gap-6 md:px-5 ${completa ? 'bg-cobre/5' : ''}`}>
      <div className="flex min-w-0 items-center gap-3">
        <Avatar nombre={tarjeta.cliente_nombre} />
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-medium text-negro-barbero">
            <span className="truncate">{tarjeta.cliente_nombre}</span>
            {completa && (
              <span className="rounded-full bg-cobre px-2 py-0.5 text-[11px] font-semibold text-hueso">🎁 Premio listo</span>
            )}
          </p>
          <p className="numeros-tabulares truncate text-sm text-gris-calido-500">
            {telefonoLegible(tarjeta.cliente_telefono)}
            {tarjeta.canjes > 0 && ` · ${tarjeta.canjes} canjeado${tarjeta.canjes === 1 ? '' : 's'}`}
          </p>
        </div>
      </div>

      <Progreso sellos={tarjeta.sellos} meta={meta} />

      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        {completa && (
          <button
            type="button"
            onClick={() => onCanjear(tarjeta)}
            className="min-h-10 rounded-lg bg-cobre px-3 text-sm font-semibold text-hueso transition-colors hover:bg-cobre-oscuro"
          >
            Canjear
          </button>
        )}
        <a
          href={linkWhatsApp(
            tarjeta.cliente_telefono,
            mensajeTarjeta({ nombre: tarjeta.cliente_nombre, barberia, sellos: tarjeta.sellos, meta, premio, token: tarjeta.token })
          )}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-10 items-center rounded-lg border border-gris-calido-200 px-3 text-sm text-gris-calido-700 transition-colors hover:border-cobre hover:text-cobre-texto"
        >
          WhatsApp
        </a>
        <button
          type="button"
          onClick={copiar}
          className="min-h-10 rounded-lg border border-gris-calido-200 px-3 text-sm text-gris-calido-700 transition-colors hover:border-cobre hover:text-cobre-texto"
        >
          {copiado ? 'Copiado ✓' : 'Copiar link'}
        </button>
      </div>
    </li>
  )
}

function FilaFrecuente({ cliente, onDar }) {
  return (
    <li className="flex items-center gap-3 px-4 py-4 md:px-5">
      <Avatar nombre={cliente.cliente_nombre} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-negro-barbero">{cliente.cliente_nombre}</p>
        <p className="numeros-tabulares truncate text-sm text-gris-calido-500">
          {cliente.visitas} visita{cliente.visitas === 1 ? '' : 's'} · última {haceCuanto(cliente.ultima_visita)}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onDar(cliente)}
        className="min-h-10 shrink-0 rounded-lg bg-negro-barbero px-3 text-sm font-semibold text-hueso transition-colors hover:bg-cobre"
      >
        Dar tarjeta
      </button>
    </li>
  )
}

function ModalDarTarjeta({ cliente, programa, barberia, onCerrar, barberiaId }) {
  const dar = useDarTarjeta(barberiaId)
  const [contar, setContar] = useState(true)
  const [resultado, setResultado] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    setContar(true)
    setResultado(null)
    setError(null)
  }, [cliente])

  if (!cliente) return <ModalFormulario abierto={false} titulo="Dar tarjeta" onCerrar={onCerrar} />

  async function entregar() {
    setError(null)
    try {
      const entregada = await dar.mutateAsync({ telefono: cliente.cliente_telefono, contarAnteriores: contar })
      setResultado(entregada)
    } catch (e) {
      setError(e?.message || 'No se pudo entregar la tarjeta.')
    }
  }

  return (
    <ModalFormulario abierto titulo={`Tarjeta para ${primerNombre(cliente.cliente_nombre)}`} onCerrar={onCerrar} ancho="md">
      {resultado ? (
        <div className="mt-4 flex flex-col gap-4">
          <p className="text-[15px] text-gris-calido-700">
            ¡Listo! {primerNombre(cliente.cliente_nombre)} ya tiene su tarjeta con {resultado.sellos} sello
            {resultado.sellos === 1 ? '' : 's'}. Envíasela para que la guarde.
          </p>
          <a
            href={linkWhatsApp(
              cliente.cliente_telefono,
              mensajeTarjeta({
                nombre: cliente.cliente_nombre,
                barberia,
                sellos: resultado.sellos,
                meta: programa.sellos_meta,
                premio: programa.premio,
                token: resultado.token,
              })
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#25D366] px-5 text-sm font-semibold text-white"
          >
            Enviar por WhatsApp
          </a>
          <button type="button" onClick={onCerrar} className="min-h-11 text-sm text-gris-calido-500">
            Cerrar
          </button>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          <p className="text-[15px] text-gris-calido-700">
            {cliente.cliente_nombre} vino {cliente.visitas} {cliente.visitas === 1 ? 'vez' : 'veces'}. ¿Con cuántos sellos parte?
          </p>
          {[
            [true, 'Contar sus visitas anteriores', 'Cada visita atendida ya registrada suma un sello.'],
            [false, 'Empezar desde cero', 'Parte con 0 sellos; suma desde su próxima visita.'],
          ].map(([valor, titulo, detalle]) => (
            <button
              key={titulo}
              type="button"
              onClick={() => setContar(valor)}
              className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                contar === valor ? 'border-cobre bg-cobre/5' : 'border-gris-calido-200'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  contar === valor ? 'border-cobre' : 'border-gris-calido-300'
                }`}
              >
                {contar === valor && <span className="h-2.5 w-2.5 rounded-full bg-cobre" />}
              </span>
              <span>
                <span className="block text-sm font-medium text-negro-barbero">{titulo}</span>
                <span className="block text-sm text-gris-calido-500">{detalle}</span>
              </span>
            </button>
          ))}
          <p className="text-xs text-gris-calido-400">
            Las visitas muy antiguas ya archivadas no se cuentan como sellos.
          </p>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={entregar}
            disabled={dar.isPending}
            className="mt-1 min-h-12 rounded-xl bg-negro-barbero px-5 text-sm font-semibold text-hueso transition-colors hover:bg-cobre disabled:opacity-60"
          >
            {dar.isPending ? 'Entregando…' : 'Entregar tarjeta'}
          </button>
        </div>
      )}
    </ModalFormulario>
  )
}

export function PanelFidelidad({ esDueno = false }) {
  const { perfil } = useAuth()
  const barberiaId = perfil?.barberia_id
  const { data: programa, isLoading: cargandoPrograma } = useProgramaFidelidad(barberiaId)
  const { data: marca, isLoading: cargandoMarca } = useMarcaBarberia(barberiaId)
  const { data: tarjetas, isLoading: cargandoTarjetas, isError: errorTarjetas } = useTarjetasFidelidad(barberiaId)
  const { data: frecuentes, isLoading: cargandoFrecuentes } = useClientesFrecuentes(barberiaId)
  const guardar = useGuardarProgramaFidelidad(barberiaId)
  const canjear = useCanjearPremio(barberiaId)

  const guardado = programa ?? PROGRAMA_POR_DEFECTO
  const [borrador, setBorrador] = useState({ activo: false, meta: 10, premio: 'Corte gratis' })
  const [mensaje, setMensaje] = useState(null)
  const [pestana, setPestana] = useState('tarjetas')
  const [busqueda, setBusqueda] = useState('')
  const [aCanjear, setACanjear] = useState(null)
  const [aDar, setADar] = useState(null)
  const [errorCanje, setErrorCanje] = useState(null)

  useEffect(() => {
    setBorrador({ activo: Boolean(guardado.activo), meta: guardado.sellos_meta, premio: guardado.premio })
  }, [guardado.activo, guardado.sellos_meta, guardado.premio])

  useEffect(() => {
    if (!mensaje || mensaje.tipo === 'error') return
    const t = setTimeout(() => setMensaje(null), 2500)
    return () => clearTimeout(t)
  }, [mensaje])

  const cambiado =
    borrador.activo !== Boolean(guardado.activo) ||
    borrador.meta !== guardado.sellos_meta ||
    borrador.premio.trim() !== guardado.premio

  // El panel muestra lo guardado; la vista previa del dueño, lo que está editando.
  const meta = guardado.sellos_meta
  const premio = guardado.premio
  const activo = Boolean(guardado.activo)
  const nombreBarberia = marca?.nombre ?? 'Tu barbería'

  const sinTarjeta = useMemo(() => (frecuentes ?? []).filter((c) => !c.tarjeta_id), [frecuentes])
  const premiosListos = (tarjetas ?? []).filter((t) => t.sellos >= meta).length
  const premiosCanjeados = (tarjetas ?? []).reduce((total, t) => total + t.canjes, 0)

  const texto = busqueda.trim().toLowerCase()
  const digitos = texto.replace(/\D/g, '')
  const coincide = (nombre, telefono) =>
    !texto || nombre.toLowerCase().includes(texto) || (digitos && telefono.includes(digitos))
  const tarjetasFiltradas = (tarjetas ?? []).filter((t) => coincide(t.cliente_nombre, t.cliente_telefono))
  const frecuentesFiltrados = sinTarjeta.filter((c) => coincide(c.cliente_nombre, c.cliente_telefono))

  async function guardarCambios() {
    setMensaje(null)
    try {
      await guardar.mutateAsync({ activo: borrador.activo, sellosMeta: borrador.meta, premio: borrador.premio.trim() })
      setMensaje({ tipo: 'ok', texto: 'Cambios guardados.' })
    } catch (error) {
      setMensaje({ tipo: 'error', texto: error?.message || 'No se pudo guardar. Intenta de nuevo.' })
    }
  }

  async function confirmarCanje() {
    setErrorCanje(null)
    try {
      await canjear.mutateAsync(aCanjear.id)
    } catch (error) {
      setErrorCanje(error?.message || 'No se pudo canjear. Intenta de nuevo.')
    } finally {
      setACanjear(null)
    }
  }

  if (cargandoPrograma || cargandoMarca) {
    return (
      <div className="py-16">
        <Loader label="Cargando tarjeta de sellos" />
      </div>
    )
  }

  if (marca && !tieneTarjetaSellos(marca.planId)) {
    return (
      <div className="mx-auto max-w-5xl">
        <h1 className="font-display text-[28px] font-light leading-tight tracking-tight text-negro-barbero md:text-3xl">
          Tarjeta de sellos
        </h1>
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
          <div className="rounded-2xl border border-dashed border-cobre/40 bg-cobre/5 p-6">
            <p className="text-[15px] text-gris-calido-700">
              Premia a los clientes que vuelven: cada visita suma un sello y al completar la tarjeta ganan un premio.
              Tus clientes la reciben por link y, en Android, la pueden guardar en Google Wallet.
            </p>
            <p className="mt-3 text-[15px] text-gris-calido-700">
              Disponible en el plan <strong>Estudio</strong>. Si ya tenías clientes con tarjeta, sus sellos siguen
              guardados y vuelven a funcionar apenas subas de plan.
            </p>
            <p className="mt-3 text-xs text-gris-calido-500">Habla con el administrador de la plataforma para mejorar tu plan.</p>
          </div>
          <aside>
            <p className={`${ETIQUETA} mb-3`}>Así la vería tu cliente</p>
            <TarjetaSellos
              barberiaNombre={nombreBarberia}
              logoUrl={marca.logoUrl}
              color={marca.color}
              clienteNombre="Juan"
              sellos={3}
              meta={10}
              premio="Corte gratis"
              animar={false}
            />
          </aside>
        </div>
      </div>
    )
  }

  const vistaPrevia = esDueno
    ? { meta: borrador.meta, premio: borrador.premio.trim() || 'Tu premio' }
    : { meta, premio }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-[28px] font-light leading-tight tracking-tight text-negro-barbero md:text-3xl">
          Tarjeta de sellos
        </h1>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            activo ? 'bg-verde-barberia/10 text-verde-barberia' : 'bg-gris-calido-100 text-gris-calido-500'
          }`}
        >
          {activo ? '● Activa' : 'Pausada'}
        </span>
      </div>
      <p className="mt-1 max-w-xl text-[15px] text-gris-calido-500">
        Premia a los clientes que vuelven: cada visita suma un sello y al completar {meta} ganan {premio.toLowerCase()}.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
        <div className="flex flex-col gap-6">
          {esDueno ? (
            <Configuracion
              borrador={borrador}
              setBorrador={setBorrador}
              cambiado={cambiado}
              guardando={guardar.isPending}
              mensaje={mensaje}
              onGuardar={guardarCambios}
            />
          ) : (
            !activo && (
              <p className={`${TARJETA_BLANCA} p-4 text-[15px] text-gris-calido-700`}>
                La tarjeta está pausada. El dueño puede activarla desde su panel.
              </p>
            )
          )}
          <ComoFunciona meta={meta} premio={premio} />
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <p className={`${ETIQUETA} mb-3`}>Así la ve tu cliente</p>
          <TarjetaSellos
            barberiaNombre={nombreBarberia}
            logoUrl={marca?.logoUrl}
            color={marca?.color}
            clienteNombre="Juan"
            sellos={Math.max(1, Math.min(3, vistaPrevia.meta - 1))}
            meta={vistaPrevia.meta}
            premio={vistaPrevia.premio}
            animar={false}
          />
          <p className="mt-3 text-xs text-gris-calido-400">
            Ejemplo con un cliente que lleva algunos sellos. Usa el color y logo de tu página.
          </p>
        </aside>
      </div>

      <section className="mt-12">
        <div className="grid grid-cols-3 gap-3">
          <Estadistica valor={tarjetas?.length ?? 0} etiqueta="Clientes con tarjeta" />
          <Estadistica valor={premiosListos} etiqueta="Premios listos" destacado={premiosListos > 0} />
          <Estadistica valor={premiosCanjeados} etiqueta="Premios canjeados" />
        </div>

        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div role="tablist" className="flex rounded-xl bg-gris-calido-100 p-1">
            {[
              ['tarjetas', `Con tarjeta (${tarjetas?.length ?? 0})`],
              ['frecuentes', `Sin tarjeta (${sinTarjeta.length})`],
            ].map(([valor, etiqueta]) => (
              <button
                key={valor}
                type="button"
                role="tab"
                aria-selected={pestana === valor}
                onClick={() => setPestana(valor)}
                className={`min-h-10 flex-1 rounded-lg px-4 text-sm font-medium transition-colors md:flex-none ${
                  pestana === valor ? 'bg-white text-negro-barbero shadow-sm' : 'text-gris-calido-500'
                }`}
              >
                {etiqueta}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o teléfono"
            className="min-h-11 rounded-xl border border-gris-calido-200 bg-white px-3.5 text-[15px] text-negro-barbero outline-none focus:border-cobre md:w-72 md:text-sm"
          />
        </div>

        {errorCanje && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {errorCanje}
          </p>
        )}

        <div className="mt-4">
          {pestana === 'tarjetas' ? (
            <>
              {cargandoTarjetas && <Loader label="Cargando tarjetas" />}
              {errorTarjetas && (
                <p role="alert" className="py-4 text-sm text-red-700">
                  No pudimos cargar las tarjetas. Recarga la página.
                </p>
              )}
              {tarjetas && tarjetas.length === 0 && (
                <div className={`${TARJETA_BLANCA} p-6 text-center`}>
                  <p className="font-medium text-negro-barbero">Aún no hay clientes con tarjeta</p>
                  <p className="mx-auto mt-1 max-w-md text-sm text-gris-calido-500">
                    Se crean solas al atender a un cliente con la tarjeta activa. También puedes entregarla ahora a tus
                    clientes que ya vinieron.
                  </p>
                  {sinTarjeta.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setPestana('frecuentes')}
                      className="mt-4 min-h-10 rounded-lg bg-negro-barbero px-4 text-sm font-semibold text-hueso hover:bg-cobre"
                    >
                      Ver mis clientes ({sinTarjeta.length})
                    </button>
                  )}
                </div>
              )}
              {tarjetasFiltradas.length > 0 && (
                <ul className={`${TARJETA_BLANCA} divide-y divide-gris-calido-100 overflow-hidden`}>
                  {tarjetasFiltradas.map((tarjeta) => (
                    <FilaConTarjeta
                      key={tarjeta.id}
                      tarjeta={tarjeta}
                      meta={meta}
                      premio={premio}
                      barberia={nombreBarberia}
                      onCanjear={setACanjear}
                    />
                  ))}
                </ul>
              )}
              {tarjetas && tarjetas.length > 0 && tarjetasFiltradas.length === 0 && (
                <p className="py-4 text-sm text-gris-calido-500">Ningún cliente coincide con la búsqueda.</p>
              )}
            </>
          ) : (
            <>
              <p className="mb-3 text-sm text-gris-calido-500">
                Clientes que ya atendiste, ordenados por cuántas veces vinieron. Entrégales la tarjeta para que vuelvan.
              </p>
              {cargandoFrecuentes && <Loader label="Cargando clientes" />}
              {!activo && sinTarjeta.length > 0 && (
                <p className="mb-3 rounded-xl bg-gris-calido-100 px-4 py-3 text-sm text-gris-calido-700">
                  Activa la tarjeta para poder entregarla.
                </p>
              )}
              {frecuentes && sinTarjeta.length === 0 && (
                <div className={`${TARJETA_BLANCA} p-6 text-center text-sm text-gris-calido-500`}>
                  Todos tus clientes atendidos ya tienen su tarjeta.
                </div>
              )}
              {frecuentesFiltrados.length > 0 && (
                <ul className={`${TARJETA_BLANCA} divide-y divide-gris-calido-100 overflow-hidden`}>
                  {frecuentesFiltrados.map((cliente) => (
                    <FilaFrecuente
                      key={cliente.cliente_telefono}
                      cliente={cliente}
                      onDar={activo ? setADar : () => setErrorCanje('Activa la tarjeta de sellos para entregarla.')}
                    />
                  ))}
                </ul>
              )}
              {sinTarjeta.length > 0 && frecuentesFiltrados.length === 0 && (
                <p className="py-4 text-sm text-gris-calido-500">Ningún cliente coincide con la búsqueda.</p>
              )}
            </>
          )}
        </div>
      </section>

      <ModalDarTarjeta
        cliente={aDar}
        programa={guardado}
        barberia={nombreBarberia}
        barberiaId={barberiaId}
        onCerrar={() => setADar(null)}
      />

      <ModalConfirmacion
        abierto={Boolean(aCanjear)}
        titulo="Canjear premio"
        mensaje={aCanjear && `¿Entregar "${premio}" a ${aCanjear.cliente_nombre}? Se descuentan ${meta} sellos de su tarjeta.`}
        textoConfirmar="Canjear"
        textoCancelar="Volver"
        confirmando={canjear.isPending}
        onConfirmar={confirmarCanje}
        onCerrar={() => setACanjear(null)}
      />
    </div>
  )
}
