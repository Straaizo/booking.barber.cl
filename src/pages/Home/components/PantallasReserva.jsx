// Pantallas del teléfono de "Cómo funciona": réplica de la página pública
// real (con la paleta de la landing como marca) y del inicio del panel del
// barbero, con las mismas clases de AsistenteReserva, PasoServicio,
// FilaBarberoServicio, PasoDatos, Confirmacion y PanelShell. Barbería,
// barberos y clientes son ficticios; las fotos, genéricas.
import { formatoCLP, formatoFechaCorta } from '../../../utils/formatos'
import { IconoCalendario, IconoInicio, IconoReloj, IconoServicios, IconoSellos } from '../../../components/panel/IconosNav'
import { IconoRefrescar } from '../../../components/panel/IconoRefrescar'

// Ancho real de un iPhone: la pantalla se dibuja a tamaño real y se escala.
const ANCHO_REAL = 393
const ESCALA = 280 / ANCHO_REAL
const ALTO_REAL = Math.round(600 / ESCALA)

// La barbería de ejemplo usa la misma paleta y tipografía de la landing,
// como si las hubiera elegido en Personalización (tema claro).
const TEMA_BARBERIA = {
  '--color-cobre': '#a0582f',
  '--color-cobre-oscuro': '#7a4425',
  '--color-cobre-claro': '#d08a5e',
  '--color-cobre-texto': '#7a4425',
  '--font-display': 'var(--font-lp-serif)',
  '--pb-fondo': '#f2ede3',
  '--pb-superficie': '#fbf8f3',
  '--pb-borde': '#d9d0c2',
  '--pb-texto': '#1e1c1b',
  '--pb-texto-secundario': '#3a3532',
  '--pb-texto-terciario': '#5e5650',
  '--pb-texto-sutil': '#8a8178',
  '--pb-acento-texto': '#7a4425',
}

const SERVICIOS = [
  { id: 1, nombre: 'Corte', duracion: 45, precio: 12000, imagen: '/images/landing/servicio-corte.webp' },
  { id: 2, nombre: 'Corte + barba', duracion: 60, precio: 18000, oferta: 15000, imagen: '/images/landing/servicio-sillon.webp' },
  { id: 3, nombre: 'Perfilado de barba', duracion: 30, precio: 6000, imagen: '/images/landing/servicio-maquinas.webp' },
  { id: 4, nombre: 'Pack completo', descripcion: 'Corte + barba + toallas calientes.', duracion: 75, precio: 25000, imagen: '/images/landing/servicio-salon.webp' },
]
const ELEGIDO = SERVICIOS[1]
const BARBEROS = [
  { nombre: 'Diego Fuentes', horas: ['12:00', '12:45', '13:30', '15:00', '15:45', '16:30', '17:15', '18:00'] },
  { nombre: 'Tomás Vera', horas: ['13:00', '14:00', '15:00', '16:00', '17:00', '18:00'] },
]
const HORA = '16:30'
const CLIENTE = { nombre: 'Matías', apellido: 'Rojas', celular: '8765 4321' }

// Fechas fijadas al cargar la página: la simulación siempre muestra "hoy".
const HOY = new Date()
function hoy() {
  return HOY
}
function manana() {
  const fecha = new Date(HOY)
  fecha.setDate(fecha.getDate() + 1)
  return fecha
}
function resumen() {
  return `${ELEGIDO.nombre} · ${BARBEROS[0].nombre} · ${hoy().toLocaleDateString('es-CL')} ${HORA} · ${formatoCLP(ELEGIDO.oferta)}`
}

// ---------- Marco común ----------

function Lienzo({ publica = true, children }) {
  return (
    <div
      style={{ width: ANCHO_REAL, height: ALTO_REAL, transform: `scale(${ESCALA})`, ...(publica ? TEMA_BARBERIA : {}) }}
      className={`absolute left-0 top-0 origin-top-left overflow-hidden font-sans ${
        publica ? 'bg-[var(--pb-fondo)] text-[var(--pb-texto)]' : 'bg-hueso text-negro-barbero'
      }`}
    >
      {children}
    </div>
  )
}

