import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/motion/Reveal";
import { PageShell } from "@/components/site/PageShell";
import { SkillsExplorer } from "@/components/skills/SkillsExplorer";
import { person, projets } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { aiProjects, skillGroups } from "@/lib/skills";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = pageMetadata({
  title: "Compétences",
  description: `${person.nomComplet}, développeur full-stack et IA : React, Next.js, NestJS, Python, LLM, RAG, agents LangGraph, voix temps réel LiveKit, React Native et DevOps.`,
  path: "/competences",
});

const totalSkills = skillGroups.reduce((sum, group) => sum + group.items.length, 0);

export default function CompetencesPage() {
  return (
    <PageShell current="/competences">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Compétences", path: "/competences" },
        ])}
      />
      <Reveal>
        <p className="chapter">Compétences</p>
        <h1 className="split-title">
          Full-stack,
          <br />
          <span className="grad">propulsé par l’IA.</span>
        </h1>
        <p className="lede">
          Trois ans à livrer des applications web et mobiles pour des clients en France et au Congo.
          Aujourd’hui, j’y intègre l’IA générative : LLM, RAG, agents et voix temps réel, avec
          les permissions, les tests et le suivi qui vont autour.
        </p>

        <SkillsExplorer groups={skillGroups} />

        <dl className="stats" data-reveal>
          <div>
            <dt>ans d’expérience</dt>
            <dd>
              <span data-count="3">3</span>+
            </dd>
          </div>
          <div>
            <dt>domaines maîtrisés</dt>
            <dd>
              <span data-count={skillGroups.length}>{skillGroups.length}</span>
            </dd>
          </div>
          <div>
            <dt>technologies</dt>
            <dd>
              <span data-count={totalSkills}>{totalSkills}</span>
            </dd>
          </div>
          <div>
            <dt>projets réalisés</dt>
            <dd>
              <span data-count={projets.length}>{projets.length}</span>
            </dd>
          </div>
        </dl>

        <section aria-labelledby="ia-title" className="ai-section">
          <p className="chapter" data-reveal>
            Projets IA récents
          </p>
          <h2 id="ia-title" data-reveal>
            Le modèle propose, le code décide.
          </h2>
          <p className="lede" data-reveal>
            Mes projets IA de 2026 mettent l’accent sur ce qui entoure le modèle : clés côté serveur,
            permissions vérifiées avant chaque action, validation humaine des actions sensibles,
            évaluations et coûts suivis.
          </p>
          <div className="ai-grid">
            {aiProjects.map((project, index) => (
              <article key={project.titre} className="ai-card" data-reveal>
                <span className="ai-card-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{project.titre}</h3>
                <ul className="proof-list">
                  {project.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <ul className="skills">
                  {project.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p data-reveal>
            <a
              className="text-link"
              href="https://github.com/mikestudent06/ai-engineering-building-ai-web-applications"
              target="_blank"
              rel="noopener noreferrer"
            >
              Voir le code sur GitHub →
            </a>
          </p>
        </section>

        <div className="actions" data-reveal>
          <Link className="btn" href="/cv">
            Lire le CV en 3D
          </Link>
          <Link className="btn ghost" href="/projets">
            Voir les projets
          </Link>
          <Link className="btn ghost" href="/contact">
            Me contacter
          </Link>
        </div>
      </Reveal>
    </PageShell>
  );
}
