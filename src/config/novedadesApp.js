import { ROL_BARBERO } from '../utils/roles'

// Presentación de "lo nuevo" que aparece una sola vez al entrar al panel
// después de una actualización grande. Para la próxima: agregar la entrada
// nueva ARRIBA de la lista, con un `id` que nunca se haya usado. Solo se
// muestra la primera; las de abajo quedan como historial y no vuelven a salir.
// Los cambios chicos o arreglos no llevan entrada (no muestran nada).
//
// Cada diapositiva:
// - pasos: capturas reales del panel (public/novedades/<version>/), cada una
//   con la nota que explica el paso y el rectángulo `foco` (en píxeles de la
//   captura) al que se hace zoom. Sin pasos se dibuja la portada.
// - roles: si está, solo la ven esos roles (el superadmin ve todas).
// - requiere: 'wallet' → solo si Google Wallet está activo.
// - soloEstudio: si la barbería no tiene plan Estudio se avisa que viene en él.
//
// Las capturas son de 390 x 400 (celular) y salen de un script de Playwright
// con la barbería demo ficticia, nunca con datos de clientes reales.
const CARPETA = '/novedades/v2-0/'

function paso(archivo, nota, x, y, w, h) {
  return { imagen: CARPETA + archivo, ancho: 390, alto: 400, nota, foco: { x, y, w, h } }
}

export const NOVEDADES_APP = [
  {
    id: '2026-12-fidelizacion',
    version: '2.0',
    nombre: 'Fidelización',
    diapositivas: [
      {
        etiqueta: 'Nueva versión 2.0',
        titulo: 'Llegó Fidelización',
        texto:
          'Premia a los clientes que vuelven, registra a quien llega sin hora y estrena una página renovada. Te mostramos lo nuevo en un minuto.',
      },
      {
        etiqueta: 'Lo más grande',
        titulo: 'Tarjeta de sellos',
        texto:
          'Desde Sellos le das la tarjeta a tu cliente y se la envías por WhatsApp. Cada vez que confirmas su asistencia suma un sello y, al completarla, gana su premio.',
        soloEstudio: true,
        pasos: [
          paso('sellos-1-dar.jpg', 'En Sellos, toca Dar tarjeta', 15, 159, 360, 81),
          paso('sellos-2-whatsapp.jpg', 'Envíasela por WhatsApp', 14, 262, 362, 60),
          paso('sellos-3-confirmar.jpg', 'Cada asistencia confirmada suma un sello', 27, 170, 336, 60),
          paso('sellos-4-premio.jpg', 'Al completarla, gana su premio', 35, 147, 320, 105),
        ],
      },
      {
        etiqueta: 'Para tus clientes',
        titulo: 'Su tarjeta, siempre a mano',
        texto:
          'Tu cliente abre su tarjeta con un link, ve cuántos sellos lleva y en Android la puede guardar en Google Wallet.',
        soloEstudio: true,
        requiere: 'wallet',
        pasos: [
          paso('wallet-1-sellos.jpg', 'Abre su tarjeta y ve sus sellos', 35, 136, 320, 128),
          paso('wallet-2-boton.jpg', 'En Android, la guarda en Google Wallet', 18, 171, 354, 57),
        ],
      },
      {
        etiqueta: 'En tu Inicio',
        titulo: 'Cliente sin reserva',
        texto:
          'Si llega alguien sin hora, regístralo desde Inicio. Nombre y teléfono son opcionales; con teléfono, la visita queda en su historial y suma sello si ya tiene tarjeta.',
        roles: [ROL_BARBERO],
        pasos: [
          paso('presencial-1-boton.jpg', 'Toca Llegó alguien sin reserva', 27, 170, 336, 60),
          paso('presencial-2-datos.jpg', 'Nombre y teléfono, solo si quieres', 27, 102, 336, 196),
        ],
      },
      {
        etiqueta: 'Reservas más ordenadas',
        titulo: 'Un cliente, un número',
        texto:
          'Ahora las reservas piden nombre y apellido. Si alguien vuelve a reservar con el mismo número, queda con el nombre de siempre aunque lo escriba distinto.',
        pasos: [
          paso('telefono-1-reserva.jpg', 'Fabián reserva con otro apellido', 39, 74, 312, 254),
          paso('telefono-2-panel.jpg', 'Mismo número: queda como Fabián Contreras', 27, 169, 336, 62),
        ],
      },
      {
        etiqueta: 'Página y links',
        titulo: 'Tu marca en cada link',
        texto:
          'Renovamos bookingbarber.cl. Y cuando compartes tu link de reservas o una tarjeta por WhatsApp, la vista previa muestra el nombre y los colores de tu barbería.',
        pasos: [
          paso('links-1-pagina.jpg', 'La nueva bookingbarber.cl', 14, 110, 362, 165),
          paso('links-2-reservas.jpg', 'Tu link de reservas, con tu marca', 70, 78, 312, 240),
          paso('links-3-tarjeta.jpg', 'Y la tarjeta que le envías', 70, 73, 312, 256),
        ],
      },
      {
        etiqueta: 'Y además',
        titulo: 'Más rápida y estable',
        texto:
          'La app se actualiza sola al abrirla y te avisa si sale una versión nueva mientras la usas. Este resumen no vuelve a aparecer hasta la próxima actualización.',
        pasos: [paso('cierre-1-aviso.jpg', 'Si sale una versión nueva, te avisa', 6, 250, 378, 80)],
      },
    ],
  },
]
