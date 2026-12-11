import { CvViewer } from "@/components/cv/CvViewer";
import { SectionHead } from "@/components/sections/SectionHead";
import { liens, person } from "@/lib/content";
import { cv } from "@/lib/cv";
import { skillGroups } from "@/lib/skills";

export function CvSection() {
  return (
    <section id="cv" className="flow-section" aria-labelledby="cv-title">
      <SectionHead
        index={5}
        kicker="CV"
        id="cv-title"
        title={
          <>
            Le CV, <span className="grad">en trois dimensions.</span>
          </>
        }
        lede="Inclinez-le, retournez-le, passez en mode lecture. Ou téléchargez le PDF classique en un clic."
      />

      <CvViewer pdf={cv.pdf} />

      <details className="cv-details" data-reveal>
        <summary>Lire la version texte du CV</summary>
        <article className="cv-doc" aria-label={`CV de ${person.nomComplet}`}>
          <header className="cv-doc-head">
            <div>
              <h3 className="cv-doc-name">{person.nomComplet}</h3>
              <p className="cv-doc-role">{cv.titre}</p>
            </div>
            <ul className="cv-contact">
              <li>
                <a href={`mailto:${person.email}`}>{person.email}</a>
              </li>
              <li>
                <a href={person.telephoneHref}>{person.telephone}</a>
              </li>
              <li>{person.location} · télétravail UTC+1</li>
              {liens
                .filter((link) => link.label === "GitHub" || link.label === "LinkedIn")
                .map((link) => (
                  <li key={link.label}>
                    <a href={link.url} target="_blank" rel="noopener noreferrer">
                      {link.label}
                    </a>
                  </li>
                ))}
            </ul>
          </header>

          <section className="cv-block">
            <h4>Profil</h4>
            <p>{cv.profil}</p>
          </section>

          <div className="cv-columns">
            <div>
              <section className="cv-block">
                <h4>Expérience</h4>
                <ol className="cv-timeline">
                  {cv.experiences.map((item) => (
                    <li key={`${item.poste}-${item.lieu}`}>
                      <p className="meta">{item.periode}</p>
                      <h5>{item.poste}</h5>
                      <p className="cv-where">{item.lieu}</p>
                      <ul>
                        {item.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              </section>
              <section className="cv-block">
                <h4>Formation & certifications</h4>
                <ol className="cv-timeline">
                  {cv.formation.map((item) => (
                    <li key={item.titre}>
                      <p className="meta">{item.periode}</p>
                      <h5>{item.titre}</h5>
                      <p className="cv-where">{item.ecole}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
            <aside>
              <section className="cv-block">
                <h4>Compétences</h4>
                {skillGroups.map((group) => (
                  <div key={group.id} className="cv-skill" style={{ "--c": group.couleur } as React.CSSProperties}>
                    <h5>{group.titre}</h5>
                    <p>{group.items.join(" · ")}</p>
                  </div>
                ))}
              </section>
              <section className="cv-block">
                <h4>Langues</h4>
                <ul className="cv-langs">
                  {cv.langues.map((item) => (
                    <li key={item.langue}>
                      <span>
                        <b>{item.langue}</b> {item.niveau}
                      </span>
                      <span className="dots" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <i key={n} className={n <= item.score ? "on" : undefined} />
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          </div>
        </article>
      </details>
    </section>
  );
}
