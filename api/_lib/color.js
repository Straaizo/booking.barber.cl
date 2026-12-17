// Colores de la barbería para la imagen de previsualización. Misma idea que
// src/utils/color.js, pero sin depender del bundle del navegador.
const HEX = /^#[0-9a-f]{6}$/i

export function hexValido(valor) {
  return typeof valor === 'string' && HEX.test(valor) ? valor.toLowerCase() : null
}

function aRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function aHex([r, g, b]) {
  return `#${[r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`
}

function mezclar(hex, destino, k) {
  const a = aRgb(hex)
  const b = aRgb(destino)
  return aHex(a.map((v, i) => v + (b[i] - v) * k))
}

function luminancia(hex) {
  const canal = (v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const [r, g, b] = aRgb(hex).map(canal)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contraste(a, b) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

export function esClaro(hex) {
  return luminancia(hex) > 0.4
}

// Aclara u oscurece el color de marca hasta que se lea sobre el fondo
// (3:1 basta: en la imagen todo el texto de color es grande).
export function legibleSobre(color, fondo, minimo = 3) {
  const destino = esClaro(fondo) ? '#000000' : '#ffffff'
  let actual = color
  for (let paso = 1; paso <= 10 && contraste(actual, fondo) < minimo; paso++) {
    actual = mezclar(color, destino, paso / 10)
  }
  return actual
}
