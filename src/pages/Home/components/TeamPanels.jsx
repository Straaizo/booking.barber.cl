import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Interruptor } from '../../../components/panel/Interruptor'
import { EASE_ENTRADA } from '../../../components/animations/easing'
import { AlEntrar, Burbuja } from './Chat'

const NAV_DUENO = ['Reservas', 'Barberos', 'Servicios', 'Horarios', 'Personalización']
const NAV_BARBERO = ['Reservas', 'Horarios', 'Servicios']

const DIAS_SEMANA = [
  { corto: 'LUN', num: 24 },
  { corto: 'MAR', num: 25 },
  { corto: 'MIÉ', num: 26 },
  { corto: 'JUE', num: 27 },
  { corto: 'VIE', num: 28 },
  { corto: 'SÁB', num: 29 },
  { corto: 'DOM', num: 30 },
]
const HORAS_DEMO = ['09:00', '10:00', '11:00', '12:00']

// Barra superior oscura + fila de pestañas blancas — el mismo cascarón real
// de todo el panel (ver `PanelShell.jsx`), no una barra lateral inventada.
// Antes esta sección mostraba un sidebar oscuro que no existe en ningún
// lugar de la app real — la imagen que se vendía no era la que el dueño
// termina usando.
function EncabezadoPanelMock({ titulo, secciones, activaIndice }) {
  return (
    <>
      <div className="flex items-center justify-between bg-negro-barbero px-4 py-2.5 text-hueso">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="font-display shrink-0 text-xs italic tracking-tight">
            booking<span className="text-cobre">.</span>barber.cl
          </span>
          <span className="versalitas hidden truncate text-[9px] text-gris-calido-400 sm:inline">{titulo}</span>
        </div>
        <span className="versalitas shrink-0 rounded border border-gris-calido-700 px-2 py-1 text-[9px]">
          Cerrar sesión
        </span>
      </div>
      <div className="flex gap-4 overflow-x-auto border-b border-gris-calido-200 bg-white px-4">
        {secciones.map((seccion, indice) => (
          <span
            key={seccion}
            className={`versalitas whitespace-nowrap border-b-2 py-2.5 text-[10px] ${
              indice === activaIndice ? 'border-cobre text-negro-barbero' : 'border-transparent text-gris-calido-500'
            }`}
          >
            {seccion}
          </span>
        ))}
      </div>
    </>
  )
}

