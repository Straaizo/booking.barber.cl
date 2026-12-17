import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'

// Simulación de la operación real: la página pública de una barbería
// (servicio → día y barbero → datos → confirmación, igual que
// AsistenteReserva.jsx) y el aviso que le llega al panel del barbero.
export const PASOS_RESERVA = [
  { titulo: 'Elige servicio', detalle: 'Entra por tu link y ve servicios, duración, precios y ofertas.' },
  { titulo: 'Día y barbero', detalle: 'Solo aparecen las horas realmente libres de cada barbero.' },
  { titulo: 'Deja sus datos', detalle: 'Nombre, apellido y celular. Sin crear cuenta.' },
  { titulo: 'Reserva confirmada', detalle: 'Ve el resumen de su hora al instante.' },
  { titulo: 'Llega a tu panel', detalle: 'Te llega el aviso y la reserva aparece en tu agenda.' },
]

const TICK_MS = 100
const T_RESPUESTA = 2100
const MITAD_GIRO = 620
export const RESTO_GIRO = 680
const COMPLETO = 99999
const DURACIONES = [3600, 3600, 4300, 3600, 5200]
export const duracionPaso = (paso) => DURACIONES[paso]

// Línea de tiempo del teléfono: avanza solo mientras `contenedorRef` está
// a la vista y no está en pausa; con movimiento reducido no avanza solo.
export function useSecuenciaReserva() {
  const prefiereReducido = usePrefersReducedMotion()
  const [estado, setEstado] = useState({ paso: 0, t: -RESTO_GIRO, giros: 0, destino: null, ciclo: 0 })
  const [pausado, setPausado] = useState(false)
  const [enVista, setEnVista] = useState(false)
  const contenedorRef = useRef(null)
  const cambioRef = useRef(null)

  useEffect(() => {
    const nodo = contenedorRef.current
    if (!nodo) return
    const observador = new IntersectionObserver(([entrada]) => setEnVista(entrada.isIntersecting), { threshold: 0.3 })
    observador.observe(nodo)
    return () => observador.disconnect()
  }, [])

  const corriendo = enVista && !pausado && !prefiereReducido

  useEffect(() => {
    if (!corriendo) return
    const id = setInterval(() => {
      setEstado((s) => {
        const duracion = duracionPaso(s.paso)
        // Tras un salto en pausa el paso queda "completo": se retoma desde la respuesta.
        const base = s.t >= COMPLETO ? T_RESPUESTA : s.t
        const t = base + TICK_MS
        const giros = base < duracion && t >= duracion ? s.giros + 1 : s.giros
        if (t >= duracion + MITAD_GIRO) {
          const siguiente = s.destino ?? (s.paso + 1) % PASOS_RESERVA.length
          return { paso: siguiente, t: -RESTO_GIRO, giros, destino: null, ciclo: s.ciclo + 1 }
        }
        return { ...s, t, giros }
      })
    }, TICK_MS)
    return () => clearInterval(id)
  }, [corriendo])

  useEffect(() => () => clearTimeout(cambioRef.current), [])

  function irAPaso(indice) {
    clearTimeout(cambioRef.current)
    if (prefiereReducido) {
      setEstado((s) => ({ ...s, paso: indice, t: COMPLETO, destino: null, ciclo: s.ciclo + 1 }))
      return
    }
    if (corriendo) {
      // Salta al inicio del giro; el contenido cambia a mitad de vuelta.
      setEstado((s) => ({ ...s, t: duracionPaso(s.paso), giros: s.giros + 1, destino: indice }))
      return
    }
    setEstado((s) => ({ ...s, giros: s.giros + 1, destino: indice }))
    cambioRef.current = setTimeout(() => {
      setEstado((s) => ({ ...s, paso: indice, t: COMPLETO, destino: null, ciclo: s.ciclo + 1 }))
    }, MITAD_GIRO)
  }

  return {
    contenedorRef,
    estado,
    corriendo,
    pausado,
    alternarPausa: () => setPausado((v) => !v),
    irAPaso,
    prefiereReducido,
    // Con movimiento reducido cada paso se muestra completo, sin secuencia.
    tVisible: prefiereReducido ? COMPLETO : estado.t,
    pasoActivo: estado.destino ?? estado.paso,
  }
}