function BarraEstado({ claro }) {
  return (
    <div className={`flex h-[54px] items-end justify-between px-8 pb-1.5 text-[15px] font-semibold ${claro ? 'text-hueso' : 'text-[var(--pb-texto)]'}`}>
      <span className="numeros-tabulares">9:41</span>
      <span className="flex items-center gap-1.5" aria-hidden="true">
        <span className="flex items-end gap-[2px]">
          {[5, 7, 9, 11].map((h) => (
            <span key={h} className="w-[3px] rounded-sm bg-current" style={{ height: h }} />
          ))}
        </span>
        <span className="ml-1 h-[11px] w-[22px] rounded-[3px] border border-current p-[1.5px]">
          <span className="block h-full w-3/4 rounded-[1px] bg-current" />
        </span>
      </span>
    </div>
  )
}

function Progreso({ indice, etiqueta }) {
  return (
    <div className="mb-8">
      <div className="versalitas mb-3 flex justify-between text-xs text-[var(--pb-texto-terciario)]">
        <span>
          <span className="numeros-tabulares text-[var(--pb-acento-texto)]">0{indice + 1}</span>
          {' / '}
          <span className="numeros-tabulares">03</span>
        </span>
        <span>{etiqueta}</span>
      </div>
      <div className="h-px w-full bg-[var(--pb-borde)]">
        <div className="h-px bg-cobre" style={{ width: `${((indice + 1) / 3) * 100}%` }} />
      </div>
    </div>
  )
}

function Tarjeta({ children }) {
  return (
    <div className="mx-4 rounded-lg border border-t-2 border-[var(--pb-borde)] border-t-cobre bg-[var(--pb-superficie)] px-5 py-7 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_10px_28px_-16px_rgba(0,0,0,0.18)]">
      {children}
    </div>
  )
}

function Volver() {
  return <p className="w-fit text-sm text-[var(--pb-texto-secundario)]">← Volver</p>
}

function Titulo({ children, conVolver }) {
  return (
    <p className={`font-display mb-4 text-xl font-light tracking-tight text-[var(--pb-texto)] ${conVolver ? 'mt-3' : ''}`}>
      {children}
    </p>
  )
}

// ---------- Paso 1: llega por el link y elige servicio ----------

function Portada() {
  return (
    <div className="relative flex h-[470px] flex-col items-center justify-center px-6 text-center">
      <img src="/images/landing/barberia-portada.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-[var(--pb-fondo)]" />
      <div className="relative">
        <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-black/70 font-display text-3xl italic text-hueso">
          TB
        </span>
        <p className="font-display mt-5 text-[40px] font-light leading-tight text-hueso">Tu Barbería</p>
        <p className="mt-3 text-[15px] text-gris-calido-200">Av. Principal 1234, Tu comuna</p>
        <span className="mt-6 inline-block rounded-lg bg-cobre-oscuro px-7 py-3.5 font-semibold text-hueso">Reservar hora</span>
      </div>
    </div>
  )
}

function PantallaServicio({ t }) {
  const desplazado = t >= 250
  const tocado = t >= 1300
  return (
    <Lienzo>
      <div
        className={`absolute inset-x-0 top-0 z-10 transition-colors duration-500 ${desplazado ? 'bg-[var(--pb-fondo)]' : ''}`}
      >
        <BarraEstado claro={!desplazado} />
      </div>
      <div
        className="transition-transform duration-1000 ease-entrada"
        style={{ transform: desplazado ? 'translateY(-470px)' : 'none' }}
      >
        <div className="h-[54px]" />
        <Portada />
        <p className="versalitas mx-4 mb-5 mt-4 text-xs text-[var(--pb-texto-secundario)]">— Reserva tu hora</p>
        <Tarjeta>
          <Progreso indice={0} etiqueta="Servicio" />
          <Titulo>Elige un servicio</Titulo>
          <div className="flex flex-col">
            {SERVICIOS.map((servicio) => {
              const activo = tocado && servicio.id === ELEGIDO.id
              return (
                <div
                  key={servicio.id}
                  className={`relative flex items-center gap-5 border-b border-[var(--pb-borde)] py-5 transition-[background-color,transform] duration-200 first:border-t first:border-t-[var(--pb-borde)] ${
                    activo ? 'scale-[0.99] bg-cobre/5' : ''
                  }`}
                >
                  <span className={`absolute inset-y-0 left-0 w-0.5 bg-cobre transition-transform duration-300 ${activo ? 'scale-y-100' : 'scale-y-0'}`} />
                  {activo && <span className="tel-anillo rounded-md" />}
                  <img src={servicio.imagen} alt="" loading="lazy" className="ml-3 h-24 w-24 shrink-0 rounded-md object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="font-display block text-base font-normal">{servicio.nombre}</span>
                    {servicio.descripcion && (
                      <span className="mt-1 block text-sm leading-snug text-[var(--pb-texto-secundario)]">{servicio.descripcion}</span>
                    )}
                    <span className="versalitas mt-1.5 block text-xs text-[var(--pb-texto-terciario)]">{servicio.duracion} min</span>
                  </span>
                  <span className="numeros-tabulares shrink-0 pr-1 text-right">
                    {servicio.oferta ? (
                      <>
                        <span className="block text-xs text-[var(--pb-texto-sutil)] line-through">{formatoCLP(servicio.precio)}</span>
                        <span className="block text-base font-semibold text-[var(--pb-acento-texto)]">{formatoCLP(servicio.oferta)}</span>
                      </>
                    ) : (
                      <span className="block text-base font-semibold">{formatoCLP(servicio.precio)}</span>
                    )}
                  </span>
                </div>
              )
            })}
          </div>
        </Tarjeta>
      </div>
    </Lienzo>
  )
}

