import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useIsMobile } from '../../hooks/useIsMobile'
import { Loader } from '../../components/common/Loader'
import { Button } from '../../components/common/Button'
import { HoverLink } from '../../components/common/HoverLink'
import { ToastGuardado } from '../../components/common/ToastGuardado'
import { SelectorArchivo } from '../../components/common/SelectorArchivo'
import { Interruptor } from '../../components/panel/Interruptor'
import { IconoCandado } from '../../components/panel/IconoCandado'
import { ModalFormulario } from '../../components/panel/ModalFormulario'
import { ModalConfirmacion } from '../../components/panel/ModalConfirmacion'
import { ES_APP_INSTALADA, ES_IOS } from '../../services/pushService'
import { usePersonalizacionAdmin, useGuardarPersonalizacion } from './hooks/usePersonalizacionAdmin'
import { subirImagenBarberia, borrarImagenBarberia } from '../../services/storageImagenes'
import { FUENTES_DISPONIBLES, asegurarFuenteCargada } from '../../utils/fuentes'
import { ordenarEquipo } from '../../utils/personalizacion'
import { puedePersonalizarSecciones, seccionDisponibleParaPlan, maxFotosGaleria } from '../../utils/planes'

// La vista previa usa exactamente el mismo componente que la página pública
// real (`VistaBarberia`, renderizado dentro de un <iframe> — ver
// PreviewBarberia.jsx), con los cambios todavía sin guardar — nunca una
// aproximación aparte que se puede desincronizar de cómo se ve de verdad.
function construirVistaPrevia(barberia, form) {
  return {
    ...barberia,
    logo_url: form.logo_url,
    direccion: form.direccion,
    telefono_whatsapp: form.telefono_whatsapp,
    personalizacion: {
      color_primario: form.color_primario || null,
      color_header: form.color_header || null,
      banner_url: form.banner_url || null,
      fuente_display: form.fuente_display,
      tema: form.tema,
      eslogan: form.eslogan,
      eslogan_color: form.eslogan_color || null,
      descripcion: form.descripcion,
      secciones: form.secciones,
      orden_equipo: form.orden_equipo,
      estilo_whatsapp: form.estilo_whatsapp,
      whatsapp_color: form.whatsapp_color || null,
      whatsapp_tamano: form.whatsapp_tamano,
      estilo_tarjetas: form.estilo_tarjetas,
    },
  }
}

function formularioDesdeBarberia(barberia) {
  const p = barberia.personalizacion ?? {}
  return {
    logo_url: barberia.logo_url ?? null,
    direccion: barberia.direccion ?? '',
    telefono_whatsapp: barberia.telefono_whatsapp ?? '',
    dias_maximos_reserva: barberia.dias_maximos_reserva ?? 3,
    color_primario: p.color_primario ?? '',
    color_header: p.color_header ?? '',
    banner_url: p.banner_url ?? null,
    fuente_display: p.fuente_display || 'fraunces',
    tema: p.tema || 'claro',
    eslogan: p.eslogan ?? '',
    eslogan_color: p.eslogan_color ?? '',
    descripcion: p.descripcion ?? '',
    secciones: p.secciones ?? [],
    orden_equipo: p.orden_equipo ?? [],
    estilo_whatsapp: p.estilo_whatsapp || 'enlace',
    whatsapp_color: p.whatsapp_color ?? '',
    whatsapp_tamano: p.whatsapp_tamano || 'mediana',
    estilo_tarjetas: p.estilo_tarjetas || 'bordes',
  }
}

// Mismo whitelist que el check de `barberias.dias_maximos_reserva` en la
// base — un select de opciones fijas, no un número libre, para no poder
// mandar un valor que la base va a rechazar igual.
const OPCIONES_DIAS_MAXIMOS_RESERVA = [1, 2, 3, 5, 7, 10, 14, 21, 30]

// Un punto de partida completo, no solo de color — cada plantilla aplica
// paleta + tipografía + estilo de tarjetas + cómo se ven las secciones que
// ya tienes armadas (galería, equipo, testimonios, horario, servicios), todo
// junto y coherente entre sí. Nunca AGREGA ni BORRA secciones (respeta qué
// contenido eligió cargar la barbería) — solo les cambia el estilo a las que
// ya existen. Sigue siendo 100% editable después, campo por campo: esto es
// un punto de partida para no arrancar de cero, no un modo aparte.
//
// Las 3 están pensadas sobre patrones reales de barberías (no una moda de
// diseño genérica): negro+dorado/bronce para las de gama alta con historia
// ("Truefitt & Hill", est. 1805; "Gentlemen Barberclubs"), blanco y negro con
// tipografía clásica para el archivo/vintage de oficio ("Bruno's Barbers",
// "B&H Barber Shop" — "timeless retro style"), y oscura con tipografía sans
// limpia para la barbería moderna de barrio alto (sitios como "ManStop",
// clubes de grooming premium). Ver conversación — fuentes: colorlib.com,
// thesalonbusiness.com, glossgenius.com.
const PLANTILLAS_COMPLETAS = [
  {
    nombre: 'Clásica',
    descripcion: 'La de siempre — cobre, tarjetas con borde, todo centrado.',
    color_primario: '',
    color_header: '',
    tema: 'claro',
    fuente_display: 'fraunces',
    estilo_tarjetas: 'bordes',
    secciones: {
      galeria: { estilo: 'grilla' },
      equipo: { estilo: 'grilla' },
      testimonios: { estilo: 'lista' },
      horario: { posicion: 'centro' },
      servicios: { posicion: 'centro' },
    },
  },
  {
    nombre: 'Vintage',
    descripcion: 'Blanco, negro y bronce — el archivo de una barbería de oficio.',
    color_primario: '#8a7148',
    color_header: '',
    tema: 'claro',
    fuente_display: 'baskerville',
    estilo_tarjetas: 'plano',
    secciones: {
      galeria: { estilo: 'grilla' },
      equipo: { estilo: 'grilla' },
      testimonios: { estilo: 'lista' },
      horario: { posicion: 'centro' },
      servicios: { posicion: 'centro' },
    },
  },
  {
    nombre: 'Moderna',
    descripcion: 'Oscura, tipografía sans, tarjetas flotantes con sombra.',
    color_primario: '#c9974e',
    color_header: '',
    tema: 'oscuro',
    fuente_display: 'bricolage',
    estilo_tarjetas: 'flotante',
    secciones: {
      galeria: { estilo: 'grilla' },
      equipo: { estilo: 'grilla' },
      testimonios: { estilo: 'lista' },
      horario: { posicion: 'centro' },
      servicios: { posicion: 'centro' },
    },
  },
]

// Punto de partida para quien no quiere elegir colores a mano — un clic
// aplica marca + header + tema juntos, coherentes entre sí (no solo un color
// suelto). Sigue siendo 100% editable después: esto no es un modo aparte,
// solo carga valores en los mismos campos de abajo. `color_primario: ''` en
// "Cobre clásico" es el valor por defecto real del sitio (no un hex fijo) —
// clickearlo es, en los hechos, "restablecer" sin tener que limpiar cada
// campo por separado.
const PALETAS_SUGERIDAS = [
  { nombre: 'Cobre clásico', muestraPrimario: '#a85c32', muestraHeader: '#1c1b19', color_primario: '', color_header: '', tema: 'claro' },
  { nombre: 'Verde barbería', muestraPrimario: '#3c5b46', muestraHeader: '#132018', color_primario: '#3c5b46', color_header: '#132018', tema: 'claro' },
  { nombre: 'Azul marino', muestraPrimario: '#35577e', muestraHeader: '#111c2b', color_primario: '#35577e', color_header: '#111c2b', tema: 'claro' },
  { nombre: 'Vino', muestraPrimario: '#8a3b49', muestraHeader: '#1c1b19', color_primario: '#8a3b49', color_header: '#1c1b19', tema: 'claro' },
  { nombre: 'Nocturna', muestraPrimario: '#c9974e', muestraHeader: '#1c1b19', color_primario: '#c9974e', color_header: '', tema: 'oscuro' },
]

function etiquetaDiasMaximosReserva(dias) {
  return dias === 1 ? '1 día' : `${dias} días`
}

function nuevaSeccion(tipo) {
  const id = 'sec-' + Date.now() + '-' + Math.floor(Math.random() * 1000)
  if (tipo === 'galeria') {
    return {
      id,
      tipo: 'galeria',
      titulo: '',
      imagenes: [],
      estilo: 'grilla',
      posicion: 'centro',
      texto: '',
      texto_cursiva: false,
      texto_subrayado: false,
      imagen_tamano: 'mediana',
    }
  }
  if (tipo === 'equipo') return { id, tipo: 'equipo', titulo: 'Nuestro equipo', estilo: 'grilla' }
  if (tipo === 'horario') {
    return {
      id,
      tipo: 'horario',
      titulo: 'Horario de atención',
      posicion: 'centro',
      imagen: null,
      imagen_tamano: 'mediana',
      vista: 'semana',
    }
  }
  if (tipo === 'servicios') {
    return {
      id,
      tipo: 'servicios',
      titulo: 'Servicios y precios',
      posicion: 'centro',
      imagen: null,
      imagen_tamano: 'mediana',
      mostrar_boton_reservar: false,
    }
  }
  if (tipo === 'testimonios') {
    return {
      id,
      tipo: 'testimonios',
      titulo: 'Lo que dicen nuestros clientes',
      items: [],
      estilo: 'carrusel',
      tamano: 'mediana',
    }
  }
  return { id, tipo: 'imagen_texto', imagen: null, titulo: '', texto: '', posicion_imagen: 'izquierda' }
}

const ETIQUETA_TIPO_SECCION = {
  galeria: 'Galería',
  imagen_texto: 'Imagen y texto',
  equipo: 'Equipo',
  horario: 'Horario de atención',
  servicios: 'Servicios y precios',
  testimonios: 'Testimonios',
}

function nuevoTestimonio() {
  return { id: 'test-' + Date.now() + '-' + Math.floor(Math.random() * 1000), nombre: '', texto: '', estrellas: 5 }
}

function resumenSeccion(seccion, cantidadBarberos, cantidadServicios) {
  if (seccion.tipo === 'galeria') {
    const n = seccion.imagenes?.length ?? 0
    return `${seccion.titulo || 'Sin título'} — ${n} foto${n === 1 ? '' : 's'}`
  }
  if (seccion.tipo === 'equipo') {
    return `${seccion.titulo || 'Nuestro equipo'} — ${cantidadBarberos} barbero${cantidadBarberos === 1 ? '' : 's'}`
  }
  if (seccion.tipo === 'servicios') {
    return `${seccion.titulo || 'Servicios y precios'} — ${cantidadServicios} servicio${cantidadServicios === 1 ? '' : 's'}`
  }
  if (seccion.tipo === 'testimonios') {
    const n = seccion.items?.length ?? 0
    return `${seccion.titulo || 'Sin título'} — ${n} testimonio${n === 1 ? '' : 's'}`
  }
  return seccion.titulo || 'Sin título'
}

// Un encabezado numerado por grupo — mismo lenguaje que ya usa el resto del
// sitio ("— 01 / Cómo funciona") — para que cada zona del formulario se lea
// como un bloque separado, no como un solo formulario largo sin quiebres.
function TituloGrupo({ numero, children }) {
  return (
    <div className="flex items-center gap-3 border-b border-cobre/25 pb-2">
      <span className="numeros-tabulares text-xs text-cobre max-md:text-[13px]">{numero}</span>
      <h2 className="versalitas text-xs text-gris-calido-700 max-md:text-[15px] max-md:text-negro-barbero">{children}</h2>
    </div>
  )
}

// Solo celular: chips pegajosos arriba para saltar entre los grupos del
// formulario (es una página larga) sin tener que scrollear a ciegas.
const GRUPOS_MOVIL = [
  ['grupo-identidad', 'Identidad'],
  ['grupo-textos', 'Textos'],
  ['grupo-secciones', 'Secciones'],
  ['grupo-reserva', 'Reserva'],
  ['grupo-vista-previa', 'Vista previa'],
]