// Línea de tiempo semanal — el mismo patrón real de `CalendarioReservas.jsx`
// (columnas por día, filas por hora, bloques de color por barbero), reducido
// a 4 horas para que quepa en una tarjeta chica en vez de las ~13 reales.
function MiniCalendario() {
  return (
    <div className="hidden rounded-lg border border-gris-calido-200 bg-white p-3 sm:block">
      <div className="flex items-center justify-between text-gris-calido-400">
        <span>‹</span>
        <span className="numeros-tabulares text-xs font-medium text-negro-barbero">24 – 30 Ago</span>
        <span>›</span>
      </div>
      <div className="mt-3 grid grid-cols-[2.5rem_repeat(7,1fr)] overflow-hidden rounded border border-gris-calido-100">
        <span className="border-b border-gris-calido-100 bg-white" />
        {DIAS_SEMANA.map((dia) => (
          <span
            key={dia.corto}
            className={`versalitas border-b border-l border-gris-calido-100 py-1.5 text-center text-[8px] ${
              dia.corto === 'VIE' ? 'bg-cobre text-hueso' : 'text-gris-calido-600'
            }`}
          >
            {dia.corto}
          </span>
        ))}
        {HORAS_DEMO.map((hora, filaIndice) => (
          <div key={hora} className="contents">
            <span className="border-t border-gris-calido-100 px-1 py-2 text-right text-[8px] text-gris-calido-400">
              {hora}
            </span>
            {DIAS_SEMANA.map((dia, colIndice) => (
              <span key={dia.corto} className="relative border-t border-l border-gris-calido-100 py-2">
                {colIndice === 4 && filaIndice === 2 && (
                  <span className="absolute inset-x-0.5 inset-y-0.5 rounded-sm border-l-2 border-cobre bg-cobre/15" />
                )}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function MockupDueno() {
  return (
    <div className="overflow-hidden rounded-2xl border border-gris-calido-200 bg-white shadow-sm">
      <EncabezadoPanelMock titulo="Panel de barbería" secciones={NAV_DUENO} activaIndice={0} />

      <div className="bg-hueso p-4 md:p-5">
        <h4 className="font-display text-lg font-light tracking-tight text-negro-barbero">Reservas</h4>

        <div className="mt-3 flex gap-2">
          <span className="versalitas rounded-full bg-cobre px-3 py-1.5 text-[9px] text-hueso">
            Reservas del día
          </span>
          <span className="versalitas rounded-full bg-gris-calido-100 px-3 py-1.5 text-[9px] text-gris-calido-600">
            Canceladas
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div className="rounded-lg border border-gris-calido-200 bg-white p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-negro-barbero">Lunes, 24 de agosto</span>
              <span className="versalitas shrink-0 text-[9px] text-gris-calido-500">1 reserva</span>
            </div>

            <div className="mt-3 flex items-baseline justify-between border-b border-gris-calido-100 pb-3">
              <div>
                <span className="versalitas block text-[8px] text-gris-calido-500">Ingreso del día</span>
                <span className="numeros-tabulares text-sm font-medium text-negro-barbero">$10.000</span>
              </div>
              <div className="text-right">
                <span className="versalitas block text-[8px] text-gris-calido-500">Reservas esta semana</span>
                <span className="numeros-tabulares text-sm font-medium text-negro-barbero">1</span>
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-1">
              <div className="flex items-baseline justify-between">
                <span className="numeros-tabulares text-xs font-medium text-negro-barbero">17:00</span>
                <span className="numeros-tabulares text-[10px] text-gris-calido-500">$10.000</span>
              </div>
              <span className="text-xs font-medium text-negro-barbero">Matías Rojas</span>
              <span className="versalitas text-[9px] text-gris-calido-500">Corte + Degradado · Miguel Diaz</span>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="versalitas text-[9px] text-cobre-texto underline decoration-cobre-texto/40">
                  Editar
                </span>
                <span className="versalitas text-[9px] text-red-700 underline decoration-red-700/40">
                  Cancelar
                </span>
              </div>
            </div>
          </div>

          <MiniCalendario />
        </div>
      </div>
    </div>
  )
}

function MockupBarbero() {
  return (
    <div className="overflow-hidden rounded-2xl border border-gris-calido-200 bg-white shadow-sm">
      <EncabezadoPanelMock titulo="Panel de barbero" secciones={NAV_BARBERO} activaIndice={1} />

      <div className="bg-hueso p-4 md:p-5">
        <h4 className="font-display text-lg font-light tracking-tight text-negro-barbero">Mis horarios</h4>

        <div className="mt-4 rounded-lg border border-gris-calido-200 bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="versalitas text-[9px] text-gris-calido-500">Día</span>
              <p className="text-sm font-medium text-negro-barbero">Lunes</p>
            </div>
            <div className="flex items-center gap-2">
              <Interruptor activo onCambiar={() => {}} etiqueta="Bloque activo" />
              <span className="versalitas text-[9px] text-gris-calido-500">Activo</span>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-4 border-t border-gris-calido-100 pt-3">
            <div>
              <span className="versalitas block text-[9px] text-gris-calido-500">Desde</span>
              <span className="numeros-tabulares text-sm text-negro-barbero">10:00</span>
            </div>
            <div>
              <span className="versalitas block text-[9px] text-gris-calido-500">Hasta</span>
              <span className="numeros-tabulares text-sm text-negro-barbero">19:00</span>
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-lg border border-gris-calido-200 bg-white p-4">
          <span className="versalitas text-[9px] text-gris-calido-500">Excepción para un día puntual</span>
          <div className="mt-2 flex items-center justify-between rounded-md border border-gris-calido-100 px-3 py-2">
            <span className="text-xs text-negro-barbero">Mañana — desde las 12:30 hasta las 19:00</span>
            <span className="versalitas text-[9px] text-gris-calido-500">Quitar</span>
          </div>
        </div>

        <div className="mt-3 rounded-lg border border-gris-calido-200 bg-white p-4">
          <span className="versalitas text-[9px] text-gris-calido-500">Intervalo entre reservas</span>
          <p className="mt-1 text-sm font-medium text-negro-barbero">Cada 45 min</p>
        </div>
      </div>
    </div>
  )
}

const VISTAS = [
  {
    clave: 'dueno',
    etiqueta: 'Tu vista',
    Mockup: MockupDueno,
    anotaciones: [
      'Todas tus reservas nuevas, en un solo panel',
      'Cambias precios y ofertas tú mismo, se reflejan al momento',
      'Todo tu negocio — barberos, servicios, horarios — en un lugar',
    ],
  },
  {
    clave: 'barbero',
    etiqueta: 'La de cada barbero',
    Mockup: MockupBarbero,
    anotaciones: [
      'Entra con su propio usuario — no comparte el tuyo',
      'Si llega tarde un día, ajusta solo ese día, sin tocar su horario de siempre',
      'Elige cada cuánto ofrecer horas — no depende de la duración del corte',
    ],
  },
]

// Continúa la conversación de la sección oscura: pregunta, respuesta y el
// panel real en una tarjeta clara, con selector segmentado entre las dos vistas.
export function PanelesEquipo() {
  const [activa, setActiva] = useState(0)
  const vista = VISTAS[activa]

  return (
    <div className="flex flex-col gap-3">
      <AlEntrar>
        <Burbuja lado="izq" className="bg-lp-ink-2 text-lp-cream">
          <p className="text-[15px] leading-snug md:text-base">¿Mis barberos ven todo?</p>
        </Burbuja>
      </AlEntrar>
      <AlEntrar indice={1}>
        <Burbuja lado="der" className="bg-lp-cream text-lp-ink">
          <p className="text-[15px] leading-snug md:text-base">
            No. Tú ves todo; cada barbero, solo lo suyo. Ninguno entra al panel del otro, ni por accidente.
          </p>
        </Burbuja>
      </AlEntrar>

      <AlEntrar indice={2} className="mt-3 rounded-[28px] bg-lp-cream p-3 text-lp-ink sm:p-5">
        <div
          role="group"
          aria-label="Elegir vista del panel"
          className="mx-auto flex w-full max-w-sm rounded-full border border-lp-line bg-lp-sand p-1"
        >
          {VISTAS.map((v, indice) => (
            <button
              key={v.clave}
              type="button"
              aria-pressed={activa === indice}
              onClick={() => setActiva(indice)}
              className={`min-h-11 flex-1 rounded-full px-3 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-copper-2 ${
                activa === indice ? 'bg-lp-ink text-lp-cream' : 'text-lp-ink-2 hover:text-lp-ink'
              }`}
            >
              {v.etiqueta}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={vista.clave}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_ENTRADA }}
            className="mt-4"
          >
            {/* Tipografías reales del panel (Archivo/Fraunces), no las de la landing */}
            <div className="font-sans" inert>
              <vista.Mockup />
            </div>
            <ul className="mt-5 flex flex-col gap-2.5 px-1 pb-1">
              {vista.anotaciones.map((texto) => (
                <li key={texto} className="flex gap-3 text-[15px] leading-snug text-lp-ink-2">
                  <span className="mt-[0.6em] h-px w-5 shrink-0 bg-lp-copper-2" aria-hidden="true" />
                  {texto}
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </AlEntrar>
    </div>
  )
}
