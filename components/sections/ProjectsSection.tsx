import Link from "next/link";
import { SectionHead } from "@/components/sections/SectionHead";
import { projets, type Project } from "@/lib/content";

function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      className="card project-card"
      href={`/projets/${project.slug}`}
      style={{ "--c": project.couleur } as React.CSSProperties}
      data-reveal
    >
      <div className="card-media">
        {project.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- local public screenshots
          <img src={project.image} alt="" loading="lazy" decoding="async" />
        ) : (
          <span className="card-media-initial" aria-hidden="true">
            {project.titre.charAt(0)}
          </span>
        )}
      </div>
      <div className="card-body">
        <p className="meta">
          {project.categorie} · {project.annee}
        </p>
        <h3>{project.titre}</h3>
        <p>{project.description}</p>
        <span className="card-more" aria-hidden="true">
          Voir la fiche →
        </span>
      </div>
    </Link>
  );
}

export function ProjectsSection() {
  const featured = projets.filter((p) => p.featured);
  const others = projets.filter((p) => !p.featured);
  return (
    <section id="projets" className="flow-section" aria-labelledby="projets-title">
      <SectionHead
        index={3}
        kicker="Projets"
        id="projets-title"
        title="Des projets qui font avancer le métier."
        lede="Sites vitrines, plateformes et applications mobiles, pour des clients au Congo-Brazzaville et en France. Chaque fiche décrit le problème, ce qui a été livré et la stack."
      />
      <div className="grid cards">
        {featured.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
      {others.length ? (
        <details className="more-projects">
          <summary>
            Voir les {others.length} autres projets <span aria-hidden="true">↓</span>
          </summary>
          <div className="grid cards">
            {others.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </details>
      ) : null}
    </section>
  );
}