// Mismo botón de "+ Agregar sección" de siempre, salvo que si el tipo no
// está disponible en el plan actual queda un candado en vez de un onClick —
// no desaparece del todo: así el dueño ve que la función existe y en qué
// plan la consigue, en vez de preguntarse por qué falta.
function BotonAgregarSeccion({ etiqueta, disponible, onClick }) {
  if (!disponible) {
    return (
      <span
        title="Disponible desde el plan Estudio"
        className="versalitas flex cursor-not-allowed items-center gap-1.5 rounded-md border border-dashed border-gris-calido-200 px-3 py-2 text-xs text-gris-calido-400 max-md:min-h-11 max-md:text-[13px]"
      >
        <IconoCandado className="h-3 w-3" />+ {etiqueta}
      </span>
    )
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className="versalitas rounded-md border border-gris-calido-200 px-3 py-2 text-xs text-gris-calido-700 hover:border-cobre hover:text-cobre-texto max-md:min-h-11 max-md:text-[13px]"
    >
      + {etiqueta}
    </button>
  )
}

const CLAVE_AVISO_MOVIL_OCULTO = 'booking_barber_aviso_personalizacion_movil_oculto'

function leerAvisoMovilOculto() {
  try {
    return localStorage.getItem(CLAVE_AVISO_MOVIL_OCULTO) === '1'
  } catch {
    return false
  }
}

// Dentro de la app instalada, `/slug` es parte del mismo sitio y se abriría
// dentro de la propia app en vez del navegador. En iPhone el esquema
// `x-safari-https://` (iOS 17+) fuerza Safari; en Android `target="_blank"`
// ya lo saca a una pestaña del navegador.
function hrefPaginaPublica(slug) {
  if (ES_IOS && ES_APP_INSTALADA) return `x-safari-https://${window.location.host}/${slug}`
  return `/${slug}`
}

