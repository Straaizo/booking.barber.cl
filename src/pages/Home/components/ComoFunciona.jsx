import { motion } from "framer-motion";
import { EASE_ENTRADA } from "../../../components/animations/easing";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import { PASOS_RESERVA } from "../hooks/useSecuenciaReserva";
import { AlEntrar, Burbuja } from "./Chat";

const ANTES = [
  { lado: "izq", texto: "Hola! tienes hora hoy?" },
  { lado: "der", texto: "A las 17 con Diego" },
  { lado: "izq", texto: "y a las 18? cuánto sale con barba?" },
  { lado: "der", texto: "Déjame ver…" },
  { lado: "nota", texto: "(visto 2 h después)" },
];

const contenedor = {
  oculto: {},
  visible: { transition: { staggerChildren: 0.3, delayChildren: 0.2 } },
};
const item = {
  oculto: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: EASE_ENTRADA },
  },
};

function Secuencia({ className, children }) {
  const prefiereReducido = usePrefersReducedMotion();
  return (
    <motion.div
      className={className}
      variants={contenedor}
      initial={prefiereReducido ? false : "oculto"}
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
    >
      {children}
    </motion.div>
  );
}

function ChatAntes() {
  return (
    <div className="rounded-[28px] bg-lp-cream p-4 sm:p-5">
      <p className="text-center text-[11px] font-medium uppercase tracking-[0.12em] text-lp-muted">
        Antes
      </p>
      <Secuencia className="mt-4 flex flex-col gap-2.5">
        {ANTES.map((m) => (
          <motion.div key={m.texto} variants={item}>
            {m.lado === "nota" ? (
              <Burbuja
                lado="izq"
                className="border border-lp-line text-[13px] text-lp-muted"
              >
                {m.texto}
              </Burbuja>
            ) : (
              <Burbuja
                lado={m.lado}
                className={`text-[13px] leading-snug text-lp-ink ${m.lado === "izq" ? "bg-lp-sand" : "bg-lp-line"}`}
              >
                {m.texto}
              </Burbuja>
            )}
          </motion.div>
        ))}
      </Secuencia>
    </div>
  );
}

function ChatAhora() {
  return (
    <div className="rounded-[28px] bg-lp-ink p-4 sm:p-5">
      <p className="text-center text-[11px] font-medium uppercase tracking-[0.12em] text-lp-copper-3">
        Ahora
      </p>
      <Secuencia className="mt-4 flex flex-col gap-2.5">
        <motion.div variants={item}>
          <Burbuja lado="izq" className="bg-lp-ink-2 text-[13px] text-lp-cream">
            Hola! tienes hora hoy?
          </Burbuja>
        </motion.div>
        <motion.div variants={item}>
          <Burbuja
            lado="der"
            className="bg-lp-copper text-[13px] leading-snug text-lp-cream"
          >
            Reserva aquí: booking.barber.cl/tubarberia
          </Burbuja>
        </motion.div>
        <motion.div
          variants={item}
          className="mt-1 rounded-2xl bg-lp-cream p-3.5 text-lp-ink"
        >
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-lp-copper">
            Reserva confirmada
          </p>
          <p className="mt-1 font-lp-serif text-xl">Hoy · 16:30</p>
          <p className="mt-0.5 text-[12px] text-lp-muted">
            Corte + barba con Diego · $15.000
          </p>
        </motion.div>
      </Secuencia>
    </div>
  );
}

export function ComoFunciona() {
  return (
    <section id="como-funciona" className="lp-seccion scroll-mt-4 bg-lp-sand">
      <div className="lp-contenido">
        <AlEntrar className="max-w-[640px]">
          <p className="lp-eyebrow text-lp-copper">Cómo funciona</p>
          <h2 className="lp-h2 mt-3">
            Del chat eterno{" "}
            <em className="lp-enfasis text-lp-copper">a un link.</em>
          </h2>
        </AlEntrar>

        <div className="mt-12 grid items-start gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div className="grid gap-4 sm:grid-cols-2">
            <ChatAntes />
            <ChatAhora />
          </div>

          <div>
            <AlEntrar>
              <ol className="flex flex-col">
                {PASOS_RESERVA.map((paso, indice) => (
                  <li
                    key={paso.titulo}
                    className="flex gap-4 border-b border-lp-line py-4 first:pt-0"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lp-copper text-[13px] font-bold text-lp-cream">
                      {indice + 1}
                    </span>
                    <span>
                      <span className="block font-bold text-lp-ink">
                        {paso.titulo}
                      </span>
                      <span className="mt-0.5 block text-[15px] text-lp-ink-2">
                        {paso.detalle}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </AlEntrar>
          </div>
        </div>
      </div>
    </section>
  );
}
