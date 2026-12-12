import { ArrowDown, Check, MessageCircle, ShieldCheck } from "lucide-react";
import { serviceOrder } from "../data/services.js";
import ButtonLink from "./ButtonLink.jsx";
import Wave from "./Wave.jsx";

const highlights = [
  "Atención por WhatsApp",
  "Diagnóstico antes de reparar",
  "Combos a medida",
];

function Hero({ whatsapp }) {
  return (
    <section
      id="inicio"
      aria-labelledby="hero-titulo"
      className="on-dark relative isolate overflow-hidden bg-primary text-white"
    >
      <div className="site-container grid items-center gap-12 pt-10 pb-32 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-20 lg:pb-40">
        <div className="hero-copy flex flex-col items-start">
          <p
            className="hero-enter inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium ring-1 ring-white/20 ring-inset"
            style={{ "--enter-delay": "80ms" }}
          >
            <ShieldCheck className="size-4 text-accent" aria-hidden="true" />
            Servicio técnico garantizado
          </p>

          <h1
            id="hero-titulo"
            className="hero-enter mt-6 font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-balance font-stretch-semi-expanded sm:text-5xl xl:text-6xl"
            style={{ "--enter-delay": "130ms" }}
          >
            Tu equipo arreglado y con garantía.
          </h1>

          <p
            className="hero-enter mt-6 max-w-xl text-lg text-pretty text-white/85 sm:text-xl"
            style={{ "--enter-delay": "240ms" }}
          >
            Servicio técnico en Quito para PCs, laptops e impresoras:
            diagnóstico, reparación, mantenimiento, instalación y configuración.
            También vendemos equipos y armamos el combo que necesites.
          </p>

          <div
            className="hero-enter mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4"
            style={{ "--enter-delay": "340ms" }}
          >
            <ButtonLink href={whatsapp} target="_blank">
              <MessageCircle className="size-5" aria-hidden="true" />
              Escribir por WhatsApp
            </ButtonLink>
            <ButtonLink href="#combos" variant="secondary">
              Ver combos
              <ArrowDown
                className="size-4 transition-transform duration-300 motion-safe:group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </ButtonLink>
          </div>

          <ul
            className="hero-enter mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-white/85"
            style={{ "--enter-delay": "430ms" }}
          >
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="size-4 text-accent" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <aside
          className="hero-enter hero-intake"
          style={{ "--enter-delay": "260ms" }}
          aria-labelledby="hero-intake-title"
        >
          <p className="intake-kicker">Orden de revisión</p>
          <h2 id="hero-intake-title" className="intake-title">
            ¿Qué le pasa a tu equipo?
          </h2>

          <ol className="intake-list">
            {serviceOrder.map(({ title, description }, index) => (
              <li key={title}>
                <span className="intake-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </span>
                <Check className="intake-check" aria-hidden="true" />
              </li>
            ))}
          </ol>

          <p className="intake-footer">
            Quito · cita previa · Precio a consultar
          </p>
          <ButtonLink href="#servicios" variant="ink" size="sm">
            Armar orden de servicio
          </ButtonLink>
        </aside>
      </div>
      <Wave />
    </section>
  );
}

export default Hero;
