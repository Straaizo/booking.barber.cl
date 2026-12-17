// Filtro de nombre al reservar — la lista de palabras la definió Enzo
// (garabatos/insultos chilenos + genéricos en español). Acá vive el CÓMO se
// compara: normaliza el texto (sin tildes, minúsculas, corrige "leet speak"
// tipo "c0ncha" o "put@") y compara PALABRA POR PALABRA.
//
// Una palabra del nombre se bloquea si es la palabra de la lista o una de
// sus variantes (plural, femenino, diminutivo, aumentativo: "tula" ->
// "tulita"/"tulon"/"tulones"). Antes se bloqueaba cualquier palabra que
// EMPEZARA con la raíz, y eso rechazaba nombres reales: "Contreras" (por
// "coño" -> "con"), "Constanza", "Patricio", "Gatica", "Hoyos", "Penélope"…
//
// Además, las palabras largas de la lista (6+ letras) se buscan pegadas en
// todo el nombre sin espacios, para atrapar a quien separa letras a
// propósito ("c u l i a o").
const LISTA_BLOQUEADA = [
  'culiao',
  'aweonao',
  'puto',
  'homosexual',
  'conchetumare',
  'ctm',
  'csm',
  'tula',
  'pene',
  'vagina',
  'zorra',
  'puta',
  'putita',
  'putito',
  'culia',
  'culiado',
  'culiada',
  'chucha',
  'cagada',
  'caga',
  'cagar',
  'poto',
  'peo',
  'gay',
  'weon',
  'weona',
  'reconchetumadre',
  'conchetumadre',
  'pico',
  'pico en el ojo',
  'chupa pico',
  'tulon',
  'tulona',
  'maricon',
  'perkin',
  'perquin',
  'bastardo',
  'bastarda',
  'barsa',
  'cuma',
  'flaite',
  'longi',
  'gil',
  'gila',
  'puta la wea',
  'mierda',
  'webeo',
  'webea',
  'webeame',
  'torpe',
  'hijo de puta',
  'hija de puta',
  'pichula',
  'hoyo',
  'orto',
  'maricona',
  'patudo',
  'pajaron',
  'pajarona',
  'sapo',
  'hocicon',
  'sapa',
  'hocicona',
  // Sumadas después, investigando jerga/garabatos chilenos (a pedido de
  // Enzo, "inclusive los que dices que no ya que igual es considerado una
  // burla") — ver bitácora para las fuentes.
  'guacho',
  'huacho',
  'pendejo',
  'maraco',
  'charcha',
  'chochera',
  'pija',
  'cipote',
  'manguaco',
  'pajarito',
  'chota',
  'coño',
  'chirla',
  'cresta',
  'ql',
  'qlo',
  'wn',
  'wea',
  'pato',
  'gato',
  'choro',
  'fome',
  'cuatico',
  'jote',
  'guey',
  'pituco',
  'cuico',
  'roto',
]

// Largo mínimo de una palabra de la lista para buscarla también pegada en
// cualquier parte del nombre — más corta chocaría con apellidos reales
// ("longi" está dentro de "Longinotti").
const LARGO_MINIMO_PEGADO = 6

// Terminaciones que convierten una palabra de la lista en su variante
// (plural, femenino, diminutivo, aumentativo).
const SUFIJOS = ['', 's', 'es', 'a', 'as', 'o', 'os', 'ita', 'itas', 'ito', 'itos', 'cita', 'cito', 'on', 'ona', 'ones', 'onas', 'ote', 'ota', 'azo', 'aza', 'udo', 'uda']

// Nombres y apellidos reales que coinciden con una palabra de la lista o su
// variante: "Gil", "Hoyos" (apellidos) y "Peña" ("pena" = "pene" en femenino).
const NOMBRES_PERMITIDOS = new Set(['gil', 'pena', 'hoyos'])

const SUSTITUCIONES_LEET = {
  0: 'o',
  1: 'i',
  3: 'e',
  4: 'a',
  5: 's',
  7: 't',
  '@': 'a',
  $: 's',
  '|': 'i',
}

// Minúsculas, sin tildes, con los reemplazos de "leet speak" ya hechos, y
// las letras repetidas seguidas colapsadas a una sola ("weeeon" -> "weon",
// "puutoo" -> "puto") — nada en la lista bloqueada tiene letras dobles
// intencionales, así que esto no rompe ninguna coincidencia real.
function normalizarBase(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split('')
    .map((c) => SUSTITUCIONES_LEET[c] ?? c)
    .join('')
    .replace(/(.)\1+/g, '$1')
}

function palabrasDe(texto) {
  return normalizarBase(texto)
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

function sinEspaciosDe(texto) {
  return normalizarBase(texto).replace(/[^a-z]/g, '')
}

function variantesDe(palabraNormalizada) {
  const raiz = palabraNormalizada.replace(/[aeo]$/, '')
  const raices = raiz.length >= 3 ? [palabraNormalizada, raiz] : [palabraNormalizada]
  return new Set(raices.flatMap((r) => SUFIJOS.map((sufijo) => r + sufijo)))
}

const VARIANTES = LISTA_BLOQUEADA.map((entrada) => {
  const normalizada = normalizarBase(entrada)
  return {
    pegada: normalizada.replace(/\s+/g, ''),
    compuesta: normalizada.includes(' '),
    variantes: variantesDe(normalizada),
  }
})

export function nombreTieneLenguajeInapropiado(nombre) {
  if (!nombre) return false
  const palabras = palabrasDe(nombre).filter((palabra) => !NOMBRES_PERMITIDOS.has(palabra))
  const pegado = sinEspaciosDe(nombre)

  return VARIANTES.some(({ pegada, compuesta, variantes }) => {
    if (compuesta || pegada.length >= LARGO_MINIMO_PEGADO) {
      if (pegado.includes(pegada)) return true
    }
    if (compuesta) return false
    return palabras.some((palabra) => variantes.has(palabra))
  })
}
