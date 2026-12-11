import { SectionHead } from "@/components/sections/SectionHead";
import { copy, experiences, temoignage } from "@/lib/content";

export function AboutSection() {
  return (
    <section id="a-propos" className="flow-section" aria-labelledby="a-propos-title">
      <SectionHead index={1} kicker="À propos" id="a-propos-title" title="Un développeur, un studio, des produits qui servent." />
      <div className="about-grid">
        <div className="prose">
          {copy.aproposLong.map((paragraph) => (
            <p key={paragraph} data-reveal>
              {paragraph}
            </p>
          ))}
          <blockquote data-reveal>
            <p>« {copy.mission} »</p>
          </blockquote>
          <figure className="quote-card" data-reveal>
            <blockquote>
              <p>« {temoignage.citation} »</p>
            </blockquote>
            <figcaption>
              <b>{temoignage.auteur}</b> {temoignage.role}
            </figcaption>
          </figure>
        </div>
        <ol className="cv-timeline about-timeline" aria-label="Parcours">
          {experiences.map((item) => (
            <li key={`${item.titre}-${item.periode}`} data-reveal>
              <p className="meta">{item.periode}</p>
              <h3>{item.titre}</h3>
              <p className="cv-where">{item.lieu}</p>
              <p className="about-desc">{item.description}</p>
              <ul className="skills">
                {item.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
