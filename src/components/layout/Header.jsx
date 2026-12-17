import { Pill } from '../../pages/Home/components/Chat'

export function Header() {
  return (
    <header className="mx-auto flex max-w-[1344px] items-center justify-between gap-4 px-[clamp(20px,4vw,48px)] py-5">
      <a
        href="/"
        className="inline-flex min-h-11 items-center font-lp-serif text-2xl italic tracking-tight text-lp-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lp-copper-2"
      >
        booking.barber.cl
      </a>
      <Pill href="#planes" variante="secundario" compacto>
        Ver planes
      </Pill>
    </header>
  )
}
