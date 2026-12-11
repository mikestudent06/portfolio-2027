import { SectionHead } from "@/components/sections/SectionHead";
import { SkillsExplorer } from "@/components/skills/SkillsExplorer";
import { projets } from "@/lib/content";
import { aiProjects, skillGroups } from "@/lib/skills";

const totalSkills = skillGroups.reduce((sum, group) => sum + group.items.length, 0);

export function SkillsSection() {
  return (
    <section id="competences" className="flow-section" aria-labelledby="competences-title">
      <SectionHead
        index={2}
        kicker="Compétences"
        id="competences-title"
        title={
          <>
            Full-stack, <span className="grad">propulsé par l’IA.</span>
          </>
        }
        lede="Trois ans à livrer des applications web et mobiles pour des clients en France et au Congo. Aujourd’hui, j’y intègre l’IA générative : LLM, RAG, agents et voix temps réel, avec les permissions, les tests et le suivi qui vont autour."
      />

      <SkillsExplorer groups={skillGroups} />

      <dl className="stats" data-reveal>
        <div>
          <dt>ans d’expérience</dt>
          <dd>
            <span data-count="3">3</span>+
          </dd>
        </div>
        <div>
          <dt>domaines</dt>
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

      <div className="ai-section">
        <h3 className="sub-title" data-reveal>
          Projets IA récents · <span>le modèle propose, le code décide.</span>
        </h3>
        <div className="ai-grid">
          {aiProjects.map((project, index) => (
            <article key={project.titre} className="ai-card" data-reveal>
              <span className="ai-card-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h4>{project.titre}</h4>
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
      </div>
    </section>
  );
}
