/**
 * Layer: Domain (Logica pura — catalogo indipendente dello Stack Leggero React + Express)
 *
 * Mantiene completamente separato il catalogo delle fonti ufficiali e la roadmap
 * dello stack leggero (React 19, Vite 8, Tailwind v4, Express, TypeScript strict,
 * Zod, React Flow, node:test) rispetto allo stack complesso (Nx, Angular, NestJS, Supabase).
 * Le tecnologie condivise (es. TypeScript, Zod, GitHub, Vercel, Gemini API) sono
 * volutamente duplicate come voci autonome in questo stack.
 */

export interface LeanOfficialSource {
  id: string;
  technology: string;
  category: 'frontend' | 'backend' | 'testing' | 'tooling' | 'ai';
  role: string;
  url: string;
  host: string;
}

export interface LeanRoadmapStep {
  step: number;
  title: string;
  summary: string;
  technologies: string[];
}

const ALLOWED_LEAN_OFFICIAL_HOSTS = new Set<string>([
  'react.dev',
  'vite.dev',
  'tailwindcss.com',
  'reactflow.dev',
  'lucide.dev',
  'expressjs.com',
  'zod.dev',
  'www.typescriptlang.org',
  'typescriptlang.org',
  'nodejs.org',
  'docs.github.com',
  'vercel.com',
  'ai.google.dev',
]);

export function isOfficialLeanStackUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_LEAN_OFFICIAL_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export const LEAN_REACT_OFFICIAL_SOURCES: LeanOfficialSource[] = [
  {
    id: 'lean-react',
    technology: 'React 19',
    category: 'frontend',
    role: 'Interfaccia dichiarativa a componenti funzionali e Hook (useState, useMemo, useEffect)',
    url: 'https://react.dev',
    host: 'react.dev',
  },
  {
    id: 'lean-vite',
    technology: 'Vite 8',
    category: 'frontend',
    role: 'Dev server istantaneo, build di produzione e import nativi ?raw di docs/*.md',
    url: 'https://vite.dev/guide/',
    host: 'vite.dev',
  },
  {
    id: 'lean-tailwind',
    technology: 'Tailwind CSS v4',
    category: 'frontend',
    role: 'Design system editoriale utility-first tramite plugin @tailwindcss/vite',
    url: 'https://tailwindcss.com/docs',
    host: 'tailwindcss.com',
  },
  {
    id: 'lean-react-flow',
    technology: 'React Flow (@xyflow/react)',
    category: 'frontend',
    role: 'Diagrammi C4 e di flusso interattivi con zoom, pan, fullscreen e click sui nodi',
    url: 'https://reactflow.dev',
    host: 'reactflow.dev',
  },
  {
    id: 'lean-lucide',
    technology: 'Lucide Icons (lucide-react)',
    category: 'frontend',
    role: 'Icone SVG leggere e tree-shakable per controlli e affordance UI',
    url: 'https://lucide.dev/guide/packages/lucide-react',
    host: 'lucide.dev',
  },
  {
    id: 'lean-express',
    technology: 'Express',
    category: 'backend',
    role: 'Micro-backend in server.ts: serve la SPA e protegge le rotte /api/* lato server',
    url: 'https://expressjs.com',
    host: 'expressjs.com',
  },
  {
    id: 'lean-zod',
    technology: 'Zod',
    category: 'backend',
    role: 'Validazione schemi runtime TypeScript-first e contratti condivisi per i mock',
    url: 'https://zod.dev',
    host: 'zod.dev',
  },
  {
    id: 'lean-typescript',
    technology: 'TypeScript',
    category: 'tooling',
    role: 'Tipizzazione strict (noUnusedLocals, noUnusedParameters) tra frontend, dominio e server.ts',
    url: 'https://www.typescriptlang.org/docs/',
    host: 'typescriptlang.org',
  },
  {
    id: 'lean-node-test',
    technology: 'Node.js node:test',
    category: 'testing',
    role: 'Runner di test integrato in Node eseguito con tsx sui moduli puri in src/domain/',
    url: 'https://nodejs.org/api/test.html',
    host: 'nodejs.org',
  },
  {
    id: 'lean-github',
    technology: 'GitHub',
    category: 'tooling',
    role: 'Repository Git, sincronizzazione con Google AI Studio, Pull Request e CI',
    url: 'https://docs.github.com',
    host: 'docs.github.com',
  },
  {
    id: 'lean-vercel',
    technology: 'Vercel',
    category: 'tooling',
    role: 'Deployment continuo da GitHub e Preview Environments per app web React/Vite',
    url: 'https://vercel.com/docs',
    host: 'vercel.com/docs',
  },
  {
    id: 'lean-gemini-api',
    technology: 'Google AI Studio / Gemini API',
    category: 'ai',
    role: 'Integrazione SDK @google/genai confinata lato server in server.ts senza esporre chiavi',
    url: 'https://ai.google.dev/gemini-api/docs',
    host: 'ai.google.dev',
  },
];

export const LEAN_REACT_ROADMAP: LeanRoadmapStep[] = [
  {
    step: 1,
    title: 'Bootstrap Vite 8, React 19 & TypeScript Strict',
    summary:
      'Inizializzazione snella con un solo package.json, tsconfig strict (con controllo simboli inutilizzati) e Tailwind CSS v4 via @tailwindcss/vite.',
    technologies: ['React 19', 'Vite 8', 'TypeScript', 'Tailwind v4'],
  },
  {
    step: 2,
    title: 'Clean Architecture leggera (src/domain, infrastructure, presentation)',
    summary:
      'Separazione netta tra logica pura senza import di framework (src/domain/), adapter browser (src/infrastructure/) e componenti React (src/presentation/).',
    technologies: ['Clean Architecture', 'TypeScript', 'Modularità'],
  },
  {
    step: 3,
    title: 'Contratti runtime con Zod & Unit Test node:test',
    summary:
      'Definizione schemi Zod e suite automatizzata eseguibile in circa 1 secondo con npm test (tsx --test src/domain/*.test.ts).',
    technologies: ['Zod', 'Node node:test', 'tsx'],
  },
  {
    step: 4,
    title: 'Documentazione sorgente unica & Diagrammi React Flow',
    summary:
      'Import diretto dei file docs/*.md tramite Vite ?raw e rendering interattivo con @xyflow/react (zoom, fullscreen, ispezione nodi).',
    technologies: ['React Flow', 'Vite ?raw', 'Markdown'],
  },
  {
    step: 5,
    title: 'Micro-backend Express (server.ts) & Proxy AI',
    summary:
      'Un singolo server Express che integra Vite in sviluppo, serve dist/ in produzione e protegge GEMINI_API_KEY dietro /api/architect/refine.',
    technologies: ['Express', '@google/genai', 'Sicurezza Server'],
  },
  {
    step: 6,
    title: 'Controllo qualità, GitHub Sync & Deploy continuo',
    summary:
      'Verifica locale (npm test, npm run lint, npm run build), sincronizzazione su GitHub e pubblicazione continua su Vercel o runtime Node.',
    technologies: ['GitHub', 'Vercel', 'CI/CD'],
  },
];
