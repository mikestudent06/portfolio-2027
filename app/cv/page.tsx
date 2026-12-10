import { JsonLd } from "@/components/JsonLd";
import { CvViewer } from "@/components/cv/CvViewer";
import { Reveal } from "@/components/motion/Reveal";
import { PageShell } from "@/components/site/PageShell";
import { liens, person } from "@/lib/content";
import { cv } from "@/lib/cv";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { skillGroups } from "@/lib/skills";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = pageMetadata({
  title: "CV",
  description: `CV de ${person.nomComplet}, ${cv.titre}. À lire en 3D ou à télécharger en PDF.`,
  path: "/cv",
});

export default function CvPage() {
  return (
    <PageShell current="/cv">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "CV", path: "/cv" },
        ])}
      />
      <Reveal>
        <div className="cv-intro">
          <div>
            <p className="chapter">Curriculum vitæ</p>
            <h1 className="split-title">
              Le CV,
              <br />
              <span className="grad">en trois dimensions.</span>
            </h1>
          </div>
          <p className="lede">
            Inclinez-le, retournez-le, passez en mode lecture. Ou téléchargez le PDF classique en un clic.
          </p>
        </div>

        <CvViewer pdf={cv.pdf} />

        <article className="cv-doc" aria-labelledby="cv-name">
          <header className="cv-doc-head" data-reveal>
            <div>
              <h2 id="cv-name">{person.nomComplet}</h2>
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

          <section className="cv-block" data-reveal>
            <h3>Profil</h3>
            <p>{cv.profil}</p>
          </section>

          <div className="cv-columns">
            <div>
              <section className="cv-block" aria-labelledby="cv-exp">
                <h3 id="cv-exp" data-reveal>
                  Expérience
                </h3>
                <ol className="cv-timeline">
                  {cv.experiences.map((item) => (
                    <li key={`${item.poste}-${item.lieu}`} data-reveal>
                      <p className="meta">{item.periode}</p>
                      <h4>{item.poste}</h4>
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

              <section className="cv-block" aria-labelledby="cv-form">
                <h3 id="cv-form" data-reveal>
                  Formation & certifications
                </h3>
                <ol className="cv-timeline">
                  {cv.formation.map((item) => (
                    <li key={item.titre} data-reveal>
                      <p className="meta">{item.periode}</p>
                      <h4>{item.titre}</h4>
                      <p className="cv-where">{item.ecole}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <aside>
              <section className="cv-block" aria-labelledby="cv-skills">
                <h3 id="cv-skills" data-reveal>
                  Compétences
                </h3>
                {skillGroups.map((group) => (
                  <div
                    key={group.id}
                    className="cv-skill"
                    style={{ "--c": group.couleur } as React.CSSProperties}
                    data-reveal
                  >
                    <h4>{group.titre}</h4>
                    <p>{group.items.join(" · ")}</p>
                  </div>
                ))}
              </section>

              <section className="cv-block" aria-labelledby="cv-lang">
                <h3 id="cv-lang" data-reveal>
                  Langues
                </h3>
                <ul className="cv-langs">
                  {cv.langues.map((item) => (
                    <li key={item.langue} data-reveal>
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

        <div className="actions" data-reveal>
          <a className="btn" href={cv.pdf} download>
            Télécharger le PDF
          </a>
          <Link className="btn ghost" href="/competences">
            Explorer les compétences
          </Link>
          <Link className="btn ghost" href="/contact">
            Me contacter
          </Link>
        </div>
      </Reveal>
    </PageShell>
  );
}
