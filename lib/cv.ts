/** Text version of the CV, rendered on /cv under the 3D reader (SEO, screen readers, ATS). */

export const cv = {
  titre: "Développeur Full-Stack — Intelligence Artificielle",
  pdf: "/cv/michel-mouhani-cv.pdf",
  profil:
    "Développeur Full-Stack avec 3 ans d’expérience (React, Next.js, Vue.js, NestJS, React Native), en grande partie sur des projets pour des clients français. Je me spécialise dans l’intégration de l’IA générative dans des applications web : appels LLM côté serveur, streaming, RAG avec citations, agents qui utilisent des outils et assistants vocaux temps réel, avec les permissions, la validation humaine, les tests et les évaluations qui vont autour.",
  experiences: [
    {
      periode: "2023 — aujourd’hui",
      poste: "Développeur Full-Stack",
      lieu: "GINOV, Pointe-Noire · clients français",
      points: [
        "Mediasoft — frontend React.js : application de gestion des devis et factures.",
        "Interstis — frontend Vue.js : plateforme de gestion d’agenda.",
        "Pole Embal — mobile React Native : commandes hors ligne et synchronisation.",
        "Projets internes — API de chat temps réel (NestJS, Socket.io) et applications web.",
      ],
    },
    {
      periode: "2025 — aujourd’hui",
      poste: "Fondateur & développeur Full-Stack",
      lieu: "Apkaid Solution, Pointe-Noire",
      points: [
        "Pilotage des projets clients, du recueil des besoins jusqu’au déploiement.",
        "Sites et applications web, applications mobiles, design UI/UX.",
      ],
    },
    {
      periode: "2023 — aujourd’hui",
      poste: "Développeur Full-Stack & Mobile freelance",
      lieu: "Indépendant",
      points: ["Sites vitrines, e-commerce et applications métier : React, React Native, Node.js, MongoDB."],
    },
  ],
  formation: [
    {
      periode: "08/2026",
      titre: "The Vibe Coding Bootcamp: Become an AI-Augmented Developer",
      ecole: "Zero To Mastery",
    },
    { periode: "07/2026", titre: "Complete Web Developer in 2026", ecole: "Zero To Mastery" },
    { periode: "07/2026", titre: "Future of A.I. & How To Use ChatGPT", ecole: "Zero To Mastery" },
    {
      periode: "2022 — 2023",
      titre: "Licence (3ᵉ année) — Génie logiciel",
      ecole: "ASMT, Pointe-Noire",
    },
  ],
  langues: [
    { langue: "Français", niveau: "Langue maternelle", score: 5 },
    { langue: "Anglais", niveau: "Courant", score: 4 },
    { langue: "Espagnol", niveau: "Intermédiaire", score: 3 },
    { langue: "Italien", niveau: "Débutant", score: 1 },
  ],
} as const;
