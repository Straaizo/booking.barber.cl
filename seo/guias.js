// Guías para dueños de barberías: páginas estáticas en /guias/<slug>,
// generadas en el build (ver seo/paginaGuia.js y vite.config.js). No se
// enlazan desde la landing a propósito: llegan por Google, por el sitemap y
// por llms.txt. Solo afirman lo que el producto hace hoy (sin recordatorios
// automáticos, sin pagos en línea, sin dominio propio).
//
// `actualizada` es la fecha real de la última edición del texto: cámbiala
// solo cuando cambies el contenido. Los precios salen de planes.js.
import { PLANES, PRECIO_DESDE } from '../src/pages/Home/data/planes.js'
import { formatoClp } from '../api/_lib/seo.js'

const precioPlan = (nombre) => formatoClp(PLANES.find((p) => p.nombre === nombre).precio)
const EQUIPO = precioPlan('Equipo')
const ESTUDIO = precioPlan('Estudio')

export const GUIAS = [
  {
    slug: 'aplicacion-de-reservas-para-barberias',
    titulo: 'Aplicación de reservas para barberías en Chile: qué debe tener y cuánto cuesta',
    tituloSeo: 'App de reservas para barberías en Chile: guía y precios',
    descripcion:
      'Qué debe tener una aplicación de reservas para barbería, cuánto cuesta en Chile y cómo elegir la tuya sin pagar de más. Guía práctica para dueños.',
    actualizada: '2026-12-21',
    entrada:
      'Si hoy agendas por WhatsApp, Instagram o un cuaderno, una aplicación de reservas te ordena la semana: el cliente elige su hora solo y tú la ves en tu celular. Pero no todas sirven igual para una barbería. Acá tienes lo que de verdad importa, cuánto se paga en Chile y cómo elegir sin equivocarte.',
    secciones: [
      {
        titulo: 'Qué es una aplicación de reservas para barbería',
        parrafos: [
          'Es una agenda en línea con un link propio. Tus clientes abren el link, eligen servicio, barbero y hora, dejan su nombre y teléfono, y la reserva queda anotada sin que tú respondas un solo mensaje.',
          'La palabra "aplicación" confunde: las mejores no obligan al cliente a descargar nada. Si para reservar un corte hay que bajar una app y crear una cuenta, muchos clientes abandonan a mitad de camino y te terminan escribiendo igual.',
        ],
      },
      {
        titulo: 'Lo que no puede faltar',
        lista: [
          'Un link propio para poner en tu Instagram, tu perfil de Google Maps y tus respuestas de WhatsApp.',
          'Reserva sin descargar nada ni crear cuenta: nombre, teléfono y listo.',
          'Agenda separada por barbero, con sus horarios, días libres y excepciones.',
          'Bloqueo automático de las horas tomadas, para que nunca queden dos clientes a la misma hora.',
          'Servicios con precio y duración que tú mismo cambias, incluidas ofertas.',
          'Aviso en tu celular cuando entra una reserva nueva.',
          'Un panel para el dueño, que ve todo, y uno para cada barbero, que ve lo suyo.',
        ],
      },
      {
        titulo: 'Lo que suma, según tu barbería',
        lista: [
          'Tarjeta de sellos o programa de fidelización para que los clientes vuelvan.',
          'Galería de fotos de tus cortes en tu página.',
          'Registro de los clientes que llegan sin reserva, para que esa hora quede ocupada y se cuente en tus números.',
          'Historial de reservas para saber quién viene seguido y quién dejó de venir.',
        ],
      },
      {
        titulo: 'Cuánto cuesta en Chile',
        parrafos: [
          'Los precios cambian mucho según cómo cobra cada sistema. Algunos cobran por cada profesional, otros cobran una comisión por reserva, otros cobran en dólares y el valor sube con el tipo de cambio. Lo que importa es el total que pagas al mes con tu número de barberos.',
          'Haz la cuenta así: cuántos barberos tienes hoy, cuántos podrías tener en un año, y cuánto pagarías en pesos en ambos casos. Revisa también si las funciones que necesitas vienen en el plan básico o solo en el más caro.',
          `Como referencia, Booking Barber cobra un monto fijo en pesos: ${EQUIPO} al mes el plan Equipo, para barberías de hasta 3 barberos, y ${ESTUDIO} al mes el plan Estudio, para equipos de hasta 10 barberos y con tarjeta de sellos. Sin comisión por reserva.`,
        ],
      },
      {
        titulo: 'Cómo elegir en 4 pasos',
        pasos: [
          'Reserva como si fueras cliente, desde tu celular. Si te toma más de un minuto o te pide crear cuenta, tus clientes también se van a cansar.',
          'Revisa que cada barbero pueda tener su propio horario y días libres sin que tengas que hacerlo tú por él.',
          'Pregunta qué pasa con tus datos si dejas de pagar: lo ideal es que nada se borre y puedas volver cuando quieras.',
          'Compara el total mensual en pesos, no el precio "desde".',
        ],
      },
    ],
    preguntas: [
      {
        pregunta: '¿Necesito una app en la tienda de aplicaciones?',
        respuesta:
          'No. Un sistema que funciona desde el navegador es más simple para tus clientes: abren tu link y reservan. Tú también puedes usar el panel desde el celular sin instalar nada.',
      },
      {
        pregunta: '¿Sirve si trabajo solo?',
        respuesta:
          'Sí. Con un solo barbero igual te ahorras responder mensajes y evitas horas dobles. En Booking Barber el plan Equipo cubre de 1 a 3 barberos.',
      },
      {
        pregunta: '¿Mis clientes tienen que registrarse?',
        respuesta: 'En Booking Barber no. Solo dejan su nombre y su teléfono al reservar.',
      },
    ],
  },
  {
    slug: 'dejar-de-agendar-por-whatsapp',
    titulo: 'Cómo dejar de agendar por WhatsApp en tu barbería sin perder clientes',
    tituloSeo: 'Cómo dejar de agendar por WhatsApp en tu barbería',
    descripcion:
      'Agendar por chat te quita tiempo y clientes. Así puedes pasar a reservas online en tu barbería, paso a paso, sin que tus clientes se pierdan en el cambio.',
    actualizada: '2026-12-21',
    entrada:
      'Agendar por WhatsApp parece gratis, pero se paga en tiempo, en mensajes a las once de la noche y en clientes que se van a otra barbería porque no les contestaste a tiempo. Esta guía te muestra cómo hacer el cambio a reservas online sin que tus clientes se pierdan.',
    secciones: [
      {
        titulo: 'Lo que te cuesta agendar por chat',
        lista: [
          'Dejas de cortar para contestar, o contestas tarde y el cliente ya reservó en otro lado.',
          'Cada reserva son varios mensajes: "¿tienes hora el sábado?", "¿a qué hora?", "¿con quién?".',
          'Las horas se anotan en la memoria, en un cuaderno o en notas sueltas, y aparecen horas dobles.',
          'Los mensajes llegan a cualquier hora, también tu día libre.',
          'Si tienes varios barberos, nadie sabe bien la agenda del otro.',
        ],
      },
      {
        titulo: 'El cambio en 4 pasos',
        pasos: [
          'Arma tu página de reservas con tus servicios, precios, barberos y horarios. Revisa que todo esté correcto antes de compartirla.',
          'Pon el link en la bio de tu Instagram y como enlace de reservas en tu perfil de Google Maps. Ahí es donde más te buscan.',
          'Deja una respuesta rápida en WhatsApp Business con tu link, por ejemplo: "¡Hola! Reserva tu hora aquí y eliges barbero y horario: bookingbarber.cl/tu-barberia".',
          'Las primeras semanas, cuando alguien te escriba para agendar, respóndele con el link. Reservar le toma menos de un minuto y después ya no te pregunta.',
        ],
      },
      {
        titulo: 'Qué pasa con los clientes que prefieren escribir',
        parrafos: [
          'No los pierdes: WhatsApp sigue siendo tu canal para conversar. Lo que cambia es que la agenda ya no vive en el chat. Si un cliente de toda la vida igual te escribe, mándale el link o, si está en el local, que reserve desde tu celular en un momento.',
          'En Booking Barber cada reserva del panel tiene un botón para escribirle al cliente por WhatsApp, así que conversar sigue siendo igual de fácil cuando hace falta.',
        ],
      },
      {
        titulo: 'Señales de que el cambio funcionó',
        lista: [
          'Recibes reservas mientras duermes o mientras estás cortando.',
          'Dejas de preguntar "¿con quién te atiendes?" porque ya viene en la reserva.',
          'No vuelves a tener dos clientes a la misma hora.',
          'Tu WhatsApp vuelve a ser para conversar, no para hacer de secretaria.',
        ],
      },
    ],
    preguntas: [
      {
        pregunta: '¿Y si un cliente no sabe usar el link?',
        respuesta:
          'Es el mismo paso a paso que comprar algo por internet, pero más corto: elegir servicio, barbero y hora, y dejar nombre y teléfono. Si alguien se complica, puedes reservarle tú desde el mismo link en un momento.',
      },
      {
        pregunta: '¿Puedo seguir usando WhatsApp?',
        respuesta:
          'Sí, para conversar. La diferencia es que la agenda queda ordenada en tu panel y no repartida en chats.',
      },
      {
        pregunta: '¿Me entero cuando alguien reserva?',
        respuesta:
          'Sí. En Booking Barber activas las notificaciones en tu celular y te llega un aviso con cada reserva nueva, a ti y al barbero que eligió el cliente.',
      },
    ],
  },
  {
    slug: 'reducir-inasistencias-en-tu-barberia',
    titulo: 'Clientes que no llegan: cómo reducir las inasistencias en tu barbería',
    tituloSeo: 'Cómo reducir las inasistencias en tu barbería',
    descripcion:
      'Cada cliente que no llega es una hora perdida. 6 prácticas simples para que tus clientes cumplan su reserva y para premiar a los que vuelven.',
    actualizada: '2026-12-21',
    entrada:
      'Un cliente que reserva y no llega te deja una silla vacía que ya no puedes llenar. Si pasa dos veces por semana con un corte de $10.000, son cerca de $80.000 al mes que se pierden. No se puede llegar a cero, pero sí bajarlo bastante con hábitos simples.',
    secciones: [
      {
        titulo: 'Por qué los clientes no llegan',
        lista: [
          'Se les olvidó, sobre todo si reservaron con muchos días de anticipación.',
          'La hora se la diste tú por chat y nunca la sintieron como un compromiso propio.',
          'No sabían cómo avisar que no podían ir, o les dio vergüenza.',
          'No hay ninguna razón especial para cuidar esa hora.',
        ],
      },
      {
        titulo: '6 prácticas que funcionan',
        pasos: [
          'Que el cliente elija su hora. Cuando la elige él, desde tu página de reservas, se compromete más que cuando se la asignas por mensaje.',
          'Limita cuántos días hacia adelante se puede reservar. Las reservas para dentro de tres semanas son las que más se olvidan. En Booking Barber eliges ese límite desde tu panel.',
          'Recuerda la hora el día antes. Un mensaje corto basta: "Hola Matías, te esperamos mañana a las 18:00". En Booking Barber cada reserva tiene un botón para escribirle al cliente por WhatsApp con un toque.',
          'Deja claro cómo avisar si no puede. Al reservar, tu cliente ve que cualquier cambio lo coordina directo con la barbería. Si avisa a tiempo, puedes mover o liberar esa hora.',
          'Confirma la asistencia en el panel. Así queda el historial de cada cliente y sabes quién viene seguido.',
          'Premia a los que sí vuelven. Una tarjeta de sellos le da al cliente una razón concreta para no faltar: cada visita lo acerca a su premio.',
        ],
      },
      {
        titulo: 'Qué hacer con el cliente que falta seguido',
        parrafos: [
          'Háblale directo y sin drama: explícale que esa hora la podría haber usado otra persona. Si vuelve a pasar, puedes pedirle que reserve solo para el mismo día o con un abono por transferencia. Lo importante es que la regla sea clara antes de que reserve, no después.',
        ],
      },
    ],
    preguntas: [
      {
        pregunta: '¿Cuándo conviene mandar el recordatorio?',
        respuesta:
          'El día anterior por la tarde o la mañana del mismo día. Más temprano se olvida, más tarde ya no alcanza a reorganizarse si no puede ir.',
      },
      {
        pregunta: '¿Booking Barber envía recordatorios automáticos?',
        respuesta:
          'Todavía no. Hoy el recordatorio lo envías tú desde el panel, con el botón de WhatsApp de cada reserva, que ya trae el número del cliente.',
      },
      {
        pregunta: '¿Conviene cobrar un abono?',
        respuesta:
          'Para la mayoría de las barberías no hace falta y puede espantar clientes nuevos. Úsalo solo para los clientes que faltan seguido o para horas muy pedidas, y avísalo antes de que reserven.',
      },
    ],
  },
  {
    slug: 'tarjeta-de-sellos-para-barberia',
    titulo: 'Tarjeta de sellos digital para barberías: cómo fidelizar a tus clientes',
    tituloSeo: 'Tarjeta de sellos digital para barberías',
    descripcion:
      'Cómo armar una tarjeta de sellos para tu barbería que tus clientes no pierdan: cuántos sellos pedir, qué premio dar y cómo llevarla en el celular.',
    actualizada: '2026-12-21',
    entrada:
      'Conseguir un cliente nuevo cuesta mucho más que hacer volver a uno que ya atendiste. La tarjeta de sellos es la forma más simple de premiar a los que vuelven, y en su versión digital ya no se pierde en la billetera ni se moja en el bolsillo.',
    secciones: [
      {
        titulo: 'Por qué funciona',
        parrafos: [
          'Le da al cliente una meta concreta: "me faltan dos cortes para el gratis". Cuando está cerca del premio, es mucho menos probable que pruebe otra barbería.',
          'Además, cada sello es una excusa para conversar y para que el cliente sienta que lo conoces.',
        ],
      },
      {
        titulo: 'Papel o digital',
        lista: [
          'La de papel se pierde, se olvida en la casa o se arruga, y el cliente vuelve a empezar de cero.',
          'La de papel se puede copiar o sellar de más.',
          'La digital vive en el celular del cliente, que siempre anda con él, y el sello lo pones tú desde tu panel.',
          'Con la digital sabes quién está cerca de su premio y quién dejó de venir.',
        ],
      },
      {
        titulo: 'Cómo armar un buen programa',
        pasos: [
          'Elige la meta: entre 6 y 10 visitas funciona bien. Menos se regala; más se hace eterno.',
          'Elige un premio claro y que se entienda en una frase: un corte gratis, un perfilado de barba o un descuento fijo.',
          'Entrégala en persona, después de atender bien al cliente. Explícala en diez segundos: "cada vez que vengas suma un sello; al completar, tu corte es gratis".',
          'Cumple siempre el premio, sin letra chica. Un premio que cuesta cobrar mata el programa.',
        ],
      },
      {
        titulo: 'Cómo funciona en Booking Barber',
        parrafos: [
          'Eliges cuántos sellos se necesitan y cuál es el premio. Cuando atiendes a un cliente, le das su tarjeta desde el panel y se la envías por WhatsApp con un toque. Desde ese momento, cada visita que confirmas suma un sello.',
          `El cliente abre su tarjeta desde el link, ve sus sellos y su premio, y puede reservar su próxima hora desde ahí mismo. La tarjeta está ligada a su número de teléfono, así que no importa cómo escriba su nombre cada vez. Viene incluida en el plan Estudio, a ${ESTUDIO} al mes.`,
        ],
      },
    ],
    preguntas: [
      {
        pregunta: '¿El cliente necesita descargar una app para su tarjeta?',
        respuesta: 'No. La abre desde el link que le envías por WhatsApp, como cualquier página.',
      },
      {
        pregunta: '¿A quién le doy la tarjeta?',
        respuesta:
          'A los clientes que atiendes y quieres que vuelvan. Entregarla en persona tiene más valor que mandarla a todos por igual.',
      },
      {
        pregunta: '¿Qué pasa cuando completa los sellos?',
        respuesta:
          'Ve en su tarjeta que ganó el premio y lo muestra en su próxima visita. En tu panel aparece "Premio listo" y lo canjeas con un toque.',
      },
    ],
  },
  {
    slug: 'pagina-web-para-barberia',
    titulo: 'Página web para tu barbería: qué debe tener y cómo tenerla sin pagar un diseñador',
    tituloSeo: 'Página web para barbería: qué poner y cómo tenerla',
    descripcion:
      'Qué debe tener la página web de tu barbería para que te encuentren y te reserven, y cómo tener una con reservas incluidas sin pagar un diseñador.',
    actualizada: '2026-12-21',
    entrada:
      'Instagram sirve para mostrar tus cortes, pero no para que te reserven. Una página propia junta en un solo link lo que tu cliente necesita saber: qué haces, cuánto cuesta, dónde estás y a qué hora puede ir. Y si trae reservas incluidas, mejor.',
    secciones: [
      {
        titulo: '¿No basta con Instagram?',
        parrafos: [
          'En Instagram los precios quedan perdidos en historias destacadas, los horarios cambian y no hay forma de reservar sin escribir. Además, Instagram no aparece bien en Google cuando alguien busca "barbería en" su comuna.',
          'Lo ideal es usar los dos: Instagram para mostrar tu trabajo y tu página para que reserven. El link de tu página va en la bio.',
        ],
      },
      {
        titulo: 'Qué debe tener',
        lista: [
          'Nombre de la barbería, logo y una frase que te represente.',
          'Dirección clara, para que te encuentren.',
          'Servicios con precio y duración. Es lo que más mira un cliente nuevo.',
          'Tus barberos, idealmente con foto.',
          'Horarios de atención.',
          'Fotos de tus trabajos.',
          'Un botón para reservar en el momento, sin tener que escribir.',
        ],
      },
      {
        titulo: 'Tus opciones',
        lista: [
          'Pagarle a un diseñador: queda a tu gusto, pero cuesta más y cada cambio de precio depende de otra persona.',
          'Armarla tú con una plantilla: es barato, pero toma tiempo y normalmente no trae reservas.',
          'Usar la página que viene con tu sistema de reservas: la configuras en minutos y los precios y horarios se actualizan solos cuando los cambias en tu panel.',
        ],
      },
      {
        titulo: 'La página que viene con Booking Barber',
        parrafos: [
          'Cada barbería tiene su dirección propia, bookingbarber.cl/tu-barberia, con tus colores, tu tipografía, tu logo, tus servicios con precios, tus barberos y tus horarios, y las reservas incluidas. Desde tu panel cambias precios u ofertas y se publican al momento.',
          'Además, tu página está preparada para buscadores: Google y los asistentes de inteligencia artificial pueden leer tu nombre, dirección, servicios y horario, y cuando compartes el link por WhatsApp se ve con el nombre y los colores de tu barbería.',
        ],
      },
    ],
    preguntas: [
      {
        pregunta: '¿Puedo cambiar los precios yo mismo?',
        respuesta: 'Sí. Los cambias en tu panel y la página se actualiza al instante.',
      },
      {
        pregunta: '¿Mi página aparece en Google?',
        respuesta:
          'Sí, cada página de barbería está publicada para buscadores. Para aparecer mejor, pon el mismo link en tu perfil de Google Maps y en tu Instagram.',
      },
      {
        pregunta: '¿Cuánto cuesta?',
        respuesta:
          `En Booking Barber la página viene incluida en el plan, desde ${formatoClp(PRECIO_DESDE)} al mes, con reservas ilimitadas.`,
      },
    ],
  },
  {
    slug: 'organizar-horarios-de-barberos',
    titulo: 'Cómo organizar los horarios de varios barberos sin que se topen las horas',
    tituloSeo: 'Cómo organizar los horarios de los barberos',
    descripcion:
      'Turnos, días libres, feriados y vacaciones: cómo ordenar la agenda de varios barberos para que no se topen las horas y cada uno maneje lo suyo.',
    actualizada: '2026-12-21',
    entrada:
      'Con un barbero, la agenda cabe en la cabeza. Con dos o tres, empiezan los problemas: horas dobles, días libres que nadie anotó y clientes que llegan cuando su barbero no está. Estas son las reglas para ordenar la agenda de un equipo.',
    secciones: [
      {
        titulo: 'Los problemas típicos',
        lista: [
          'Un cuaderno o un chat compartido donde todos anotan y nadie revisa.',
          'Dos clientes a la misma hora con el mismo barbero.',
          'Un barbero que pidió el sábado libre y le agendaron igual.',
          'Clientes que no saben qué días atiende su barbero de confianza.',
        ],
      },
      {
        titulo: 'Las reglas que ordenan la agenda',
        pasos: [
          'Una agenda por barbero. Cada uno con sus propias horas, no una agenda común para todos.',
          'Horario por día de la semana. No todos trabajan igual el lunes que el sábado.',
          'Días libres y excepciones anotados en la misma agenda: feriados, vacaciones o un trámite.',
          'Cada servicio con su duración, para que un corte con barba no se coma la hora siguiente.',
          'Que se bloquee sola la hora tomada. Nadie debería tener que revisar a mano si está libre.',
          'El dueño ve todo; cada barbero ve lo suyo.',
        ],
      },
      {
        titulo: 'Cómo se hace en Booking Barber',
        parrafos: [
          'Cada barbero tiene su panel con su agenda, sus horarios por día y sus excepciones. Si alguien no trabaja un feriado o se va de vacaciones, ese día deja de aparecer disponible para reservar con él. Las horas tomadas se bloquean solas, así que nunca quedan dos clientes a la misma hora.',
          'El dueño ve las reservas de todos en un solo lugar, y si hace falta mover una reserva, la reprograma desde el panel.',
        ],
      },
    ],
    preguntas: [
      {
        pregunta: '¿Un barbero puede tener distinto horario cada día?',
        respuesta: 'Sí. El horario se define por día de la semana, y también puede tener días sin atención.',
      },
      {
        pregunta: '¿Qué hago si un barbero se enferma?',
        respuesta:
          'Agregas una excepción para ese día y deja de aparecer disponible. Las reservas que ya tenía las puedes reprogramar desde el panel y avisarle a cada cliente por WhatsApp.',
      },
      {
        pregunta: '¿Cuántos barberos puedo tener?',
        respuesta: `En Booking Barber, hasta 3 con el plan Equipo (${EQUIPO} al mes) y hasta 10 con el plan Estudio (${ESTUDIO} al mes).`,
      },
    ],
  },
]
