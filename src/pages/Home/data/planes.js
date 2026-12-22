// Sin "Notificación por correo y WhatsApp" a propósito: todavía no existe.
export const PLANES = [
  {
    nombre: 'Equipo',
    precio: 6000,
    subtitulo: 'Para barberías de hasta 3 barberos.',
    funciones: ['Hasta 3 barberos', 'Página propia', 'Reservas y ofertas ilimitadas', 'Galería de hasta 6 fotos'],
    oscuro: false,
  },
  {
    nombre: 'Estudio',
    precio: 10000,
    subtitulo: 'Para equipos de hasta 10 barberos.',
    funciones: [
      'Todo lo de Equipo',
      'Galería ilimitada',
      'Imagen y texto, testimonios',
      'Tarjeta de sellos para clientes',
      'Soporte prioritario',
    ],
    oscuro: true,
  },
]

export const PRECIO_DESDE = Math.min(...PLANES.map((plan) => plan.precio))
