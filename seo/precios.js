// Página /precios: estática, con la misma plantilla de las guías. Los planes
// salen de src/pages/Home/data/planes.js (lo mismo que muestra la landing).
// "Precio final" y no "IVA incluido": hoy no se emite boleta ni factura.
import { PLANES, PRECIO_DESDE } from '../src/pages/Home/data/planes.js'
import { formatoClp } from '../api/_lib/seo.js'

const desde = formatoClp(PRECIO_DESDE)

export const PRECIOS = {
  ruta: '/precios',
  etiqueta: 'Precios',
  titulo: `Precios de Booking Barber: reservas online para barberías desde ${desde} al mes`,
  tituloSeo: `Precios Booking Barber: desde ${desde} al mes`,
  descripcion: `Planes de Booking Barber, reservas online para barberías en Chile: ${PLANES.map((p) => `${p.nombre} ${formatoClp(p.precio)}`).join(' y ')} al mes. Precio final, pago mensual y sin contrato.`,
  actualizada: '2026-12-21',
  entrada: `Booking Barber cobra un monto fijo mensual en pesos chilenos, desde ${desde} al mes. Sin comisión por reserva y sin contrato: pagas mes a mes mientras lo uses.`,
  secciones: [
    ...PLANES.map((p) => ({
      titulo: `Plan ${p.nombre}: ${formatoClp(p.precio)} al mes`,
      parrafos: [p.subtitulo],
      lista: p.funciones,
    })),
    {
      titulo: 'Incluido en los dos planes',
      lista: [
        'Página propia en bookingbarber.cl/tu-barberia, con tu logo, tus colores y tu tipografía.',
        'Reservas ilimitadas: el cliente elige servicio, barbero y hora sin instalar nada ni crear cuenta.',
        'Panel para el dueño y un panel propio para cada barbero.',
        'Horarios, días libres y excepciones por barbero; las horas tomadas se bloquean solas.',
        'Servicios, precios y ofertas que cambias tú mismo y se publican al momento.',
        'Avisos en el celular con cada reserva nueva.',
        'Registro de clientes que llegan sin reserva.',
      ],
    },
    {
      titulo: 'Cómo se paga',
      lista: [
        'El precio que ves es el precio final, sin costos adicionales.',
        'Pagas por transferencia al activar tu barbería y después cada mes en esa misma fecha.',
        'Sin contrato ni permanencia mínima: cada pago cubre un mes de uso.',
        'Si no renuevas, tu página se pausa al terminar el mes pagado. Nada se borra: al volver a pagar, todo sigue donde lo dejaste.',
      ],
    },
    {
      titulo: 'Lo que todavía no incluye',
      parrafos: [
        'Para que compares con claridad: hoy Booking Barber no envía recordatorios automáticos al cliente (los envías tú con un toque desde cada reserva), no cobra abonos en línea, no emite boletas y no tiene plan gratuito ni período de prueba.',
      ],
    },
  ],
  preguntas: [
    {
      pregunta: '¿Cuánto cuesta Booking Barber?',
      respuesta: `${PLANES.map((p) => `El plan ${p.nombre} cuesta ${formatoClp(p.precio)} al mes (${p.subtitulo.toLowerCase().replace(/\.$/, '')})`).join('. ')}. Es el precio final, sin costos adicionales.`,
    },
    {
      pregunta: '¿Cobran comisión por reserva?',
      respuesta: 'No. Pagas solo el monto mensual de tu plan, recibas 10 o 1.000 reservas.',
    },
    {
      pregunta: '¿Hay contrato o permanencia?',
      respuesta: 'No. Pagas mes a mes por transferencia y cada pago cubre un mes. Si no renuevas, la página se pausa y tus datos se guardan.',
    },
    {
      pregunta: '¿Puedo cambiar de plan?',
      respuesta: 'Sí. Si tu equipo crece a más de 3 barberos o quieres la tarjeta de sellos, pasas al plan Estudio.',
    },
    {
      pregunta: '¿Hay prueba gratis?',
      respuesta: 'Por ahora no. Escríbenos por WhatsApp y resolvemos tus dudas antes de contratar.',
    },
  ],
}
