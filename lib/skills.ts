/** Skills shown on /competences and in the 3D constellation. */

export type SkillGroup = {
  id: string;
  titre: string;
  /** Short label used in the 3D scene legend. */
  court: string;
  couleur: string;
  accroche: string;
  items: string[];
  /** Where these skills were actually used. */
  preuves: string[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: "ia",
    titre: "IA générative",
    court: "IA",
    couleur: "#ff7a59",
    accroche:
      "Intégrer des LLM dans de vraies applications : le modèle propose, le code décide.",
    items: [
      "OpenAI (Responses API, sorties structurées)",
      "Gemini API",
      "LangChain",
      "LangGraph",
      "CrewAI",
      "RAG & embeddings",
      "pgvector · Pinecone · Chroma",
      "Tool calling & agents",
      "MCP",
      "Whisper · TTS",
      "LiveKit Agents (voix temps réel)",
      "LangSmith · évaluations",
      "Prompt engineering",
    ],
    preuves: [
      "Assistant CRM chat + voix avec validation humaine et transfert vers un conseiller",
      "Système RAG avec recherche hybride, filtres d’accès et citations vérifiées",
      "Agent de recherche LangGraph (ArXiv, RAG, recherche web)",
    ],
  },
  {
    id: "frontend",
    titre: "Frontend",
    court: "Front",
    couleur: "#8fa8ff",
    accroche: "Des interfaces rapides, accessibles et animées quand ça aide l’utilisateur.",
    items: [
      "TypeScript",
      "React 19",
      "Next.js",
      "Vue.js",
      "Vite",
      "Tailwind CSS",
      "ShadCN · Radix UI",
      "TanStack Query",
      "Zustand",
      "GSAP",
      "Three.js",
      "Framer Motion",
    ],
    preuves: [
      "Mediasoft (France) : devis et factures en React",
      "Interstis (France) : gestion d’agenda en Vue.js",
      "Ce portfolio : scènes Three.js et animations GSAP",
    ],
  },
  {
    id: "backend",
    titre: "Backend & API",
    court: "Back",
    couleur: "#7fd4e0",
    accroche: "Des API qui portent les règles métier, la sécurité et le temps réel.",
    items: [
      "Node.js",
      "NestJS",
      "Express",
      "Python",
      "FastAPI",
      "API REST",
      "Server-Sent Events",
      "Socket.io",
      "JWT · rôles & permissions",
      "Validation (class-validator, Zod)",
    ],
    preuves: [
      "API de chat temps réel NestJS + Socket.io (Ginov)",
      "Streaming de réponses IA en SSE depuis NestJS",
      "API FastAPI exposée comme serveur MCP",
    ],
  },
  {
    id: "mobile",
    titre: "Mobile",
    court: "Mobile",
    couleur: "#6fe0b0",
    accroche: "Des apps qui continuent de marcher quand le réseau lâche.",
    items: ["React Native", "Expo", "SQLite", "Mode hors ligne", "Synchronisation"],
    preuves: [
      "Pole Embal : commandes hors ligne et synchronisation",
      "Toud : tâches avec assistant IA, SQLite + Drizzle",
      "Kolingua : apprentissage de l’anglais",
    ],
  },
  {
    id: "data",
    titre: "Données",
    court: "Data",
    couleur: "#f2c862",
    accroche: "Le bon stockage pour chaque besoin, du SQL aux vecteurs.",
    items: ["PostgreSQL", "MongoDB", "SQL", "Prisma", "TypeORM", "Drizzle ORM", "Pandas"],
    preuves: [
      "pgvector pour la recherche sémantique",
      "Ingestion idempotente et cycle de vie des documents",
    ],
  },
  {
    id: "ops",
    titre: "DevOps & qualité",
    court: "Ops",
    couleur: "#d58248",
    accroche: "Livrer souvent, sans casser, et savoir ce que coûte chaque requête IA.",
    items: [
      "Docker · Compose",
      "nginx",
      "GitHub Actions",
      "Vercel · Netlify",
      "Vitest · Jest · Pytest",
      "Eval gates en CI",
      "Tracing · coûts · latence",
      "Git",
    ],
    preuves: [
      "CI qui bloque une mise en production si les évaluations régressent",
      "Déploiement progressif d’un modèle et chaîne de repli",
    ],
  },
];

export type AiProject = {
  titre: string;
  stack: string[];
  points: string[];
};

export const aiProjects: AiProject[] = [
  {
    titre: "Assistant CRM chat + voix",
    stack: ["NestJS", "React 19", "Python", "LiveKit", "OpenAI"],
    points: [
      "Un chat React et un agent vocal qui passent tous les deux par la même API.",
      "Remboursements soumis à l’approbation du staff, journal d’audit, transfert vers un humain.",
    ],
  },
  {
    titre: "IA dans une app React + NestJS",
    stack: ["NestJS", "React", "SSE", "Vitest"],
    points: [
      "Le navigateur n’appelle jamais le fournisseur : validation, limites, streaming.",
      "Tests sans clé API grâce à un fournisseur simulé.",
    ],
  },
  {
    titre: "RAG prêt pour la production",
    stack: ["Python", "pgvector", "Embeddings"],
    points: [
      "Ingestion sans doublons, recherche hybride avec filtres d’accès.",
      "Citations vérifiées et évaluation sur un jeu de questions de référence.",
    ],
  },
  {
    titre: "Agent de recherche",
    stack: ["LangGraph", "Pinecone", "ArXiv"],
    points: ["Choisit ses sources et rédige un rapport de recherche complet."],
  },
];
