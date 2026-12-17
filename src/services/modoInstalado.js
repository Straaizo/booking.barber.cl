import { ES_APP_INSTALADA } from './pushService'

// La app instalada abre en /login (start_url del manifest), fuera del panel:
// antes el ajuste de pantalla completa (viewport-fit=cover, sin rebote, etc.)
// recién se aplicaba al entrar al panel, así que en iPhone la app arrancaba
// con la forma de una pestaña de Safari y cambiaba de forma a mitad de uso.
// Ahora, si la app corre instalada, queda en modo app desde el primer instante
// y para todas las pantallas.
export function prepararAppInstalada() {
  if (!ES_APP_INSTALADA) return
  const raiz = document.documentElement
  raiz.classList.add('app-instalada')

  const viewport = document.querySelector('meta[name="viewport"]')
  const contenido = viewport?.getAttribute('content') ?? ''
  if (viewport && !contenido.includes('viewport-fit')) {
    viewport.setAttribute('content', `${contenido}, viewport-fit=cover`)
  }

  if (!document.querySelector('link[rel="manifest"]')) {
    const link = document.createElement('link')
    link.rel = 'manifest'
    link.href = '/site.webmanifest'
    document.head.appendChild(link)
  }
}