// ---------- Paso 2: día y barbero ----------

function Inicial({ nombre }) {
  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cobre/10 text-lg font-medium text-[var(--pb-acento-texto)]">
      {nombre.charAt(0)}
    </div>
  )
}

function PantallaDiaBarbero({ t }) {
  const tocado = t >= 1300
  return (
    <Lienzo>
      <BarraEstado />
      <div className="pt-3">
        <Tarjeta>
          <Progreso indice={1} etiqueta="Barbero y hora" />
          <Volver />
          <Titulo conVolver>Elige día y barbero</Titulo>
          <div className="flex gap-2 overflow-hidden pb-1">
            {[hoy(), manana()].map((dia, indice) => (
              <span
                key={indice}
                className={`versalitas flex min-h-11 shrink-0 items-center rounded-full border px-4 text-xs capitalize ${
                  indice === 0 ? 'border-cobre bg-cobre text-hueso' : 'border-[var(--pb-borde)] text-[var(--pb-texto-secundario)]'
                }`}
              >
                {formatoFechaCorta(dia)}
              </span>
            ))}
          </div>
          <div className="mt-2">
            {BARBEROS.map((barbero, fila) => (
              <div key={barbero.nombre} className="border-b border-[var(--pb-borde)] py-5 first:border-t first:border-t-[var(--pb-borde)]">
                <div className="flex items-center gap-4">
                  <Inicial nombre={barbero.nombre} />
                  <span className="font-display block text-base font-normal">{barbero.nombre}</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {barbero.horas.map((hora) => {
                    const activo = tocado && fila === 0 && hora === HORA
                    return (
                      <span
                        key={hora}
                        className={`numeros-tabulares relative flex min-h-11 min-w-16 items-center justify-center rounded-full border px-3 text-sm font-medium transition-[background-color,border-color,transform] duration-200 ${
                          activo ? 'scale-[0.96] border-cobre bg-cobre/15' : 'border-[var(--pb-borde)]'
                        }`}
                      >
                        {hora}
                        {activo && <span className="tel-anillo" />}
                      </span>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </Tarjeta>
      </div>
    </Lienzo>
  )
}

// ---------- Paso 3: datos del cliente ----------

// Escribe el texto de a poco entre `desde` y `hasta` (ms de la línea de tiempo).
function tecleado(texto, t, desde, hasta) {
  if (t < desde) return ''
  const avance = Math.min(1, (t - desde) / (hasta - desde))
  return texto.slice(0, Math.ceil(texto.length * avance))
}

function Campo({ etiqueta, placeholder, valor, enfocado, prefijo }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="versalitas text-xs text-[var(--pb-texto-terciario)]">{etiqueta}</span>
      <span className={`flex min-h-11 items-center gap-2 border-b py-2 text-base ${enfocado ? 'border-cobre' : 'border-[var(--pb-borde)]'}`}>
        {prefijo && <span className="numeros-tabulares shrink-0 text-[var(--pb-texto-terciario)]">{prefijo}</span>}
        <span className={valor ? 'text-[var(--pb-texto)]' : 'text-[var(--pb-texto-sutil)]'}>
          {valor || placeholder}
          {enfocado && <span className="ml-px inline-block h-4 w-px animate-pulse bg-[var(--pb-texto)] align-middle" />}
        </span>
      </span>
    </label>
  )
}

function PantallaDatos({ t }) {
  const nombre = tecleado(CLIENTE.nombre, t, 700, 1300)
  const apellido = tecleado(CLIENTE.apellido, t, 1450, 2000)
  const celular = tecleado(CLIENTE.celular, t, 2150, 2900)
  const tocado = t >= 3200
  const enfoque = t < 700 ? null : t < 1400 ? 'nombre' : t < 2100 ? 'apellido' : t < 3100 ? 'celular' : null
  return (
    <Lienzo>
      <BarraEstado />
      <div className="pt-3">
        <Tarjeta>
          <Progreso indice={2} etiqueta="Tus datos" />
          <Volver />
          <Titulo conVolver>Tus datos</Titulo>
          <div className="border-l-2 border-cobre/40 py-1 pl-4 text-sm text-[var(--pb-texto-secundario)]">{resumen()}</div>
          <div className="mt-8 flex flex-col gap-6">
            <Campo etiqueta="Nombre" placeholder="Tu nombre" valor={nombre} enfocado={enfoque === 'nombre'} />
            <Campo etiqueta="Apellido" placeholder="Tu apellido" valor={apellido} enfocado={enfoque === 'apellido'} />
            <Campo etiqueta="Celular" placeholder="1234 5678" prefijo="+56 9" valor={celular} enfocado={enfoque === 'celular'} />
            <span
              className={`relative mt-2 block w-full rounded-lg bg-cobre-oscuro px-7 py-3.5 text-center font-semibold tracking-tight text-hueso transition-transform duration-200 ${
                tocado ? 'scale-[0.96]' : ''
              }`}
            >
              {t >= 3500 ? 'Confirmando…' : 'Confirmar reserva'}
              {tocado && <span className="tel-anillo rounded-lg" />}
            </span>
          </div>
        </Tarjeta>
      </div>
    </Lienzo>
  )
}

// ---------- Paso 4: confirmación ----------

function PantallaConfirmada({ t }) {
  return (
    <Lienzo>
      <BarraEstado />
      <div className="pt-24">
        <Tarjeta>
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            {t >= 0 && (
              <span className="tel-pop flex h-14 w-14 items-center justify-center rounded-full bg-verde-barberia text-2xl text-hueso">
                ✓
              </span>
            )}
            {t >= 300 && <p className="tel-pop font-display text-2xl font-light tracking-tight">¡Reserva confirmada!</p>}
            {t >= 1100 && (
              <p className="tel-pop max-w-sm border-t border-cobre/25 pt-4 text-sm text-[var(--pb-texto-secundario)]">{resumen()}</p>
            )}
            {t >= 1900 && (
              <p className="tel-pop versalitas text-xs text-[var(--pb-texto-sutil)]">
                Te esperamos. Cualquier cambio, contacta directamente a la barbería.
              </p>
            )}
          </div>
        </Tarjeta>
      </div>
    </Lienzo>
  )
}

// ---------- Paso 5: llega al panel del barbero ----------

const FORMATO_AVISO = new Intl.DateTimeFormat('es-CL', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
const FORMATO_FECHA_PANEL = new Intl.DateTimeFormat('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })
const NAV = [
  ['Inicio', IconoInicio],
  ['Reservas', IconoCalendario],
  ['Horarios', IconoReloj],
  ['Servicios', IconoServicios],
  ['Sellos', IconoSellos],
]

function saludo() {
  const hora = HOY.getHours()
  if (hora < 12) return 'Buenos días'
  if (hora < 20) return 'Buenas tardes'
  return 'Buenas noches'
}

function horaDeHoy(hora) {
  const [h, m] = hora.split(':').map(Number)
  const fecha = new Date(HOY)
  fecha.setHours(h, m, 0, 0)
  return fecha
}

function ProximaReserva({ hora, cliente, servicio, nueva }) {
  return (
    <div className={`flex items-center gap-4 rounded-2xl border bg-white p-4 ${nueva ? 'tel-pop border-cobre' : 'border-gris-calido-200'}`}>
      <div className="w-16 shrink-0">
        <p className="numeros-tabulares text-[22px] font-semibold leading-none">{hora}</p>
        <p className="mt-1 text-[13px] text-gris-calido-500">Hoy</p>
      </div>
      <div className="min-w-0 flex-1 border-l border-gris-calido-200 pl-4">
        <p className="truncate text-[17px] font-semibold">{cliente}</p>
        <p className="truncate text-[15px] text-gris-calido-700">{servicio}</p>
      </div>
      <span aria-hidden="true" className="text-xl text-gris-calido-400">›</span>
    </div>
  )
}

function PantallaPanel({ t }) {
  const llego = t >= 2100
  const fecha = FORMATO_FECHA_PANEL.format(HOY)
  return (
    <Lienzo publica={false}>
      <div className="bg-negro-barbero text-hueso">
        <BarraEstado claro />
        <div className="flex h-14 items-center justify-between px-4">
          <div>
            <p className="font-display text-[17px] italic leading-none tracking-tight">
              booking<span className="text-cobre">.</span>barber
            </p>
            <p className="mt-1 text-xs text-gris-calido-400">{fecha.charAt(0).toUpperCase() + fecha.slice(1)}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center text-gris-calido-400">
              <IconoRefrescar className="h-5 w-5" />
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cobre text-base font-semibold text-hueso">D</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5 px-4 pt-6">
        <div>
          <p className="font-display text-[28px]/[1.15] font-light tracking-tight">{saludo()}, Diego</p>
          <p className="mt-1 text-[15px] text-gris-calido-500">Hoy tienes {llego ? 2 : 1} {llego ? 'reservas' : 'reserva'}.</p>
        </div>
        <div>
          <p className="mb-2 px-1 text-[13px] font-semibold uppercase tracking-[0.06em] text-gris-calido-500">Tu próxima reserva</p>
          {llego ? (
            <ProximaReserva key="nueva" hora={HORA} cliente={`${CLIENTE.nombre} ${CLIENTE.apellido}`} servicio={ELEGIDO.nombre} nueva />
          ) : (
            <ProximaReserva key="vieja" hora="18:00" cliente="Felipe Soto" servicio="Corte" />
          )}
        </div>
        <div>
          <p className="mb-2 px-1 text-[13px] font-semibold uppercase tracking-[0.06em] text-gris-calido-500">Cliente sin reserva</p>
          <div className="rounded-2xl border border-gris-calido-200 bg-white p-4">
            <span className="flex min-h-12 w-full items-center justify-center rounded-xl bg-negro-barbero px-4 text-[15px] font-semibold text-hueso">
              + Llegó alguien sin reserva
            </span>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 grid grid-cols-5 border-t border-gris-calido-200 bg-white/95 pb-6">
        {NAV.map(([etiqueta, Icono], indice) => (
          <span
            key={etiqueta}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 pt-1.5 text-[11px] font-medium tracking-wide ${
              indice === 0 ? 'text-cobre-texto' : 'text-gris-calido-500'
            }`}
          >
            <span className={`flex h-8 w-14 items-center justify-center rounded-full ${indice === 0 ? 'bg-cobre/12' : ''}`}>
              <Icono className="h-6 w-6" />
            </span>
            {etiqueta}
          </span>
        ))}
      </div>

      {t >= 1100 && t < 3900 && (
        <div className="tel-cae absolute inset-x-2.5 top-[52px] flex gap-3 rounded-[22px] bg-white/90 p-3 shadow-[0_12px_32px_rgba(0,0,0,0.25)] backdrop-blur">
          <img src="/icon-192.png" alt="" className="h-10 w-10 shrink-0 rounded-[10px]" />
          <div className="min-w-0 flex-1 text-[14px] leading-snug text-negro-barbero">
            <div className="flex justify-between">
              <p className="font-semibold">💈 ¡Nueva reserva!</p>
              <span className="text-[12px] text-gris-calido-500">ahora</span>
            </div>
            <p>👤 {CLIENTE.nombre} {CLIENTE.apellido}</p>
            <p>✂️ {ELEGIDO.nombre}</p>
            <p>🕒 {FORMATO_AVISO.format(horaDeHoy(HORA))}</p>
          </div>
        </div>
      )}
    </Lienzo>
  )
}

const PANTALLAS = [PantallaServicio, PantallaDiaBarbero, PantallaDatos, PantallaConfirmada, PantallaPanel]

export function PantallaReserva({ paso, t }) {
  const Contenido = PANTALLAS[paso]
  return <Contenido t={t} />
}
