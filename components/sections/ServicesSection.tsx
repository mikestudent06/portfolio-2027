import { SectionHead } from "@/components/sections/SectionHead";
import { processus, services, valeurs } from "@/lib/content";

const icons: Record<string, React.ReactNode> = {
  site: <path d="M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5zm2 3v11h14V8H5zm2 2h6v2H7v-2zm0 4h10v2H7v-2z" />,
  app: <path d="M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 3.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0z" />,
  mobile: <path d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 3v13h8V5H8zm3 14.2h2v1.3h-2v-1.3z" />,
  shop: <path d="M4 4h2.2l.6 2H21l-2 8H8.4l-.5 2H19v2H5.4l1.3-4.4L4.8 6H4V4zm4.5 4 1.4 4h7.5l1-4H8.5zM8 20.5a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0zm8 0a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0z" />,
  ia: <path d="M12 2l1.8 4.6L18.5 8l-4.7 1.8L12 14.5l-1.8-4.7L5.5 8l4.7-1.4L12 2zm6 11 1 2.6 2.5 1-2.5 1-1 2.4-1-2.4-2.5-1 2.5-1 1-2.6zM6 14l.8 2 2 .8-2 .8L6 20l-.8-2.4-2-.8 2-.8L6 14z" />,
};

export function ServicesSection() {
  return (
    <section id="services" className="flow-section" aria-labelledby="services-title">
      <SectionHead
        index={4}
        kicker="Services"
        id="services-title"
        title="Du brief au produit en ligne."
        lede="Je conçois et développe des produits numériques complets, pas seulement une maquette ni seulement un backend. Un seul interlocuteur, du premier échange à la mise en ligne."
      />

      <div className="service-grid">
        {services.map((service, index) => (
          <article key={service.slug} className="service-card" data-reveal>
            <div className="service-top">
              <span className="service-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <g fill="currentColor">{icons[service.icone]}</g>
                </svg>
              </span>
              <span className="service-num" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3>{service.titre}</h3>
            <p>{service.description}</p>
            <ul className="proof-list">
              {service.inclus.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <h3 className="sub-title" data-reveal>
        Comment on avance
      </h3>
      <ol className="process">
        {processus.map((step, index) => (
          <li key={step.titre} data-reveal>
            <span className="process-dot" aria-hidden="true">
              {index + 1}
            </span>
            <h4>{step.titre}</h4>
            <p>{step.texte}</p>
          </li>
        ))}
      </ol>

      <h3 className="sub-title" data-reveal>
        Ce que vous pouvez attendre
      </h3>
      <div className="values">
        {valeurs.map((item) => (
          <div key={item.titre} className="value" data-reveal>
            <h4>{item.titre}</h4>
            <p>{item.description}</p>
          </div>
        ))}
      </div>

      <div className="actions" data-reveal>
        <a className="btn" href="#contact">
          Lancer un projet
        </a>
        <a className="btn ghost" href="#projets">
          Voir des exemples
        </a>
      </div>
    </section>
  );
}
