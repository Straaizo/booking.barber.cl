// Fuente única de las preguntas del inicio: las usan los componentes
// (Benefits, FAQ) y también el build, que las publica como texto y como
// datos estructurados para buscadores e IA (ver seo/inicio.js).

// Las funciones actuales, contadas como preguntas reales de barberos.
export const PREGUNTAS_FUNCIONES = [
  {
    pregunta: '¿Mis clientes tienen que bajar una app?',
    respuesta: 'No. Reservan desde el navegador, en menos de un minuto, sin crear cuenta.',
  },
  {
    pregunta: '¿Y dónde veo las reservas?',
    respuesta: 'Todas en tu panel, en un solo lugar. Se acabó perseguir mensajes sueltos.',
  },
  {
    pregunta: 'Somos tres barberos. ¿No se van a topar?',
    respuesta: 'Cada uno tiene su agenda y su panel. Tú ves todo; ellos, solo lo suyo. Nunca dos personas a la misma hora.',
  },
  {
    pregunta: '¿Puedo subir una oferta yo mismo?',
    respuesta: 'Sí, desde tu panel, y queda publicada al tiro. Lo mismo con los precios.',
  },
]

// Dudas que no cubre la conversación de funciones.
export const PREGUNTAS_FRECUENTES = [
  {
    pregunta: '¿Y yo tengo que instalar algo?',
    respuesta: 'No. Todo funciona desde el navegador, tanto para ti como para tus clientes.',
  },
  {
    pregunta: '¿Puedo hacer ofertas o descuentos?',
    respuesta:
      'Sí, y sin límite. A cualquier servicio le pones un precio de oferta, con fecha de término si quieres, y en tu página aparece el precio normal tachado al lado.',
  },
  {
    pregunta: '¿Puedo manejar los horarios de cada barbero?',
    respuesta:
      'Sí. Cada barbero configura sus horarios y sus días libres. Si alguien no trabaja un feriado o se toma vacaciones, ese día no aparece disponible para reservar con él.',
  },
  {
    pregunta: '¿Qué pasa si dejo de pagar?',
    respuesta:
      'Tu página se desactiva y tus clientes ven que no está disponible por ahora. Nada se borra: si vuelves, todo sigue donde lo dejaste.',
  },
]
