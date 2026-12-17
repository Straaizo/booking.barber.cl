import { Header } from '../../components/layout/Header'
import { Footer } from '../../components/layout/Footer'
import { Hero } from './components/Hero'
import { Franja } from './components/Franja'
import { ComoFunciona } from './components/ComoFunciona'
import { Benefits } from './components/Benefits'
import { Pricing } from './components/Pricing'
import { Novedades } from './components/Novedades'
import { FAQ } from './components/FAQ'
import './landing.css'

// Landing en formato conversación. Orden por relevancia: el producto
// funcionando (hero), datos clave, el problema y los pasos, funciones,
// precio, prueba real (novedades) y dudas antes de cerrar.
export function Home() {
  return (
    <div className="lp min-h-screen">
      <Header />
      <main>
        <Hero />
        <Franja />
        <ComoFunciona />
        <Benefits />
        <Pricing />
        <Novedades />
        <FAQ />
      </main>
      <Footer />
    </div>
  )
}