export function PanelPersonalizacion() {
  const { perfil } = useAuth()
  const esMobile = useIsMobile()
  const { data: barberia, isLoading, isError } = usePersonalizacionAdmin(perfil.barberia_id)
  const guardar = useGuardarPersonalizacion(perfil.barberia_id)

  const [form, setForm] = useState(null)
  const [formGuardado, setFormGuardado] = useState(null)
  const [estadoToast, setEstadoToast] = useState(null)
  const [subiendo, setSubiendo] = useState(false)
  const [seccionAbiertaId, setSeccionAbiertaId] = useState(null)
  const [avisoLimiteFotos, setAvisoLimiteFotos] = useState(null)
  // Arranca en "movil" si ya se sabe desde el primer render que el viewport
  // es angosto — evita un parpadeo a "pc" (que fuerza min-width: 768px en el
  // iframe, rompiendo el ancho de la página en un celular real) antes de que
  // el efecto de abajo llegue a corregirlo.
  const [modoVista, setModoVista] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'movil' : 'pc'
  )
  const [avisoMovilAbierto, setAvisoMovilAbierto] = useState(() => !leerAvisoMovilOculto())
  const [noVolverAMostrar, setNoVolverAMostrar] = useState(false)
  // Acción destructiva pendiente de confirmar: { titulo, mensaje, textoConfirmar, accion }.
  const [confirmacion, setConfirmacion] = useState(null)
  const [grupoVisible, setGrupoVisible] = useState(GRUPOS_MOVIL[0][0])

  function cerrarAvisoMovil() {
    if (noVolverAMostrar) {
      try {
        localStorage.setItem(CLAVE_AVISO_MOVIL_OCULTO, '1')
      } catch {
        /* sin localStorage el aviso vuelve a salir la próxima vez */
      }
    }
    setAvisoMovilAbierto(false)
  }
  const iframeRef = useRef(null)
  const chipsRef = useRef(null)

  // En un celular real no tiene sentido ofrecer el modo "PC": el iframe en
  // ese modo fuerza un ancho mínimo de 768px para seguir siendo un layout de
  // escritorio genuino, y eso desborda la pantalla angosta del teléfono,
  // rompiendo el diseño de toda la pantalla de Personalización (no solo el
  // de la vista previa). Por eso en mobile solo existe el modo "Móvil".
  useEffect(() => {
    if (esMobile) setModoVista('movil')
  }, [esMobile])

  // Marca en los chips el grupo que está a la vista mientras se scrollea.
  const formListo = Boolean(form)
  useEffect(() => {
    if (!esMobile || !formListo) return
    const observador = new IntersectionObserver(
      (entradas) => {
        const visible = entradas.find((entrada) => entrada.isIntersecting)
        if (visible) setGrupoVisible(visible.target.id)
      },
      { rootMargin: '-140px 0px -55% 0px' }
    )
    GRUPOS_MOVIL.forEach(([id]) => {
      const elemento = document.getElementById(id)
      if (elemento) observador.observe(elemento)
    })
    return () => observador.disconnect()
  }, [esMobile, formListo])

  useEffect(() => {
    const fila = chipsRef.current
    const chip = fila?.querySelector(`[data-grupo="${grupoVisible}"]`)
    if (!fila || !chip) return
    fila.scrollTo({ left: chip.offsetLeft - (fila.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' })
  }, [grupoVisible])

  function irAGrupo(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Los datos se recargan solos cuando cambian servicios u horarios en otra
  // pantalla del panel: si hay cambios sin guardar acá se conservan (la vista
  // previa igual toma los servicios/horarios nuevos de `barberia`).
  const formRef = useRef(null)
  const formGuardadoRef = useRef(null)
  formRef.current = form
  formGuardadoRef.current = formGuardado

  useEffect(() => {
    if (!barberia) return
    const sinCambiosPendientes =
      formRef.current === null || JSON.stringify(formRef.current) === formGuardadoRef.current
    if (!sinCambiosPendientes) return
    const inicial = formularioDesdeBarberia(barberia)
    setForm(inicial)
    setFormGuardado(JSON.stringify(inicial))
  }, [barberia])

  // Cada cambio en el formulario se manda al iframe de la vista previa por
  // postMessage — el iframe vive en su propia página (PreviewBarberia.jsx),
  // así que no puede leer el estado de este componente directo.
  useEffect(() => {
    if (!form || !barberia) return
    iframeRef.current?.contentWindow?.postMessage(
      { tipo: 'preview-barberia', barberia: construirVistaPrevia(barberia, form) },
      window.location.origin
    )
  }, [form, barberia])

  // El toast se borra solo tras un momento — "guardando" en cambio queda
  // fijo hasta que la mutación de verdad termine, para no cerrarse antes de
  // tiempo si el guardado tarda más de la cuenta.
  useEffect(() => {
    if (estadoToast !== 'ok' && estadoToast !== 'error') return
    const temporizador = setTimeout(() => setEstadoToast(null), 2600)
    return () => clearTimeout(temporizador)
  }, [estadoToast])

  // El bug real detrás de "la vista previa a veces queda en blanco": el
  // <iframe> avisa que ya está listo para recibir mensajes (postMessage
  // 'preview-barberia-listo', ver PreviewBarberia.jsx) pero antes NADIE lo
  // escuchaba acá — el único envío real dependía de `onLoad` del <iframe> o
  // del efecto de arriba, ambos disparados por el lado del PANEL sin sabor
  // ninguna garantía de que el listener de mensajes del iframe ya estuviera
  // registrado en ESE preciso instante. Si el mensaje llegaba un instante
  // antes de que el iframe terminara de montar su propio listener, se
  // perdía para siempre — nada lo reintentaba hasta el próximo cambio real
  // en el formulario (por eso "arreglaba solo" al tocar cualquier campo,
  // secciones incluidas: cualquier edición volvía a disparar el efecto de
  // arriba). Escuchar el aviso de "listo" y recién ahí mandar los datos
  // cierra la carrera del todo, sin depender de ningún timing.
  useEffect(() => {
    function alAvisoDeIframeListo(evento) {
      if (evento.origin !== window.location.origin) return
      if (evento.data?.tipo !== 'preview-barberia-listo') return
      if (form && barberia) {
        iframeRef.current?.contentWindow?.postMessage(
          { tipo: 'preview-barberia', barberia: construirVistaPrevia(barberia, form) },
          window.location.origin
        )
      }
    }
    window.addEventListener('message', alAvisoDeIframeListo)
    return () => window.removeEventListener('message', alAvisoDeIframeListo)
  }, [form, barberia])

  // Compara contra la última versión guardada — así queda inequívoco cuándo
  // lo que se ve en la vista previa todavía no es lo que ve un cliente real
  // en la página pública (recién se publica al guardar).
  const hayCambiosSinGuardar = form && formGuardado !== null && JSON.stringify(form) !== formGuardado

  // El "Guardar cambios" de esta pantalla puede tardar varios segundos de
  // verdad: `secciones` viaja como un solo jsonb con las imágenes de la
  // galería adentro en base64 (no hay Storage real todavía), así que
  // cualquier cambio — aunque sea solo un color — reenvía ESE bloque
  // completo, no solo el campo que se tocó. Cerrar la pestaña, recargar o
  // navegar afuera de la app mientras esa subida sigue en curso la corta a
  // mitad de camino sin ningún aviso — el cambio se pierde en silencio, sin
  // error visible, porque el contexto que hubiera mostrado ese error deja de
  // existir. Esto NO protege la navegación interna (los links del panel):
  // ahí el fetch sigue solo, en segundo plano, y de todas formas termina.
  useEffect(() => {
    if (!hayCambiosSinGuardar && !guardar.isPending) return
    function avisar(evento) {
      evento.preventDefault()
      evento.returnValue = ''
    }
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [hayCambiosSinGuardar, guardar.isPending])
  const equipoOrdenado = form && barberia ? ordenarEquipo(barberia.barberos, form.orden_equipo) : []
  // Galería, imagen+texto y equipo son una función paga desde el plan Equipo
  // — con plan Solo, esta pantalla no deja agregar ni editar secciones (las
  // que ya existiera de antes de bajar de plan quedan guardadas, solo
  // ocultas de la edición y de la página pública hasta que vuelva a subir).
  const puedeSecciones = barberia ? puedePersonalizarSecciones(barberia.plan_id) : false
  const planId = barberia?.plan_id

  async function subirLogo(evento) {
    const archivo = evento.target.files?.[0]
    if (!archivo) return
    setSubiendo(true)
    try {
      const urlAnterior = form.logo_url
      const url = await subirImagenBarberia(archivo, { barberiaId: barberia.id, maxAncho: 400, maxAlto: 400 })
      setForm((f) => ({ ...f, logo_url: url }))
      if (urlAnterior) borrarImagenBarberia(urlAnterior)
    } finally {
      setSubiendo(false)
      evento.target.value = ''
    }
  }

  // 1600×900 (16:9) alcanza de sobra para el ancho del header en cualquier
  // pantalla — no hace falta el tamaño completo de una foto de cámara, y
  // mantiene la subida liviana.
  async function subirBanner(evento) {
    const archivo = evento.target.files?.[0]
    if (!archivo) return
    setSubiendo(true)
    try {
      const urlAnterior = form.banner_url
      const url = await subirImagenBarberia(archivo, { barberiaId: barberia.id, maxAncho: 1600, maxAlto: 900 })
      setForm((f) => ({ ...f, banner_url: url }))
      if (urlAnterior) borrarImagenBarberia(urlAnterior)
    } finally {
      setSubiendo(false)
      evento.target.value = ''
    }
  }

  // Le cambia el ESTILO a las secciones que ya existen (por tipo), nunca
  // agrega ni borra ninguna — la plantilla completa es un punto de partida
  // de apariencia, no una forma de tocar el contenido que la barbería ya
  // decidió tener o no tener.
  function aplicarPlantillaCompleta(plantilla) {
    asegurarFuenteCargada(plantilla.fuente_display)
    setForm((f) => ({
      ...f,
      color_primario: plantilla.color_primario,
      color_header: plantilla.color_header,
      tema: plantilla.tema,
      fuente_display: plantilla.fuente_display,
      estilo_tarjetas: plantilla.estilo_tarjetas,
      secciones: f.secciones.map((s) => {
        const ajuste = plantilla.secciones[s.tipo]
        return ajuste ? { ...s, ...ajuste } : s
      }),
    }))
  }

  function actualizarSeccion(id, cambios) {
    setForm((f) => ({ ...f, secciones: f.secciones.map((s) => (s.id === id ? { ...s, ...cambios } : s)) }))
  }

  function agregarSeccion(tipo) {
    const seccion = nuevaSeccion(tipo)
    setForm((f) => ({ ...f, secciones: [...f.secciones, seccion] }))
    setSeccionAbiertaId(seccion.id)
  }

  function quitarSeccion(id) {
    setForm((f) => ({ ...f, secciones: f.secciones.filter((s) => s.id !== id) }))
  }

  function moverSeccion(indice, direccion) {
    setForm((f) => {
      const destino = indice + direccion
      if (destino < 0 || destino >= f.secciones.length) return f
      const secciones = [...f.secciones]
      ;[secciones[indice], secciones[destino]] = [secciones[destino], secciones[indice]]
      return { ...f, secciones }
    })
  }

  // El orden guardado (`orden_equipo`) puede no incluir todavía a todos los
  // barberos activos (uno recién agregado desde la pestaña Barberos, o el
  // orden nunca se tocó) — `ordenarEquipo` ya resuelve eso agregándolos al
  // final. Acá se recalcula la lista completa y visible antes de mover, así
  // el resultado del swap siempre queda explícito para todos, no solo para
  // los que ya estaban en la lista guardada.
  function moverBarberoEnEquipo(indice, direccion) {
    setForm((f) => {
      const idsActuales = ordenarEquipo(barberia.barberos, f.orden_equipo).map((b) => b.id)
      const destino = indice + direccion
      if (destino < 0 || destino >= idsActuales.length) return f
      ;[idsActuales[indice], idsActuales[destino]] = [idsActuales[destino], idsActuales[indice]]
      return { ...f, orden_equipo: idsActuales }
    })
  }

  async function agregarImagenesAGaleria(id, evento) {
    let archivos = Array.from(evento.target.files ?? [])
    if (archivos.length === 0) return
    // El tope se aplica acá, antes de subir — así una barbería en Equipo
    // que selecciona 10 fotos de una vez no paga la subida de las que van a
    // quedar descartadas igual.
    const seccionActual = form.secciones.find((s) => s.id === id)
    const cupo = maxFotosGaleria(barberia.plan_id) - (seccionActual?.imagenes?.length ?? 0)
    setAvisoLimiteFotos(cupo < archivos.length ? `Se subieron ${Math.max(cupo, 0)} de ${archivos.length} fotos — llegaste al máximo de tu plan.` : null)
    if (cupo <= 0) {
      evento.target.value = ''
      return
    }
    archivos = archivos.slice(0, cupo)
    setSubiendo(true)
    try {
      const nuevas = await Promise.all(
        archivos.map(async (archivo) => ({
          url: await subirImagenBarberia(archivo, { barberiaId: barberia.id, maxAncho: 1200, maxAlto: 1600 }),
          tamano: 'normal',
          leyenda: '',
        }))
      )
      setForm((f) => ({
        ...f,
        secciones: f.secciones.map((s) =>
          s.id === id ? { ...s, imagenes: [...(s.imagenes ?? []), ...nuevas] } : s
        ),
      }))
    } finally {
      setSubiendo(false)
      evento.target.value = ''
    }
  }

  function moverImagenEnGaleria(idSeccion, indice, direccion) {
    setForm((f) => ({
      ...f,
      secciones: f.secciones.map((s) => {
        if (s.id !== idSeccion) return s
        const destino = indice + direccion
        if (destino < 0 || destino >= s.imagenes.length) return s
        const imagenes = [...s.imagenes]
        ;[imagenes[indice], imagenes[destino]] = [imagenes[destino], imagenes[indice]]
        return { ...s, imagenes }
      }),
    }))
  }

  function quitarImagenDeGaleria(idSeccion, indice) {
    const foto = form.secciones.find((s) => s.id === idSeccion)?.imagenes?.[indice]
    if (foto?.url) borrarImagenBarberia(foto.url)
    setForm((f) => ({
      ...f,
      secciones: f.secciones.map((s) =>
        s.id === idSeccion ? { ...s, imagenes: s.imagenes.filter((_, i) => i !== indice) } : s
      ),
    }))
  }

  function actualizarFotoEnGaleria(idSeccion, indice, cambios) {
    setForm((f) => ({
      ...f,
      secciones: f.secciones.map((s) =>
        s.id === idSeccion
          ? { ...s, imagenes: s.imagenes.map((foto, i) => (i === indice ? { ...foto, ...cambios } : foto)) }
          : s
      ),
    }))
  }

  function agregarTestimonio(idSeccion) {
    setForm((f) => ({
      ...f,
      secciones: f.secciones.map((s) =>
        s.id === idSeccion ? { ...s, items: [...(s.items ?? []), nuevoTestimonio()] } : s
      ),
    }))
  }

  function actualizarTestimonio(idSeccion, idTestimonio, cambios) {
    setForm((f) => ({
      ...f,
      secciones: f.secciones.map((s) =>
        s.id === idSeccion
          ? { ...s, items: s.items.map((t) => (t.id === idTestimonio ? { ...t, ...cambios } : t)) }
          : s
      ),
    }))
  }

  function quitarTestimonio(idSeccion, idTestimonio) {
    setForm((f) => ({
      ...f,
      secciones: f.secciones.map((s) =>
        s.id === idSeccion ? { ...s, items: s.items.filter((t) => t.id !== idTestimonio) } : s
      ),
    }))
  }

  async function subirImagenDeSeccion(id, evento) {
    const archivo = evento.target.files?.[0]
    if (!archivo) return
    setSubiendo(true)
    try {
      const urlAnterior = form.secciones.find((s) => s.id === id)?.imagen
      const url = await subirImagenBarberia(archivo, { barberiaId: barberia.id, maxAncho: 1200, maxAlto: 1200 })
      actualizarSeccion(id, { imagen: url })
      if (urlAnterior) borrarImagenBarberia(urlAnterior)
    } finally {
      setSubiendo(false)
      evento.target.value = ''
    }
  }

  async function guardarCambios(evento) {
    evento.preventDefault()
    setEstadoToast('cargando')
    try {
      await guardar.mutateAsync({
        logo_url: form.logo_url,
        direccion: form.direccion,
        telefono_whatsapp: form.telefono_whatsapp,
        dias_maximos_reserva: form.dias_maximos_reserva,
        color_primario: form.color_primario || null,
        color_header: form.color_header || null,
        banner_url: form.banner_url || null,
        fuente_display: form.fuente_display,
        tema: form.tema,
        eslogan: form.eslogan,
        eslogan_color: form.eslogan_color || null,
        descripcion: form.descripcion,
        secciones: form.secciones,
        orden_equipo: form.orden_equipo,
        estilo_whatsapp: form.estilo_whatsapp,
        whatsapp_color: form.whatsapp_color || null,
        whatsapp_tamano: form.whatsapp_tamano,
        estilo_tarjetas: form.estilo_tarjetas,
      })
      setFormGuardado(JSON.stringify(form))
      setEstadoToast('ok')
    } catch {
      setEstadoToast('error')
    }
  }

  if (isLoading || !form) {
    return (
      <div className="py-12">
        <Loader label="Cargando personalización" />
      </div>
    )
  }

  if (isError) {
    return (
      <p role="alert" className="py-8 text-sm text-red-700">
        No pudimos cargar la personalización.
      </p>
    )
  }

  return (
    <div>
      {/* Sangrado completo a propósito, desde el título hasta el formulario:
          todo este bloque necesita más ancho del que deja el contenedor
          angosto del panel (heredado de PanelShell, compartido con el resto
          de las pestañas) — y todo tiene que alinearse al mismo borde
          izquierdo real de la página, título incluido, en vez de que el
          título quede más metido hacia el centro que el formulario de abajo. */}
      <div
        className={`relative left-1/2 right-1/2 -mx-[50vw] w-screen px-6 md:px-10 max-md:static max-md:mx-0 max-md:w-auto max-md:px-0 ${
          hayCambiosSinGuardar ? 'max-md:pb-20' : ''
        }`}
      >
        <h1 className="font-display text-2xl font-light tracking-tight text-negro-barbero md:text-3xl max-md:text-[28px] max-md:leading-tight">
          <span className="md:hidden">Mi página</span>
          <span className="max-md:hidden">Personalización</span>
        </h1>
        <p className="mt-1.5 text-[15px] leading-snug text-gris-calido-500 md:hidden">
          Edita y revisa la vista previa al final.{' '}
          <a
            href={hrefPaginaPublica(barberia.slug)}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-cobre-texto underline decoration-cobre/40 underline-offset-2"
          >
            Ver página pública
          </a>
        </p>
        <p className="mt-2 max-w-lg text-sm text-gris-calido-700 max-md:hidden">
          Así se ve tu página pública. Cambia lo que quieras a la izquierda — la vista previa de al
          lado se actualiza al instante, con el mismo botón para ver cómo queda en PC o en el
          celular de un cliente, y recién queda pública cuando guardas.{' '}
          <HoverLink href={`/${barberia.slug}`} target="_blank" rel="noreferrer">
            Ver página pública →
          </HoverLink>
        </p>

        <ModalConfirmacion
          abierto={Boolean(confirmacion)}
          titulo={confirmacion?.titulo}
          mensaje={confirmacion?.mensaje}
          textoConfirmar={confirmacion?.textoConfirmar}
          textoCancelar="Volver"
          onConfirmar={() => {
            confirmacion.accion()
            setConfirmacion(null)
          }}
          onCerrar={() => setConfirmacion(null)}
        />

        <ModalFormulario
          abierto={esMobile && avisoMovilAbierto}
          titulo="Mejor desde un computador"
          onCerrar={cerrarAvisoMovil}
        >
          <p className="text-base leading-relaxed text-gris-calido-700">
            Puedes editar tu página desde el celular, pero en un computador vas a ver la página completa junto
            a la vista previa y es mucho más cómodo comparar cada cambio.
          </p>
          <label className="mt-5 flex min-h-12 items-center gap-3 text-base text-negro-barbero">
            <input
              type="checkbox"
              checked={noVolverAMostrar}
              onChange={(evento) => setNoVolverAMostrar(evento.target.checked)}
              className="h-5 w-5 accent-cobre"
            />
            No volver a mostrar
          </label>
          <button
            type="button"
            onClick={cerrarAvisoMovil}
            className="mt-4 min-h-12 w-full rounded-xl bg-cobre-oscuro text-base font-semibold text-hueso active:brightness-110"
          >
            Entendido
          </button>
        </ModalFormulario>

        {hayCambiosSinGuardar && (
          <p className="mt-4 flex items-center gap-2 rounded-md border border-cobre/40 bg-cobre/10 px-3 py-2 text-xs text-cobre-texto max-md:hidden">
            <span aria-hidden="true">●</span> Tienes cambios sin guardar — la página pública todavía
            muestra la versión anterior.
          </p>
        )}

        {/* En pantallas chicas (debajo de `lg`) el grid cae a una sola
            columna — formulario y luego vista previa, como antes. */}
        <nav
          aria-label="Grupos de la personalización"
          className="sticky top-[calc(env(safe-area-inset-top)+3.5rem)] z-20 -mx-4 mt-4 border-b border-gris-calido-200 bg-hueso/95 backdrop-blur md:hidden"
        >
          <div ref={chipsRef} className="relative flex gap-2 overflow-x-auto px-4 py-2.5 [scrollbar-width:none]">
            {GRUPOS_MOVIL.map(([id, etiqueta]) => (
              <button
                key={id}
                type="button"
                data-grupo={id}
                onClick={() => irAGrupo(id)}
                className={`min-h-10 shrink-0 rounded-full border px-4 text-[15px] transition-colors ${
                  grupoVisible === id
                    ? 'border-negro-barbero bg-negro-barbero text-hueso'
                    : 'border-gris-calido-200 bg-white text-gris-calido-700'
                }`}
              >
                {etiqueta}
              </button>
            ))}
          </div>
        </nav>

        <form onSubmit={guardarCambios} className="mt-8 max-md:mt-5">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[480px_minmax(0,1fr)] lg:items-start">
          {/* Columna izquierda: formulario */}
          <div className="flex max-w-lg flex-col gap-12 lg:max-w-none max-md:min-w-0 max-md:gap-6">
          <section id="grupo-identidad" className="flex flex-col gap-6 max-md:scroll-mt-32 max-md:rounded-2xl max-md:border max-md:border-gris-calido-200 max-md:bg-white max-md:p-4">
            <TituloGrupo numero="01">Identidad</TituloGrupo>

            <div className="flex flex-col gap-2">
              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Plantillas completas</span>
              <p className="text-[13px] leading-snug text-gris-calido-500 md:hidden">
                Aplica paleta, tipografía y estilo juntos. Después puedes ajustar cada cosa.
              </p>
              <p className="text-xs text-gris-calido-500 max-md:hidden">
                Un punto de partida real, no solo de color: aplica paleta, tipografía, estilo de
                tarjetas y cómo se ven tus secciones, todo junto. Sin agregar ni sacar ninguna — solo
                les cambia el estilo a las que ya tienes. Después sigues pudiendo ajustar cualquier
                cosa por separado, campo por campo.
              </p>
              <div className="flex flex-wrap gap-3 max-md:-mx-4 max-md:flex-nowrap max-md:overflow-x-auto max-md:px-4 max-md:pb-1 max-md:[scrollbar-width:none]">
                {PLANTILLAS_COMPLETAS.map((plantilla) => (
                  <button
                    key={plantilla.nombre}
                    type="button"
                    onClick={() => aplicarPlantillaCompleta(plantilla)}
                    title={plantilla.descripcion}
                    className="flex w-32 flex-col gap-2 rounded-md border border-gris-calido-200 p-3 text-left transition-colors hover:border-cobre max-md:w-36 max-md:shrink-0 max-md:rounded-xl max-md:active:border-cobre"
                  >
                    <span
                      className="h-10 w-full rounded"
                      style={{
                        background: `linear-gradient(135deg, ${plantilla.color_primario || '#a85c32'} 50%, ${plantilla.color_header || '#1c1b19'} 50%)`,
                      }}
                    />
                    <span className="text-xs font-medium text-negro-barbero max-md:text-[15px]">{plantilla.nombre}</span>
                    <span className="text-[10px] leading-snug text-gris-calido-500 max-md:text-xs">
                      {plantilla.descripcion}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Logo</span>
              <div className="flex items-center gap-4">
                {form.logo_url ? (
                  <img src={form.logo_url} alt="Logo" className="h-14 w-14 rounded-full object-cover" />
                ) : (
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gris-calido-200 text-xs text-gris-calido-400">
                    Sin logo
                  </span>
                )}
                <SelectorArchivo etiqueta="Seleccionar imagen" cargando={subiendo} onChange={subirLogo} />
                {form.logo_url && (
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmacion({
                        titulo: 'Quitar logo',
                        mensaje: 'El logo se borra de inmediato y no se puede recuperar — para volver a tenerlo hay que subirlo de nuevo.',
                        textoConfirmar: 'Quitar logo',
                        accion: () => {
                          if (form.logo_url) borrarImagenBarberia(form.logo_url)
                          setForm((f) => ({ ...f, logo_url: null }))
                        },
                      })
                    }
                    className="text-xs text-gris-calido-500 underline-offset-2 hover:text-red-700 hover:underline"
                  >
                    Quitar
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Foto de portada</span>
              <p className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                Se muestra de fondo en el encabezado, detrás del nombre — si no subes una, el
                encabezado queda con el color de abajo, como hasta ahora.
              </p>
              <div className="flex items-center gap-4">
                {form.banner_url ? (
                  <img src={form.banner_url} alt="Portada" className="h-14 w-24 rounded-md object-cover" />
                ) : (
                  <span className="flex h-14 w-24 items-center justify-center rounded-md border border-dashed border-gris-calido-200 text-xs text-gris-calido-400">
                    Sin portada
                  </span>
                )}
                <SelectorArchivo etiqueta="Seleccionar imagen" cargando={subiendo} onChange={subirBanner} />
                {form.banner_url && (
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmacion({
                        titulo: 'Quitar portada',
                        mensaje: 'La foto de portada se borra de inmediato y no se puede recuperar — para volver a tenerla hay que subirla de nuevo.',
                        textoConfirmar: 'Quitar portada',
                        accion: () => {
                          if (form.banner_url) borrarImagenBarberia(form.banner_url)
                          setForm((f) => ({ ...f, banner_url: null }))
                        },
                      })
                    }
                    className="text-xs text-gris-calido-500 underline-offset-2 hover:text-red-700 hover:underline"
                  >
                    Quitar
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Paletas sugeridas</span>
              <p className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                Un clic aplica color de marca + color del header + modo oscuro/claro juntos, ya
                combinados — sigues pudiendo tocar cada uno por separado después.
              </p>
              <div className="flex flex-wrap gap-3">
                {PALETAS_SUGERIDAS.map((paleta) => (
                  <button
                    key={paleta.nombre}
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        color_primario: paleta.color_primario,
                        color_header: paleta.color_header,
                        tema: paleta.tema,
                      }))
                    }
                    title={paleta.nombre}
                    className="flex flex-col items-center gap-1.5 rounded-md p-1.5 transition-colors hover:bg-gris-calido-100"
                  >
                    <span
                      className="h-8 w-8 rounded-full border border-gris-calido-200"
                      style={{
                        background: `linear-gradient(135deg, ${paleta.muestraPrimario} 50%, ${paleta.muestraHeader} 50%)`,
                      }}
                    />
                    <span className="text-[10px] text-gris-calido-500 max-md:text-xs">{paleta.nombre}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Estilo de tarjetas</span>
              <p className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                Cómo se ven las tarjetas y tablas de toda tu página — testimonios, equipo, horario,
                servicios y el formulario de reserva cambian todos juntos.
              </p>
              <div className="flex gap-2 max-md:flex-wrap">
                {[
                  ['bordes', 'Bordes', 'Borde fino, el look de siempre'],
                  ['flotante', 'Flotante', 'Sin borde, más sombra — se despegan de la página. Se ajusta solo en modo oscuro.'],
                  ['plano', 'Plano', 'Sin borde ni sombra, el más minimalista'],
                ].map(([valor, etiqueta, descripcion]) => (
                  <button
                    key={valor}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, estilo_tarjetas: valor }))}
                    title={descripcion}
                    className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                      (form.estilo_tarjetas ?? 'bordes') === valor
                        ? 'border-cobre text-cobre-texto'
                        : 'border-gris-calido-200 text-gris-calido-500'
                    }`}
                  >
                    {etiqueta}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <label className="flex flex-col gap-2">
                <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Color de marca</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    name="color_primario"
                    value={form.color_primario || '#a85c32'}
                    onChange={(e) => setForm((f) => ({ ...f, color_primario: e.target.value }))}
                    className="h-11 w-14 cursor-pointer border border-gris-calido-200 bg-transparent"
                  />
                  {form.color_primario && (
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, color_primario: '' }))}
                      aria-label="Quitar color de marca"
                      className="text-xs text-gris-calido-500 hover:text-red-700 max-md:min-h-11 max-md:min-w-11"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </label>

              <label className="flex flex-col gap-2">
                <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Color del header</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    name="color_header"
                    value={form.color_header || '#1c1b19'}
                    onChange={(e) => setForm((f) => ({ ...f, color_header: e.target.value }))}
                    className="h-11 w-14 cursor-pointer border border-gris-calido-200 bg-transparent"
                  />
                  {form.color_header && (
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, color_header: '' }))}
                      aria-label="Quitar color del header"
                      className="text-xs text-gris-calido-500 hover:text-red-700 max-md:min-h-11 max-md:min-w-11"
                    >
                      ✕
                    </button>
                  )}
                </div>
                <span className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">El texto se ajusta solo para seguir siendo legible.</span>
              </label>
            </div>

            <label className="flex flex-col gap-2">
              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Tipografía del nombre de tu barbería</span>
              <select
                name="fuente_display"
                value={form.fuente_display}
                onChange={(e) => {
                  const clave = e.target.value
                  asegurarFuenteCargada(clave)
                  setForm((f) => ({ ...f, fuente_display: clave }))
                }}
                className="min-h-11 border-b border-gris-calido-200 bg-transparent py-2 text-negro-barbero outline-none transition-colors focus:border-cobre"
              >
                {FUENTES_DISPONIBLES.map((f) => (
                  <option key={f.clave} value={f.clave}>
                    {f.etiqueta}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Interruptor
                  activo={form.tema === 'oscuro'}
                  etiqueta="Modo oscuro de la página pública"
                  onCambiar={(valor) => setForm((f) => ({ ...f, tema: valor ? 'oscuro' : 'claro' }))}
                />
                <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Modo oscuro</span>
              </div>
              {form.tema === 'oscuro' && (
                <ul className="flex flex-col gap-1 border-l-2 border-cobre/30 pl-4 text-xs text-gris-calido-500">
                  <li>Usa fotos con buen contraste: en fondo oscuro, una foto muy oscura se pierde.</li>
                  <li>Si eliges un color de marca, prueba tonos algo más claros — se ven mejor sobre fondo oscuro.</li>
                  <li>El color del header y el color de marca siguen siendo independientes de esto.</li>
                </ul>
              )}
            </div>
          </section>

          <section id="grupo-textos" className="flex flex-col gap-6 max-md:scroll-mt-32 max-md:rounded-2xl max-md:border max-md:border-gris-calido-200 max-md:bg-white max-md:p-4">
            <TituloGrupo numero="02">Textos y contacto</TituloGrupo>

            <label className="flex flex-col gap-2">
              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Eslogan</span>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  name="eslogan"
                  value={form.eslogan}
                  onChange={(e) => setForm((f) => ({ ...f, eslogan: e.target.value }))}
                  placeholder="Corte de barrio, oficio de siempre"
                  className="min-h-11 flex-1 border-b border-gris-calido-200 bg-transparent py-2 text-negro-barbero outline-none transition-colors focus:border-cobre"
                />
                <input
                  type="color"
                  name="eslogan_color"
                  value={form.eslogan_color || '#a85c32'}
                  onChange={(e) => setForm((f) => ({ ...f, eslogan_color: e.target.value }))}
                  aria-label="Color del eslogan"
                  className="h-11 w-11 shrink-0 cursor-pointer border border-gris-calido-200 bg-transparent"
                />
                {form.eslogan_color && (
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, eslogan_color: '' }))}
                    aria-label="Quitar color del eslogan"
                    className="shrink-0 text-xs text-gris-calido-500 hover:text-red-700"
                  >
                    ✕
                  </button>
                )}
              </div>
              <span className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                Sin elegir un color, se ajusta solo para contrastar con el header.
              </span>
            </label>

            <label className="flex flex-col gap-2">
              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Descripción</span>
              <textarea
                name="descripcion"
                value={form.descripcion}
                onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
                rows={3}
                placeholder="Cuéntale a tus clientes qué hace especial a tu barbería."
                className="border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Dirección</span>
              <input
                type="text"
                name="direccion"
                value={form.direccion}
                onChange={(e) => setForm((f) => ({ ...f, direccion: e.target.value }))}
                placeholder="Av. Irarrázaval 2140, Ñuñoa"
                className="min-h-11 border-b border-gris-calido-200 bg-transparent py-2 text-negro-barbero outline-none transition-colors focus:border-cobre"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Teléfono de WhatsApp</span>
              <input
                type="tel"
                name="telefono_whatsapp"
                value={form.telefono_whatsapp}
                onChange={(e) => setForm((f) => ({ ...f, telefono_whatsapp: e.target.value }))}
                placeholder="+56 9 1111 2222"
                className="min-h-11 border-b border-gris-calido-200 bg-transparent py-2 text-negro-barbero outline-none transition-colors focus:border-cobre"
              />
            </label>

            <div className="flex flex-col gap-2">
              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Cómo mostrar el WhatsApp</span>
              <div className="flex gap-2 max-md:flex-wrap">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, estilo_whatsapp: 'enlace' }))}
                  className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                    form.estilo_whatsapp === 'enlace'
                      ? 'border-cobre text-cobre-texto'
                      : 'border-gris-calido-200 text-gris-calido-500'
                  }`}
                >
                  Enlace en el header
                </button>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, estilo_whatsapp: 'burbuja' }))}
                  className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                    form.estilo_whatsapp === 'burbuja'
                      ? 'border-cobre text-cobre-texto'
                      : 'border-gris-calido-200 text-gris-calido-500'
                  }`}
                >
                  Burbuja flotante
                </button>
              </div>
              <span className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                {form.estilo_whatsapp === 'burbuja'
                  ? 'Un botón circular fijo en la esquina, visible en toda la página.'
                  : 'El texto "Escribir por WhatsApp" junto a la dirección, en el encabezado.'}
              </span>
            </div>

            {form.estilo_whatsapp === 'burbuja' && (
              <div className="flex flex-col gap-4 rounded-lg border border-gris-calido-200 p-4">
                <label className="flex flex-col gap-2">
                  <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Color de la burbuja</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      name="whatsapp_color"
                      value={form.whatsapp_color || '#a85c32'}
                      onChange={(e) => setForm((f) => ({ ...f, whatsapp_color: e.target.value }))}
                      className="h-11 w-14 cursor-pointer border border-gris-calido-200 bg-transparent"
                    />
                    {form.whatsapp_color && (
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, whatsapp_color: '' }))}
                        aria-label="Quitar color de la burbuja de WhatsApp"
                        className="text-xs text-gris-calido-500 hover:text-red-700 max-md:min-h-11 max-md:min-w-11"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <span className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                    Sin elegir, usa el color de marca (arriba, en Identidad).
                  </span>
                </label>

                <div className="flex flex-col gap-2">
                  <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Tamaño</span>
                  <div className="flex gap-2 max-md:flex-wrap">
                    {[
                      ['chica', 'Chica'],
                      ['mediana', 'Mediana'],
                      ['grande', 'Grande'],
                    ].map(([valor, etiqueta]) => (
                      <button
                        key={valor}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, whatsapp_tamano: valor }))}
                        className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                          form.whatsapp_tamano === valor
                            ? 'border-cobre text-cobre-texto'
                            : 'border-gris-calido-200 text-gris-calido-500'
                        }`}
                      >
                        {etiqueta}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          <section id="grupo-secciones" className="flex flex-col gap-4 max-md:min-w-0 max-md:scroll-mt-32 max-md:rounded-2xl max-md:border max-md:border-gris-calido-200 max-md:bg-white max-md:p-4">
            <TituloGrupo numero="03">Secciones de la página</TituloGrupo>

            {!puedeSecciones ? (
              <div className="rounded-lg border border-dashed border-cobre/40 bg-cobre/5 p-5">
                <p className="text-sm text-gris-calido-700">
                  Las secciones extra (galería de fotos, imagen y texto, y tu equipo de barberos) están
                  disponibles desde el plan <strong>Equipo</strong>. Si ya tenías secciones armadas de
                  antes, siguen guardadas — vuelven a aparecer apenas subas de plan.
                </p>
                <p className="mt-2 text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                  Habla con el administrador de la plataforma para mejorar tu plan.
                </p>
              </div>
            ) : (
              <>
                <p className="-mt-1 text-[13px] leading-snug text-gris-calido-500 md:hidden">
                  Toca una sección para editarla. El orden de la lista es el orden en tu página.
                </p>
                <p className="-mt-2 text-xs text-gris-calido-500 max-md:hidden">
                  Click en una sección para abrirla y editarla — el orden de la lista es el orden real en
                  tu página, entre el encabezado y el formulario de reserva. Incluye galerías, bloques de
                  imagen y texto, tu equipo de barberos, tu horario de atención, y tus servicios y
                  precios — todo se puede reordenar entre sí, por ejemplo para mostrar el equipo antes o
                  después de las fotos del trabajo.
                </p>
                {!seccionDisponibleParaPlan('imagen_texto', planId) && (
                  <p className="-mt-2 flex items-center gap-1.5 text-xs text-gris-calido-500">
                    <IconoCandado className="h-3 w-3 shrink-0" />
                    Imagen y texto, y testimonios son exclusivas del plan Estudio.
                  </p>
                )}

                {form.secciones.map((seccion, indice) => {
              const abierta = seccionAbiertaId === seccion.id
              const disponible = seccionDisponibleParaPlan(seccion.tipo, planId)
              return (
                <div
                  key={seccion.id}
                  className={`overflow-hidden rounded-lg border transition-colors ${
                    !disponible ? 'border-gris-calido-200 bg-gris-calido-100/40' : abierta ? 'border-cobre' : 'border-gris-calido-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 p-3 max-md:flex-wrap max-md:gap-0 max-md:p-0">
                    <button
                      type="button"
                      onClick={() => disponible && setSeccionAbiertaId(abierta ? null : seccion.id)}
                      disabled={!disponible}
                      title={!disponible ? 'Disponible desde el plan Estudio' : undefined}
                      className={`flex flex-1 items-center gap-3 text-left max-md:min-h-14 max-md:min-w-0 max-md:basis-full max-md:flex-wrap max-md:gap-x-2.5 max-md:gap-y-0.5 max-md:px-3.5 max-md:py-2.5 ${!disponible ? 'cursor-not-allowed opacity-60' : ''}`}
                    >
                      {disponible ? (
                        <span className="text-xs text-gris-calido-400">{abierta ? '▾' : '▸'}</span>
                      ) : (
                        <IconoCandado className="h-3.5 w-3.5 shrink-0 text-gris-calido-400" />
                      )}
                      <span className="versalitas shrink-0 text-xs text-gris-calido-500 max-md:text-[13px]">
                        {ETIQUETA_TIPO_SECCION[seccion.tipo]}
                      </span>
                      <span className="truncate text-sm text-negro-barbero max-md:basis-full max-md:pl-5 max-md:text-[15px]">
                        {disponible
                          ? resumenSeccion(seccion, equipoOrdenado.length, barberia.servicios?.length ?? 0)
                          : 'Disponible desde el plan Estudio'}
                      </span>
                    </button>
                    <div className="flex shrink-0 gap-2 text-xs text-gris-calido-500 max-md:basis-full max-md:gap-1 max-md:border-t max-md:border-gris-calido-100 max-md:px-1.5 max-md:text-base">
                      <button
                        type="button"
                        onClick={() => moverSeccion(indice, -1)}
                        disabled={indice === 0}
                        aria-label="Subir esta sección"
                        className="disabled:opacity-30 max-md:min-h-11 max-md:min-w-11"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moverSeccion(indice, 1)}
                        disabled={indice === form.secciones.length - 1}
                        aria-label="Bajar esta sección"
                        className="disabled:opacity-30 max-md:min-h-11 max-md:min-w-11"
                      >
                        ↓
                      </button>
                      <button type="button" onClick={() =>
                          setConfirmacion({
                            titulo: 'Eliminar sección',
                            mensaje: 'La sección y todo su contenido salen de tu página cuando guardes los cambios.',
                            textoConfirmar: 'Eliminar sección',
                            accion: () => quitarSeccion(seccion.id),
                          })
                        } className="hover:text-red-700 max-md:ml-auto max-md:min-h-11 max-md:px-3 max-md:text-[15px] max-md:text-red-700">
                        Eliminar
                      </button>
                    </div>
                  </div>

                  {abierta && (
                    <div className="border-t border-gris-calido-200 bg-hueso/60 p-4 max-md:px-3.5">
                      {seccion.tipo === 'galeria' && (
                        <div className="flex flex-col gap-4">
                          <input
                            type="text"
                            name="seccion_titulo"
                            value={seccion.titulo}
                            onChange={(e) => actualizarSeccion(seccion.id, { titulo: e.target.value })}
                            placeholder="Título de la sección — ej: Nuestro trabajo"
                            className="min-h-11 border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                          />

                          <div className="flex flex-col gap-1">
                            <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Estilo</span>
                            <div className="flex gap-2 max-md:flex-wrap">
                              {[
                                ['grilla', 'Grilla'],
                                ['carrusel', 'Carrusel'],
                              ].map(([valor, etiqueta]) => (
                                <button
                                  key={valor}
                                  type="button"
                                  onClick={() => actualizarSeccion(seccion.id, { estilo: valor })}
                                  className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                    (seccion.estilo ?? 'grilla') === valor
                                      ? 'border-cobre text-cobre-texto'
                                      : 'border-gris-calido-200 text-gris-calido-500'
                                  }`}
                                >
                                  {etiqueta}
                                </button>
                              ))}
                            </div>
                          </div>

                          {(seccion.estilo ?? 'grilla') === 'carrusel' && (
                            <>
                              <div className="flex flex-col gap-1">
                                <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Posición</span>
                                <div className="flex gap-2 max-md:flex-wrap">
                                  {[
                                    ['izquierda', 'Izquierda'],
                                    ['centro', 'Centro'],
                                    ['derecha', 'Derecha'],
                                  ].map(([valor, etiqueta]) => (
                                    <button
                                      key={valor}
                                      type="button"
                                      onClick={() => actualizarSeccion(seccion.id, { posicion: valor })}
                                      className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                        (seccion.posicion ?? 'centro') === valor
                                          ? 'border-cobre text-cobre-texto'
                                          : 'border-gris-calido-200 text-gris-calido-500'
                                      }`}
                                    >
                                      {etiqueta}
                                    </button>
                                  ))}
                                </div>
                                <span className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                                  "Centro" no muestra texto al lado. En "Izquierda"/"Derecha" el carrusel
                                  queda en una columna y el texto de abajo aparece en la columna opuesta.
                                </span>
                              </div>

                              <div className="flex flex-col gap-1">
                                <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Tamaño de la foto</span>
                                <div className="flex gap-2 max-md:flex-wrap">
                                  {[
                                    ['chica', 'Chica'],
                                    ['mediana', 'Mediana'],
                                    ['grande', 'Grande'],
                                  ].map(([valor, etiqueta]) => (
                                    <button
                                      key={valor}
                                      type="button"
                                      onClick={() => actualizarSeccion(seccion.id, { imagen_tamano: valor })}
                                      className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                        (seccion.imagen_tamano ?? 'mediana') === valor
                                          ? 'border-cobre text-cobre-texto'
                                          : 'border-gris-calido-200 text-gris-calido-500'
                                      }`}
                                    >
                                      {etiqueta}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {(seccion.posicion ?? 'centro') !== 'centro' && (
                                <div className="flex flex-col gap-3 rounded-lg border border-gris-calido-200 p-4">
                                  <textarea
                                    name="galeria_texto"
                                    value={seccion.texto ?? ''}
                                    onChange={(e) => actualizarSeccion(seccion.id, { texto: e.target.value })}
                                    rows={3}
                                    placeholder="Texto acompañante — ej: 15 años de oficio, un corte a la vez."
                                    className="border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                                  />
                                  <div className="flex flex-wrap items-center gap-5">
                                    <div className="flex items-center gap-3">
                                      <Interruptor
                                        activo={Boolean(seccion.texto_cursiva)}
                                        etiqueta="Cursiva"
                                        onCambiar={(valor) => actualizarSeccion(seccion.id, { texto_cursiva: valor })}
                                      />
                                      <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Cursiva</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <Interruptor
                                        activo={Boolean(seccion.texto_subrayado)}
                                        etiqueta="Subrayado"
                                        onCambiar={(valor) =>
                                          actualizarSeccion(seccion.id, { texto_subrayado: valor })
                                        }
                                      />
                                      <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Subrayado</span>
                                    </div>
                                  </div>

                                  <div className="flex flex-col gap-1">
                                    <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Tamaño</span>
                                    <div className="flex gap-2 max-md:flex-wrap">
                                      {[
                                        ['chica', 'Chica'],
                                        ['mediana', 'Mediana'],
                                        ['grande', 'Grande'],
                                        ['enorme', 'Enorme'],
                                      ].map(([valor, etiqueta]) => (
                                        <button
                                          key={valor}
                                          type="button"
                                          onClick={() => actualizarSeccion(seccion.id, { texto_tamano: valor })}
                                          className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                            (seccion.texto_tamano ?? 'mediana') === valor
                                              ? 'border-cobre text-cobre-texto'
                                              : 'border-gris-calido-200 text-gris-calido-500'
                                          }`}
                                        >
                                          {etiqueta}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  <label className="flex flex-col gap-1">
                                    <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Tipografía</span>
                                    <select
                                      name="galeria_texto_fuente"
                                      value={seccion.texto_fuente ?? ''}
                                      onChange={(e) => {
                                        const clave = e.target.value || null
                                        if (clave) asegurarFuenteCargada(clave)
                                        actualizarSeccion(seccion.id, { texto_fuente: clave })
                                      }}
                                      className="min-h-11 border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                                    >
                                      <option value="">La misma del sitio</option>
                                      {FUENTES_DISPONIBLES.map((f) => (
                                        <option key={f.clave} value={f.clave}>
                                          {f.etiqueta}
                                        </option>
                                      ))}
                                    </select>
                                  </label>

                                  <div className="flex flex-col gap-2 border-t border-gris-calido-200 pt-3">
                                    <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">
                                      Frase destacada (opcional)
                                    </span>
                                    <div className="flex items-center gap-3">
                                      <input
                                        type="text"
                                        name="galeria_texto_resaltado"
                                        value={seccion.texto_resaltado ?? ''}
                                        onChange={(e) =>
                                          actualizarSeccion(seccion.id, { texto_resaltado: e.target.value })
                                        }
                                        placeholder="ej: hecho a mano."
                                        className="min-h-11 flex-1 border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                                      />
                                      <input
                                        type="color"
                                        name="galeria_texto_resaltado_color"
                                        value={seccion.texto_resaltado_color || '#1c1b19'}
                                        onChange={(e) =>
                                          actualizarSeccion(seccion.id, {
                                            texto_resaltado_color: e.target.value,
                                          })
                                        }
                                        aria-label="Color de la frase destacada"
                                        className="h-11 w-11 shrink-0 cursor-pointer border border-gris-calido-200 bg-transparent"
                                      />
                                      {seccion.texto_resaltado_color && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            actualizarSeccion(seccion.id, { texto_resaltado_color: null })
                                          }
                                          aria-label="Quitar color de la frase destacada"
                                          className="text-xs text-gris-calido-500 hover:text-red-700 max-md:min-h-11 max-md:min-w-11"
                                        >
                                          ✕
                                        </button>
                                      )}
                                    </div>

                                    <div className="flex flex-col gap-1">
                                      <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Tamaño</span>
                                      <div className="flex gap-2 max-md:flex-wrap">
                                        {[
                                          ['chica', 'Chica'],
                                          ['mediana', 'Mediana'],
                                          ['grande', 'Grande'],
                                          ['enorme', 'Enorme'],
                                        ].map(([valor, etiqueta]) => (
                                          <button
                                            key={valor}
                                            type="button"
                                            onClick={() =>
                                              actualizarSeccion(seccion.id, { texto_resaltado_tamano: valor })
                                            }
                                            className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                              (seccion.texto_resaltado_tamano ?? 'grande') === valor
                                                ? 'border-cobre text-cobre-texto'
                                                : 'border-gris-calido-200 text-gris-calido-500'
                                            }`}
                                          >
                                            {etiqueta}
                                          </button>
                                        ))}
                                      </div>
                                    </div>

                                    <label className="flex flex-col gap-1">
                                      <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Tipografía</span>
                                      <select
                                        name="galeria_texto_resaltado_fuente"
                                        value={seccion.texto_resaltado_fuente ?? ''}
                                        onChange={(e) => {
                                          const clave = e.target.value || null
                                          if (clave) asegurarFuenteCargada(clave)
                                          actualizarSeccion(seccion.id, { texto_resaltado_fuente: clave })
                                        }}
                                        className="min-h-11 border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                                      >
                                        <option value="">La misma del texto normal</option>
                                        {FUENTES_DISPONIBLES.map((f) => (
                                          <option key={f.clave} value={f.clave}>
                                            {f.etiqueta}
                                          </option>
                                        ))}
                                      </select>
                                    </label>

                                    <span className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                                      Se muestra al final del texto de arriba, siempre subrayada — tamaño,
                                      tipografía y color son propios, no dependen del texto normal.
                                    </span>
                                  </div>
                                </div>
                              )}
                            </>
                          )}

                          <div className="flex flex-wrap gap-3">
                            {(seccion.imagenes ?? []).map((foto, i) => (
                              <div key={i} className="flex w-40 flex-col gap-2 rounded border border-gris-calido-200 bg-white p-2 max-md:w-[calc(50%-0.375rem)] max-md:rounded-lg">
                                <img src={foto.url} alt={`Foto ${i + 1}`} className="h-24 w-full rounded object-cover" />
                                <input
                                  type="text"
                                  name="foto_leyenda"
                                  value={foto.leyenda}
                                  onChange={(e) => actualizarFotoEnGaleria(seccion.id, i, { leyenda: e.target.value })}
                                  placeholder="Leyenda"
                                  className="min-h-8 border-b border-gris-calido-200 bg-transparent py-1 text-xs text-negro-barbero outline-none transition-colors focus:border-cobre"
                                />
                                <div className="flex items-center gap-2 text-xs text-gris-calido-500">
                                  <Interruptor
                                    activo={foto.tamano === 'grande'}
                                    etiqueta={`Destacar foto ${i + 1}`}
                                    onCambiar={(valor) =>
                                      actualizarFotoEnGaleria(seccion.id, i, { tamano: valor ? 'grande' : 'normal' })
                                    }
                                  />
                                  Destacar
                                </div>
                                <div className="flex items-center justify-between text-xs text-gris-calido-500">
                                  <button
                                    type="button"
                                    onClick={() => moverImagenEnGaleria(seccion.id, i, -1)}
                                    disabled={i === 0}
                                    aria-label={`Mover foto ${i + 1} antes`}
                                    className="disabled:opacity-30 max-md:min-h-11 max-md:min-w-11 max-md:text-base"
                                  >
                                    ↑
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moverImagenEnGaleria(seccion.id, i, 1)}
                                    disabled={i === seccion.imagenes.length - 1}
                                    aria-label={`Mover foto ${i + 1} después`}
                                    className="disabled:opacity-30 max-md:min-h-11 max-md:min-w-11 max-md:text-base"
                                  >
                                    ↓
                                  </button>
                                  <button type="button" onClick={() =>
                                      setConfirmacion({
                                        titulo: 'Quitar foto',
                                        mensaje: 'La foto se borra de inmediato de tu galería y no se puede recuperar.',
                                        textoConfirmar: 'Quitar foto',
                                        accion: () => quitarImagenDeGaleria(seccion.id, i),
                                      })
                                    } className="hover:text-red-700 max-md:min-h-11 max-md:px-1 max-md:text-[13px]">
                                    Quitar
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                          {(() => {
                            const tope = maxFotosGaleria(planId)
                            const cantidad = seccion.imagenes.length
                            const enElTope = cantidad >= tope
                            return (
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-3">
                                  {enElTope ? (
                                    <span
                                      title="Sube de plan para agregar más fotos"
                                      className="versalitas flex cursor-not-allowed items-center gap-1.5 rounded-md border border-dashed border-gris-calido-200 px-3 py-2 text-xs text-gris-calido-400"
                                    >
                                      <IconoCandado className="h-3 w-3" />
                                      Agregar fotos
                                    </span>
                                  ) : (
                                    <SelectorArchivo
                                      etiqueta="Agregar fotos"
                                      cargando={subiendo}
                                      multiple
                                      onChange={(e) => agregarImagenesAGaleria(seccion.id, e)}
                                    />
                                  )}
                                  {Number.isFinite(tope) && (
                                    <span className="numeros-tabulares text-xs text-gris-calido-500">
                                      {cantidad} / {tope}
                                    </span>
                                  )}
                                </div>
                                {enElTope && (
                                  <p className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                                    Llegaste al máximo de fotos de tu plan ({tope}). El plan Estudio no tiene tope.
                                  </p>
                                )}
                                {avisoLimiteFotos && (
                                  <p className="text-xs text-cobre-texto">{avisoLimiteFotos}</p>
                                )}
                              </div>
                            )
                          })()}
                        </div>
                      )}

                      {seccion.tipo === 'imagen_texto' && (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center gap-3">
                            {seccion.imagen ? (
                              <img src={seccion.imagen} alt="" className="h-14 w-14 rounded object-cover" />
                            ) : (
                              <span className="flex h-14 w-14 items-center justify-center rounded border border-gris-calido-200 text-xs text-gris-calido-400">
                                Sin foto
                              </span>
                            )}
                            <SelectorArchivo
                              etiqueta="Seleccionar imagen"
                              cargando={subiendo}
                              onChange={(e) => subirImagenDeSeccion(seccion.id, e)}
                            />
                          </div>
                          <input
                            type="text"
                            name="seccion_titulo"
                            value={seccion.titulo}
                            onChange={(e) => actualizarSeccion(seccion.id, { titulo: e.target.value })}
                            placeholder="Título — ej: Nuestro espacio"
                            className="min-h-11 border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                          />
                          <textarea
                            name="seccion_texto"
                            value={seccion.texto}
                            onChange={(e) => actualizarSeccion(seccion.id, { texto: e.target.value })}
                            rows={2}
                            placeholder="Texto que acompaña a la imagen"
                            className="border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                          />
                          <div className="flex flex-col gap-1">
                            <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Imagen a la</span>
                            <div className="flex gap-2 max-md:flex-wrap">
                              {[
                                ['izquierda', 'Izquierda'],
                                ['derecha', 'Derecha'],
                              ].map(([valor, etiqueta]) => (
                                <button
                                  key={valor}
                                  type="button"
                                  onClick={() => actualizarSeccion(seccion.id, { posicion_imagen: valor })}
                                  className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                    (seccion.posicion_imagen ?? 'izquierda') === valor
                                      ? 'border-cobre text-cobre-texto'
                                      : 'border-gris-calido-200 text-gris-calido-500'
                                  }`}
                                >
                                  {etiqueta}
                                </button>
                              ))}
                            </div>
                            <span className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                              Solo afecta el orden en pantallas grandes — en el celular la imagen siempre
                              queda arriba.
                            </span>
                          </div>
                        </div>
                      )}

                      {seccion.tipo === 'equipo' && (
                        <div className="flex flex-col gap-4">
                          <input
                            type="text"
                            name="seccion_titulo"
                            value={seccion.titulo}
                            onChange={(e) => actualizarSeccion(seccion.id, { titulo: e.target.value })}
                            placeholder="Título de la sección — ej: Nuestro equipo"
                            className="min-h-11 border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                          />

                          <div className="flex flex-col gap-1">
                            <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Estilo</span>
                            <div className="flex gap-2 max-md:flex-wrap">
                              {[
                                ['grilla', 'Grilla'],
                                ['carrusel', 'Carrusel'],
                              ].map(([valor, etiqueta]) => (
                                <button
                                  key={valor}
                                  type="button"
                                  onClick={() => actualizarSeccion(seccion.id, { estilo: valor })}
                                  className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                    (seccion.estilo ?? 'grilla') === valor
                                      ? 'border-cobre text-cobre-texto'
                                      : 'border-gris-calido-200 text-gris-calido-500'
                                  }`}
                                >
                                  {etiqueta}
                                </button>
                              ))}
                            </div>
                          </div>

                          <p className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                            Este es el orden en que aparecen. Para agregar, quitar o editar la foto y la
                            especialidad de un barbero, ve a la pestaña "Barberos".
                          </p>
                          {equipoOrdenado.length === 0 ? (
                            <p className="text-sm text-gris-calido-500">Todavía no tienes barberos activos.</p>
                          ) : (
                            <div className="flex flex-col gap-2">
                              {equipoOrdenado.map((barbero, i) => (
                                <div
                                  key={barbero.id}
                                  className="flex items-center justify-between gap-3 rounded-lg border border-gris-calido-200 bg-white px-3 py-2"
                                >
                                  <div className="flex items-center gap-3">
                                    {barbero.foto_url ? (
                                      <img
                                        src={barbero.foto_url}
                                        alt={barbero.nombre}
                                        className="h-9 w-9 rounded-full object-cover"
                                        style={{ objectPosition: `${barbero.foto_posicion_x ?? 50}% ${barbero.foto_posicion_y ?? 50}%` }}
                                      />
                                    ) : (
                                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gris-calido-200 text-xs text-gris-calido-400">
                                        {barbero.nombre.trim().charAt(0).toUpperCase()}
                                      </span>
                                    )}
                                    <span className="text-sm text-negro-barbero">{barbero.nombre}</span>
                                  </div>
                                  <div className="flex gap-2 text-xs text-gris-calido-500">
                                    <button
                                      type="button"
                                      onClick={() => moverBarberoEnEquipo(i, -1)}
                                      disabled={i === 0}
                                      aria-label={`Mover a ${barbero.nombre} antes en el equipo`}
                                      className="disabled:opacity-30 max-md:min-h-11 max-md:min-w-11 max-md:text-base"
                                    >
                                      ↑
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => moverBarberoEnEquipo(i, 1)}
                                      disabled={i === equipoOrdenado.length - 1}
                                      aria-label={`Mover a ${barbero.nombre} después en el equipo`}
                                      className="disabled:opacity-30 max-md:min-h-11 max-md:min-w-11 max-md:text-base"
                                    >
                                      ↓
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {seccion.tipo === 'horario' && (
                        <div className="flex flex-col gap-3">
                          <input
                            type="text"
                            name="seccion_titulo"
                            value={seccion.titulo}
                            onChange={(e) => actualizarSeccion(seccion.id, { titulo: e.target.value })}
                            placeholder="Título de la sección — ej: Horario de atención"
                            className="min-h-11 border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                          />
                          <p className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                            El horario en sí se calcula solo, a partir de los horarios reales de tus
                            barberos activos — no se edita a mano acá.
                          </p>

                          <div className="flex flex-col gap-1">
                            <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Vista</span>
                            <div className="flex gap-2 max-md:flex-wrap">
                              {[
                                ['semana', 'Semana completa'],
                                ['resumido', 'Resumido'],
                              ].map(([valor, etiqueta]) => (
                                <button
                                  key={valor}
                                  type="button"
                                  onClick={() => actualizarSeccion(seccion.id, { vista: valor })}
                                  className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                    (seccion.vista ?? 'resumido') === valor
                                      ? 'border-cobre text-cobre-texto'
                                      : 'border-gris-calido-200 text-gris-calido-500'
                                  }`}
                                >
                                  {etiqueta}
                                </button>
                              ))}
                            </div>
                            <span className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                              "Semana completa" muestra los 7 días con el de hoy destacado. Siempre se ve
                              arriba si está abierto ahora.
                            </span>
                          </div>

                          <div className="flex flex-col gap-1">
                            <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Posición</span>
                            <div className="flex gap-2 max-md:flex-wrap">
                              {[
                                ['izquierda', 'Izquierda'],
                                ['centro', 'Centro'],
                                ['derecha', 'Derecha'],
                              ].map(([valor, etiqueta]) => (
                                <button
                                  key={valor}
                                  type="button"
                                  onClick={() => actualizarSeccion(seccion.id, { posicion: valor })}
                                  className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                    (seccion.posicion ?? 'centro') === valor
                                      ? 'border-cobre text-cobre-texto'
                                      : 'border-gris-calido-200 text-gris-calido-500'
                                  }`}
                                >
                                  {etiqueta}
                                </button>
                              ))}
                            </div>
                            <span className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                              "Centro" muestra solo la tabla, sin foto. En "Izquierda"/"Derecha" puedes
                              agregar una foto del local al lado, para darle más credibilidad.
                            </span>
                          </div>

                          {(seccion.posicion ?? 'centro') !== 'centro' && (
                            <>
                              <div className="flex items-center gap-3">
                                {seccion.imagen ? (
                                  <img src={seccion.imagen} alt="" className="h-14 w-14 rounded object-cover" />
                                ) : (
                                  <span className="flex h-14 w-14 items-center justify-center rounded border border-gris-calido-200 text-xs text-gris-calido-400">
                                    Sin foto
                                  </span>
                                )}
                                <SelectorArchivo
                                  etiqueta="Seleccionar imagen"
                                  cargando={subiendo}
                                  onChange={(e) => subirImagenDeSeccion(seccion.id, e)}
                                />
                              </div>

                              <div className="flex flex-col gap-1">
                                <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">
                                  Tamaño de la foto
                                </span>
                                <div className="flex gap-2 max-md:flex-wrap">
                                  {[
                                    ['chica', 'Chica'],
                                    ['mediana', 'Mediana'],
                                    ['grande', 'Grande'],
                                  ].map(([valor, etiqueta]) => (
                                    <button
                                      key={valor}
                                      type="button"
                                      onClick={() => actualizarSeccion(seccion.id, { imagen_tamano: valor })}
                                      className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                        (seccion.imagen_tamano ?? 'mediana') === valor
                                          ? 'border-cobre text-cobre-texto'
                                          : 'border-gris-calido-200 text-gris-calido-500'
                                      }`}
                                    >
                                      {etiqueta}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      )}

                      {seccion.tipo === 'servicios' && (
                        <div className="flex flex-col gap-3">
                          <input
                            type="text"
                            name="seccion_titulo"
                            value={seccion.titulo}
                            onChange={(e) => actualizarSeccion(seccion.id, { titulo: e.target.value })}
                            placeholder="Título de la sección — ej: Servicios y precios"
                            className="min-h-11 border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                          />
                          <p className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                            Se calcula sola a partir de tus servicios reales — no se edita a mano acá,
                            solo se puede ocultar quitando la sección.
                          </p>

                          <div className="flex flex-col gap-1">
                            <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Posición</span>
                            <div className="flex gap-2 max-md:flex-wrap">
                              {[
                                ['izquierda', 'Izquierda'],
                                ['centro', 'Centro'],
                                ['derecha', 'Derecha'],
                              ].map(([valor, etiqueta]) => (
                                <button
                                  key={valor}
                                  type="button"
                                  onClick={() => actualizarSeccion(seccion.id, { posicion: valor })}
                                  className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                    (seccion.posicion ?? 'centro') === valor
                                      ? 'border-cobre text-cobre-texto'
                                      : 'border-gris-calido-200 text-gris-calido-500'
                                  }`}
                                >
                                  {etiqueta}
                                </button>
                              ))}
                            </div>
                            <span className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                              "Centro" muestra solo la tabla, sin foto. En "Izquierda"/"Derecha" puedes
                              agregar una foto al lado — de tu local, de un corte, lo que quieras mostrar.
                            </span>
                          </div>

                          {(seccion.posicion ?? 'centro') !== 'centro' && (
                            <>
                              <div className="flex items-center gap-3">
                                {seccion.imagen ? (
                                  <img src={seccion.imagen} alt="" className="h-14 w-14 rounded object-cover" />
                                ) : (
                                  <span className="flex h-14 w-14 items-center justify-center rounded border border-gris-calido-200 text-xs text-gris-calido-400">
                                    Sin foto
                                  </span>
                                )}
                                <SelectorArchivo
                                  etiqueta="Seleccionar imagen"
                                  cargando={subiendo}
                                  onChange={(e) => subirImagenDeSeccion(seccion.id, e)}
                                />
                              </div>

                              <div className="flex flex-col gap-1">
                                <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">
                                  Tamaño de la foto
                                </span>
                                <div className="flex gap-2 max-md:flex-wrap">
                                  {[
                                    ['chica', 'Chica'],
                                    ['mediana', 'Mediana'],
                                    ['grande', 'Grande'],
                                  ].map(([valor, etiqueta]) => (
                                    <button
                                      key={valor}
                                      type="button"
                                      onClick={() => actualizarSeccion(seccion.id, { imagen_tamano: valor })}
                                      className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                        (seccion.imagen_tamano ?? 'mediana') === valor
                                          ? 'border-cobre text-cobre-texto'
                                          : 'border-gris-calido-200 text-gris-calido-500'
                                      }`}
                                    >
                                      {etiqueta}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </>
                          )}

                          <div className="flex flex-col gap-1">
                            <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">
                              Botón "Reservar tu hora"
                            </span>
                            <div className="flex gap-2 max-md:flex-wrap">
                              {[
                                [false, 'Ocultar'],
                                [true, 'Mostrar'],
                              ].map(([valor, etiqueta]) => (
                                <button
                                  key={etiqueta}
                                  type="button"
                                  onClick={() => actualizarSeccion(seccion.id, { mostrar_boton_reservar: valor })}
                                  className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                    Boolean(seccion.mostrar_boton_reservar) === valor
                                      ? 'border-cobre text-cobre-texto'
                                      : 'border-gris-calido-200 text-gris-calido-500'
                                  }`}
                                >
                                  {etiqueta}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {seccion.tipo === 'testimonios' && (
                        <div className="flex flex-col gap-4">
                          <input
                            type="text"
                            name="seccion_titulo"
                            value={seccion.titulo}
                            onChange={(e) => actualizarSeccion(seccion.id, { titulo: e.target.value })}
                            placeholder="Título de la sección — ej: Lo que dicen nuestros clientes"
                            className="min-h-11 border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                          />

                          <div className="flex flex-col gap-1">
                            <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Estilo</span>
                            <div className="flex gap-2 max-md:flex-wrap">
                              {[
                                ['carrusel', 'Carrusel'],
                                ['lista', 'Lista'],
                              ].map(([valor, etiqueta]) => (
                                <button
                                  key={valor}
                                  type="button"
                                  onClick={() => actualizarSeccion(seccion.id, { estilo: valor })}
                                  className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                    (seccion.estilo ?? 'carrusel') === valor
                                      ? 'border-cobre text-cobre-texto'
                                      : 'border-gris-calido-200 text-gris-calido-500'
                                  }`}
                                >
                                  {etiqueta}
                                </button>
                              ))}
                            </div>
                            <span className="text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
                              "Carrusel" muestra una reseña a la vez (mejor con pocas). "Lista" muestra
                              todas en tarjetas, una al lado de la otra (mejor con varias cargadas).
                            </span>
                          </div>

                          <div className="flex flex-col gap-1">
                            <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Tamaño del texto</span>
                            <div className="flex gap-2 max-md:flex-wrap">
                              {[
                                ['chica', 'Chica'],
                                ['mediana', 'Mediana'],
                                ['grande', 'Grande'],
                                ['enorme', 'Enorme'],
                              ].map(([valor, etiqueta]) => (
                                <button
                                  key={valor}
                                  type="button"
                                  onClick={() => actualizarSeccion(seccion.id, { tamano: valor })}
                                  className={`versalitas rounded-md border px-3 py-2 text-xs transition-colors max-md:min-h-11 max-md:rounded-lg max-md:px-3.5 max-md:text-[13px] ${
                                    (seccion.tamano ?? 'mediana') === valor
                                      ? 'border-cobre text-cobre-texto'
                                      : 'border-gris-calido-200 text-gris-calido-500'
                                  }`}
                                >
                                  {etiqueta}
                                </button>
                              ))}
                            </div>
                          </div>

                          <label className="flex flex-col gap-1">
                            <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Tipografía</span>
                            <select
                              name="testimonios_fuente"
                              value={seccion.fuente ?? ''}
                              onChange={(e) => {
                                const clave = e.target.value || null
                                if (clave) asegurarFuenteCargada(clave)
                                actualizarSeccion(seccion.id, { fuente: clave })
                              }}
                              className="min-h-11 border-b border-gris-calido-200 bg-transparent py-2 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                            >
                              <option value="">La misma del sitio</option>
                              {FUENTES_DISPONIBLES.map((f) => (
                                <option key={f.clave} value={f.clave}>
                                  {f.etiqueta}
                                </option>
                              ))}
                            </select>
                          </label>

                          <div className="flex flex-wrap items-end gap-6">
                            <label className="flex flex-col gap-2">
                              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Color del texto</span>
                              <div className="flex items-center gap-2">
                                <input
                                  type="color"
                                  name="testimonios_color_texto"
                                  value={seccion.color_texto || '#1c1b19'}
                                  onChange={(e) => actualizarSeccion(seccion.id, { color_texto: e.target.value })}
                                  className="h-11 w-14 cursor-pointer border border-gris-calido-200 bg-transparent"
                                />
                                {seccion.color_texto && (
                                  <button
                                    type="button"
                                    onClick={() => actualizarSeccion(seccion.id, { color_texto: null })}
                                    aria-label="Quitar color del texto"
                                    className="text-xs text-gris-calido-500 hover:text-red-700 max-md:min-h-11 max-md:min-w-11"
                                  >
                                    ✕
                                  </button>
                                )}
                              </div>
                            </label>

                            {(seccion.estilo ?? 'carrusel') === 'lista' && (
                              <label className="flex flex-col gap-2">
                                <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">
                                  Color de las tarjetas
                                </span>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="color"
                                    name="testimonios_color_fondo"
                                    value={seccion.color_fondo || '#ffffff'}
                                    onChange={(e) =>
                                      actualizarSeccion(seccion.id, { color_fondo: e.target.value })
                                    }
                                    className="h-11 w-14 cursor-pointer border border-gris-calido-200 bg-transparent"
                                  />
                                  {seccion.color_fondo && (
                                    <button
                                      type="button"
                                      onClick={() => actualizarSeccion(seccion.id, { color_fondo: null })}
                                      aria-label="Quitar color de las tarjetas"
                                      className="text-xs text-gris-calido-500 hover:text-red-700 max-md:min-h-11 max-md:min-w-11"
                                    >
                                      ✕
                                    </button>
                                  )}
                                </div>
                              </label>
                            )}
                          </div>

                          {(seccion.items ?? []).length === 0 && (
                            <p className="text-sm text-gris-calido-500">Todavía no agregaste ningún testimonio.</p>
                          )}

                          <div className="flex flex-col gap-3">
                            {(seccion.items ?? []).map((testimonio) => (
                              <div
                                key={testimonio.id}
                                className="flex flex-col gap-2 rounded-lg border border-gris-calido-200 bg-white p-3"
                              >
                                <textarea
                                  name="testimonio_texto"
                                  value={testimonio.texto}
                                  onChange={(e) =>
                                    actualizarTestimonio(seccion.id, testimonio.id, { texto: e.target.value })
                                  }
                                  rows={2}
                                  placeholder="Lo que dijo el cliente"
                                  className="border-b border-gris-calido-200 bg-transparent py-1 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                                />
                                <div className="flex flex-wrap items-center gap-3">
                                  <input
                                    type="text"
                                    name="testimonio_nombre"
                                    value={testimonio.nombre}
                                    onChange={(e) =>
                                      actualizarTestimonio(seccion.id, testimonio.id, { nombre: e.target.value })
                                    }
                                    placeholder="Nombre del cliente"
                                    className="min-h-9 flex-1 border-b border-gris-calido-200 bg-transparent py-1 text-sm text-negro-barbero outline-none transition-colors focus:border-cobre"
                                  />
                                  <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((n) => (
                                      <button
                                        key={n}
                                        type="button"
                                        onClick={() =>
                                          actualizarTestimonio(seccion.id, testimonio.id, { estrellas: n })
                                        }
                                        aria-label={`${n} estrella${n === 1 ? '' : 's'}`}
                                        className={`text-base ${
                                          n <= testimonio.estrellas ? 'text-cobre' : 'text-gris-calido-300'
                                        }`}
                                      >
                                        ★
                                      </button>
                                    ))}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmacion({
                                        titulo: 'Quitar testimonio',
                                        mensaje: 'El testimonio sale de tu página cuando guardes los cambios.',
                                        textoConfirmar: 'Quitar testimonio',
                                        accion: () => quitarTestimonio(seccion.id, testimonio.id),
                                      })
                                    }
                                    className="text-xs text-gris-calido-500 hover:text-red-700 max-md:min-h-11 max-md:min-w-11"
                                  >
                                    Quitar
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => agregarTestimonio(seccion.id)}
                            className="versalitas w-fit rounded-md border border-gris-calido-200 px-3 py-2 text-xs text-gris-calido-700 hover:border-cobre hover:text-cobre-texto"
                          >
                            + Agregar testimonio
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}

            <div className="flex flex-wrap gap-3">
              <BotonAgregarSeccion
                etiqueta="Galería de fotos"
                disponible={seccionDisponibleParaPlan('galeria', planId)}
                onClick={() => agregarSeccion('galeria')}
              />
              <BotonAgregarSeccion
                etiqueta="Imagen y texto"
                disponible={seccionDisponibleParaPlan('imagen_texto', planId)}
                onClick={() => agregarSeccion('imagen_texto')}
              />
              {/* Normalmente ya existe una (se agrega sola la primera vez que
                  se carga esta pantalla) — este botón solo hace falta si se
                  la borró a propósito y se quiere volver a mostrar el equipo. */}
              {!form.secciones.some((s) => s.tipo === 'equipo') && (
                <button
                  type="button"
                  onClick={() => agregarSeccion('equipo')}
                  className="versalitas rounded-md border border-gris-calido-200 px-3 py-2 text-xs text-gris-calido-700 hover:border-cobre hover:text-cobre-texto max-md:min-h-11 max-md:text-[13px]"
                >
                  + Nuestro equipo
                </button>
              )}
              {/* Mismo criterio que "equipo": normalmente ya existe una (se
                  agrega sola al cargar esta pantalla), este botón solo hace
                  falta si se la borró a propósito. */}
              {!form.secciones.some((s) => s.tipo === 'horario') && (
                <button
                  type="button"
                  onClick={() => agregarSeccion('horario')}
                  className="versalitas rounded-md border border-gris-calido-200 px-3 py-2 text-xs text-gris-calido-700 hover:border-cobre hover:text-cobre-texto max-md:min-h-11 max-md:text-[13px]"
                >
                  + Horario de atención
                </button>
              )}
              {/* Mismo criterio que "equipo"/"horario": normalmente ya existe
                  una (se agrega sola al cargar esta pantalla, ver
                  normalizarPersonalizacion), este botón solo hace falta si
                  se la borró a propósito. */}
              {!form.secciones.some((s) => s.tipo === 'servicios') && (
                <button
                  type="button"
                  onClick={() => agregarSeccion('servicios')}
                  className="versalitas rounded-md border border-gris-calido-200 px-3 py-2 text-xs text-gris-calido-700 hover:border-cobre hover:text-cobre-texto max-md:min-h-11 max-md:text-[13px]"
                >
                  + Servicios y precios
                </button>
              )}
              <BotonAgregarSeccion
                etiqueta="Testimonios"
                disponible={seccionDisponibleParaPlan('testimonios', planId)}
                onClick={() => agregarSeccion('testimonios')}
              />
            </div>
              </>
            )}
          </section>

          <section id="grupo-reserva" className="flex flex-col gap-6 max-md:scroll-mt-32 max-md:rounded-2xl max-md:border max-md:border-gris-calido-200 max-md:bg-white max-md:p-4">
            <TituloGrupo numero="04">Reglas de reserva</TituloGrupo>
            <label className="flex flex-col gap-2">
              <span className="versalitas text-xs text-gris-calido-500 max-md:text-[13px]">Anticipación máxima para reservar</span>
              <select
                name="dias_maximos_reserva"
                value={form.dias_maximos_reserva}
                onChange={(e) =>
                  setForm((f) => ({ ...f, dias_maximos_reserva: Number(e.target.value) }))
                }
                className="min-h-11 min-w-40 border-b border-gris-calido-200 bg-transparent py-2 text-negro-barbero outline-none transition-colors focus:border-cobre"
              >
                {OPCIONES_DIAS_MAXIMOS_RESERVA.map((dias) => (
                  <option key={dias} value={dias}>
                    {etiquetaDiasMaximosReserva(dias)}
                  </option>
                ))}
              </select>
            </label>
            <p className="-mt-2 text-xs text-gris-calido-500 max-md:text-[13px] max-md:leading-snug">
              Hasta cuántos días hacia adelante puede reservar un cliente en tu página pública.
              Ayuda a mantener la agenda ordenada — igual puedes agendar por teléfono o en
              persona más lejos si hace falta.
            </p>
          </section>

          {/* El botón queda al final del formulario a propósito — se edita,
              se mira la vista previa (que está siempre visible al lado, sin
              scrollear) y solo ahí tiene sentido decidir guardar. */}
          <div className="flex flex-col gap-3">
            <Button
              as="button"
              type="submit"
              disabled={guardar.isPending || subiendo}
              className="w-fit max-md:min-h-12 max-md:w-full max-md:rounded-xl max-md:py-3 max-md:text-base"
            >
              {guardar.isPending ? 'Guardando…' : 'Guardar cambios'}
            </Button>
          </div>

          {/* Celular: con cambios pendientes, una barra fija sobre la
              navegación inferior deja guardar sin bajar hasta el final. */}
          {hayCambiosSinGuardar && (
            <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.25rem)] z-20 px-3 pb-2 md:hidden">
              <div className="flex items-center gap-3 rounded-2xl bg-negro-barbero py-2 pl-4 pr-2 text-hueso shadow-xl">
                <span className="flex-1 text-[15px] leading-tight">
                  <span aria-hidden="true" className="mr-1.5 text-cobre">●</span>
                  Cambios sin guardar
                </span>
                <button
                  type="submit"
                  disabled={guardar.isPending || subiendo}
                  className="min-h-11 shrink-0 rounded-xl bg-cobre-oscuro px-5 text-[15px] font-semibold text-hueso active:brightness-110 disabled:opacity-60"
                >
                  {guardar.isPending ? 'Guardando…' : 'Guardar'}
                </button>
              </div>
            </div>
          )}
          </div>

          {/* Columna derecha: vista previa — "sticky" para que no haya que
              scrollear entre editar y mirar el resultado: mientras el
              formulario de la izquierda se desplaza, esta columna queda fija
              en pantalla (a partir de `lg`; en pantallas más chicas cae
              debajo del formulario, como una sección más). */}
          <div id="grupo-vista-previa" className="lg:sticky lg:top-6 max-md:min-w-0 max-md:scroll-mt-32">
            <div className="mb-4 flex items-center justify-between max-md:mb-3">
              <span className="versalitas text-xs text-gris-calido-700 max-md:text-[13px]">— Vista previa</span>
              {/* En un celular real solo existe el modo Móvil — no tiene
                  sentido ofrecer "PC" (fuerza un ancho mínimo de 768px que
                  desborda la pantalla) ni mostrar un botón para alternar
                  a algo que va a romper el diseño de la página. */}
              {!esMobile && (
                <div className="flex gap-2 max-md:flex-wrap">
                  <button
                    type="button"
                    onClick={() => setModoVista('pc')}
                    className={`versalitas rounded-md border px-3 py-1.5 text-xs transition-colors ${
                      modoVista === 'pc' ? 'border-cobre text-cobre-texto' : 'border-gris-calido-200 text-gris-calido-500'
                    }`}
                  >
                    PC
                  </button>
                  <button
                    type="button"
                    onClick={() => setModoVista('movil')}
                    className={`versalitas rounded-md border px-3 py-1.5 text-xs transition-colors ${
                      modoVista === 'movil' ? 'border-cobre text-cobre-texto' : 'border-gris-calido-200 text-gris-calido-500'
                    }`}
                  >
                    Móvil
                  </button>
                </div>
              )}
            </div>

            {/* En modo PC el iframe se estira con `w-full` para aprovechar
                todo el ancho que la columna tenga disponible (ahora que la
                columna ya no está limitada por un `max-w` central) — con un
                piso de 768px (`min-w`) para que sigan activándose los `md:`
                de Tailwind y sea un layout de escritorio genuino incluso si
                la ventana es angosta; en ese caso extremo, esta caja
                scrollea horizontalmente en vez de mentir con un layout
                mobile dentro de "PC". El "marco de teléfono" de 390px fijo
                en modo Móvil solo tiene sentido cuando hay espacio de sobra
                alrededor (viendo esto desde una pantalla grande) — en un
                celular real ese ancho fijo no entra en el espacio ya angosto
                de la propia pantalla y desborda la página; ahí el iframe
                simplemente ocupa el ancho disponible (`w-full`), sin marco.
                La ALTURA es fija (80% del alto de la ventana) y el <iframe>
                scrollea por dentro si el contenido es más alto — a propósito
                nomás: es lo mismo que pasa en un navegador real (una ventana
                de tamaño fijo, con scroll interno), y es lo único que hace
                que elementos con posición fija de verdad (como la burbuja de
                WhatsApp) queden pegados al borde de ESTA ventana en vez de
                aparecer perdidos al final de todo el contenido. Por eso no
                hay ningún `overflow` puesto en esta caja de afuera — el único
                scroll tiene que ser el del <iframe>, nunca dos superpuestos. */}
            <div className="overflow-hidden rounded-lg border border-gris-calido-200 bg-white max-md:rounded-2xl">
              <div className={modoVista === 'movil' && !esMobile ? 'mx-auto w-[390px] py-4' : ''}>
                <iframe
                  ref={iframeRef}
                  src="/_preview-barberia"
                  title="Vista previa de la página pública"
                  className={`h-[80vh] border-0 bg-hueso max-md:h-[70dvh] ${
                    modoVista === 'movil'
                      ? esMobile
                        ? 'w-full'
                        : 'w-[390px] rounded-lg shadow-lg'
                      : 'w-full min-w-[768px]'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
        </form>
      </div>

      <ToastGuardado estado={estadoToast} />
    </div>
  )
}
