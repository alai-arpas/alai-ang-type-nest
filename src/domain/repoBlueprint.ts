export interface OfficialSource {
  id: string;
  technology: string;
  category: 'frontend' | 'backend' | 'database' | 'tooling' | 'ai';
  role: string;
  url: string;
  host: string;
}

export interface RepoConfig {
  projectName: string;
  repoSlug: string;
  githubUsername: string;
  defaultBranch: string;
  targetStackNote: string;
}

export interface GitStep {
  id: string;
  number: string;
  title: string;
  description: string;
  command: string;
  verificationHint: string;
  officialUrl: string;
  officialLabel: string;
}

export interface RoadmapPhase {
  step: number;
  title: string;
  summary: string;
  status: 'completed' | 'active' | 'upcoming';
  technologies: string[];
}

export const OFFICIAL_SOURCES: OfficialSource[] = [
  {
    id: 'angular',
    technology: 'Angular',
    category: 'frontend',
    role: 'Frontend modulare, CLI, Standalone, Signals e Zoneless',
    url: 'https://angular.dev',
    host: 'angular.dev',
  },
  {
    id: 'angular-material',
    technology: 'Angular Material',
    category: 'frontend',
    role: 'Componenti UI Material Design 3 e accessibilità',
    url: 'https://material.angular.dev',
    host: 'material.angular.dev',
  },
  {
    id: 'nestjs',
    technology: 'NestJS',
    category: 'backend',
    role: 'Backend TypeScript modulare orientato a DDD e testabilità',
    url: 'https://docs.nestjs.com',
    host: 'docs.nestjs.com',
  },
  {
    id: 'supabase',
    technology: 'Supabase',
    category: 'database',
    role: 'Database relazionale PostgreSQL, Migrazioni SQL e RLS',
    url: 'https://supabase.com/docs',
    host: 'supabase.com/docs',
  },
  {
    id: 'nx',
    technology: 'Nx Monorepo',
    category: 'tooling',
    role: 'Gestione app indipendenti, librerie condivise e Module Boundaries',
    url: 'https://nx.dev/docs',
    host: 'nx.dev/docs',
  },
  {
    id: 'rxjs',
    technology: 'RxJS',
    category: 'frontend',
    role: 'Stream asincroni complessi e interop con Angular Signals',
    url: 'https://rxjs.dev/guide/overview',
    host: 'rxjs.dev',
  },
  {
    id: 'typescript',
    technology: 'TypeScript',
    category: 'tooling',
    role: 'Tipizzazione strict condivisa tra frontend, backend e dominio',
    url: 'https://www.typescriptlang.org/docs/',
    host: 'typescriptlang.org',
  },
  {
    id: 'vercel',
    technology: 'Vercel',
    category: 'tooling',
    role: 'Deployment continuo da monorepo GitHub e Preview Environments',
    url: 'https://vercel.com/docs',
    host: 'vercel.com/docs',
  },
  {
    id: 'github',
    technology: 'GitHub',
    category: 'tooling',
    role: 'Repository Git, Pull Request, Branch Protection e Actions CI',
    url: 'https://docs.github.com',
    host: 'docs.github.com',
  },
  {
    id: 'zod',
    technology: 'Zod',
    category: 'backend',
    role: 'Validazione schema runtime TypeScript-first e contratti condivisi Domain/Mock',
    url: 'https://zod.dev',
    host: 'zod.dev',
  },
  {
    id: 'google-ai-studio',
    technology: 'Google AI Studio / Gemini API',
    category: 'ai',
    role: 'Prototipazione assistita e integrazione AI server-side (@google/genai)',
    url: 'https://ai.google.dev/gemini-api/docs',
    host: 'ai.google.dev',
  },
];

export const PALESTRA_REPO_FULL_NAME = 'alai-arpas/alai-ang-type-nest';
export const DEFAULT_TARGET_MONOREPO_SLUG = 'alai-monorepo-app';

export const LONG_TERM_ROADMAP: RoadmapPhase[] = [
  {
    step: 1,
    title: 'Nuovo Repository Target (PROMPT.md + README.md)',
    summary:
      'Creazione del repository GitHub dedicato alai-arpas/alai-monorepo-app (separato dalla palestra alai-arpas/alai-ang-type-nest) con prompt architetturale e fonti ufficiali.',
    status: 'completed',
    technologies: ['GitHub', 'Markdown', 'Fonti Ufficiali'],
  },
  {
    step: 2,
    title: 'Workspace Monorepo Nx & TypeScript Strict',
    summary:
      'Creazione del monorepo Nx pulito con create-nx-workspace, configurazione tsconfig strict e regole ESLint @nx/enforce-module-boundaries per proteggere i layer DDD.',
    status: 'completed',
    technologies: ['Nx', 'TypeScript', 'DDD'],
  },
  {
    step: 3,
    title: 'Frontend Angular CLI & Angular Material',
    summary:
      'Generazione modulare tramite Angular CLI, setup tema Angular Material M3 e gestione stato con Signals di default (RxJS solo per stream asincroni).',
    status: 'completed',
    technologies: ['Angular', 'Angular Material', 'Signals'],
  },
  {
    step: 4,
    title: 'Backend NestJS & Librerie Condivise',
    summary:
      'Creazione app API NestJS con Clean Architecture, porte del dominio condivise in libs/domain e unit test isolati.',
    status: 'completed',
    technologies: ['NestJS', 'Clean Architecture', 'Testing'],
  },
  {
    step: 5,
    title: 'Database Relazionale Supabase (PostgreSQL)',
    summary:
      'Variabili Free-tier predisposte in .env.example, schema relazionale normalizzato, migrazioni SQL versionate, Row Level Security e adapter Repository.',
    status: 'completed',
    technologies: ['Supabase', 'PostgreSQL', 'RLS'],
  },
  {
    step: 6,
    title: 'Schema Zod, Mock Repository & Dependency Injection',
    summary:
      'Validazione runtime con Zod in libs/domain, ZodMockLessonRepository sostituibile a Supabase via DI (DB_DRIVER=mock|supabase) e contract test veloci.',
    status: 'completed',
    technologies: ['Zod', 'Clean Architecture', 'Dependency Injection'],
  },
  {
    step: 7,
    title: 'Stream Asincroni con RxJS & Interop Signals',
    summary:
      'Integrazione selettiva di RxJS per ricerche debounced, cancellation con switchMap, rxResource e marble test collegati via toSignal().',
    status: 'completed',
    technologies: ['RxJS', 'Angular Signals', 'TestScheduler'],
  },
  {
    step: 8,
    title: 'Deployment Continuo Vercel, CI GitHub & Flusso AI',
    summary:
      'Pipeline GitHub Actions con DB_DRIVER=mock, monorepo Nx su Vercel con nx-ignore, switch a Supabase Free via Secrets e ciclo quotidiano Google AI Studio + Antigravity.',
    status: 'active',
    technologies: ['Vercel', 'GitHub Actions', 'Google AI Studio'],
  },
];

export const DEFAULT_REPO_CONFIG: RepoConfig = {
  projectName: 'ArchStack Monorepo',
  repoSlug: DEFAULT_TARGET_MONOREPO_SLUG,
  githubUsername: 'alai-arpas',
  defaultBranch: 'main',
  targetStackNote:
    'Angular (Signals + Material), NestJS, Supabase PostgreSQL, Nx Monorepo e Vercel con DDD e Clean Architecture.',
};

export function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || DEFAULT_TARGET_MONOREPO_SLUG;
}

export function sanitizeGithubHandle(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9-]+/g, '')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'alai-arpas';
}

export function isOfficialUrl(url: string): boolean {
  const allowedHosts = [
    'angular.dev',
    'material.angular.dev',
    'docs.nestjs.com',
    'supabase.com',
    'nx.dev',
    'rxjs.dev',
    'www.typescriptlang.org',
    'vercel.com',
    'docs.github.com',
    'ai.google.dev',
    'zod.dev',
  ];
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && allowedHosts.includes(parsed.hostname);
  } catch {
    return false;
  }
}

export function buildMasterPromptMarkdown(config: RepoConfig): string {
  const name = config.projectName.trim() || DEFAULT_REPO_CONFIG.projectName;
  const slug = sanitizeSlug(config.repoSlug);
  const stackNote = config.targetStackNote.trim() || DEFAULT_REPO_CONFIG.targetStackNote;

  return `# Master Prompt Architetturale — ${name}

> Repository Monorepo Target: \`${slug}\` (distinto dalla palestra \`${PALESTRA_REPO_FULL_NAME}\`) · Da utilizzare in **Google AI Studio** e **Antigravity** come contratto architetturale di lungo periodo.

## Ruolo
Agisci come **Senior Software Engineer e Software Architect** esperto di:
- Frontend **Angular** (Standalone, Zoneless, Angular Signals, Angular CLI, Angular Material)
- Backend **NestJS** con Dependency Injection e architettura modulare
- Database relazionale **Supabase (PostgreSQL, migrazioni SQL, Row Level Security)**
- Monorepo **Nx** versionato su **GitHub** e deploy su **Vercel**

## Obiettivo del Progetto
Costruire **${name}**, un'applicazione dedicata all'apprendimento progressivo dello stack: ${stackNote}
Tutti i tutorial e la documentazione tecnica devono essere consultabili direttamente nell'app.

## Regole Non Negoziabili (Lungo Periodo)
1. **Solo Documentazione Ufficiale**: cita e usa esclusivamente fonti primarie ufficiali (\`angular.dev\`, \`material.angular.dev\`, \`docs.nestjs.com\`, \`supabase.com/docs\`, \`zod.dev\`, \`nx.dev/docs\`, \`rxjs.dev\`, \`typescriptlang.org\`, \`vercel.com/docs\`, \`docs.github.com\`, \`ai.google.dev\`).
2. **DDD & Clean Architecture**: separa rigorosamente \`domain\` (logica pura senza import del framework), \`application\` (casi d'uso), \`infrastructure\` (adapter Supabase/Mock HTTP) e \`presentation\` (UI).
3. **Manutenibilità, Validazione Zod e Testabilità**: definisci gli schemi con **Zod** come fonte unica di verità e rendi il database sostituibile via **Dependency Injection** (\`ZodMockLessonRepository\` ↔ \`SupabaseLessonRepository\`) con contract test rapidi e deterministici.
4. **TypeScript Strict**: mantieni \`strict: true\` e condividi i contratti tramite librerie Nx.
5. **Angular Signals prima di RxJS**: utilizza Angular Signals (\`signal\`, \`computed\`, \`input\`, \`output\`) per stato sincrono e derivato; integra **RxJS** solo per stream asincroni complessi (debounce, cancellation con \`switchMap\`, WebSocket/SSE) con \`toSignal()\`.
6. **Angular CLI & Angular Material**: genera moduli, componenti e servizi con Angular CLI e costruisci l'interfaccia con Angular Material.
7. **Strumenti AI Integrati**: sfrutta Google AI Studio, Antigravity e l'SDK \`@google/genai\` lato server per velocizzare prototipazione e qualità del codice.
8. **Due Repository Separati**: mantieni la palestra \`${PALESTRA_REPO_FULL_NAME}\` sempre attiva su Google AI Studio e sviluppa il monorepo Nx in \`${slug}\` senza mescolare i due stack.

## Metodo Operativo (Un Passo alla Volta)
Procedi in modo incrementale, senza saltare verifiche:
- **Passo 1**: Nuovo repository GitHub dedicato \`${slug}\` con \`PROMPT.md\` e \`README.md\`.
- **Passo 2**: Creazione Monorepo Nx con \`create-nx-workspace\` + TypeScript strict + Module Boundaries.
- **Passo 3**: Frontend Angular via CLI + Angular Material.
- **Passo 4**: Backend NestJS + librerie condivise DDD.
- **Passo 5**: Schema relazionale Supabase PostgreSQL + migrazioni + RLS.
- **Passo 6**: Schema Zod, Mock Repository sostituibile e Dependency Injection per testabilità.
- **Passo 7**: Pattern reattivi Signals + RxJS interop (\`toObservable\`, \`switchMap\`, \`toSignal\`, \`rxResource\`, \`TestScheduler\`).
- **Passo 8 (Attuale)**: CI GitHub Actions (\`DB_DRIVER=mock\`), deployment continuo monorepo Nx su **Vercel** (\`vercel.json\`, \`nx-ignore\`) e flusso quotidiano **Google AI Studio / Antigravity**.
`;
}

export function buildReadmeMarkdown(config: RepoConfig, sources: OfficialSource[] = OFFICIAL_SOURCES): string {
  const name = config.projectName.trim() || DEFAULT_REPO_CONFIG.projectName;
  const slug = sanitizeSlug(config.repoSlug);
  const handle = sanitizeGithubHandle(config.githubUsername);
  const branch = config.defaultBranch.trim() || 'main';

  const tableRows = sources
    .map((s) => `| **${s.technology}** | ${s.role} | [${s.host}](${s.url}) |`)
    .join('\n');

  return `# ${name} — Monorepo Target (\`${handle}/${slug}\`)

Repository applicativo **separato dalla palestra \`${PALESTRA_REPO_FULL_NAME}\`** per costruire passo dopo passo lo stack **Nx Monorepo + Angular + Angular Material + NestJS + Zod + Supabase + Vercel**, basato su **DDD**, **Clean Architecture**, **TypeScript** e **fonti ufficiali**.

## File Fondativi
- [\`PROMPT.md\`](./PROMPT.md) — Il prompt architetturale master per Google AI Studio e Antigravity.
- [\`README.md\`](./README.md) — Collegamenti alla documentazione ufficiale e roadmap incrementale.

## Documentazione Ufficiale (Fonti Primarie)

| Tecnologia | Ruolo nello Stack | Documentazione Ufficiale |
| :--- | :--- | :--- |
${tableRows}

## Inizializzazione Locale del Monorepo Target (\`${handle}/${slug}\`)

\`\`\`bash
# 1. Esegui nella tua cartella progetti (NON dentro ${PALESTRA_REPO_FULL_NAME.split('/')[1]})
npx create-nx-workspace@latest ${slug} --preset=apps --nxCloud=skip
cd ${slug}

# 2. Copia PROMPT.md e README.md nella root di ${slug} e collega il nuovo repository GitHub vuoto:
git remote add origin https://github.com/${handle}/${slug}.git
git branch -M ${branch}
git add PROMPT.md README.md
git commit -m "docs: add master architectural prompt and official sources"
git push -u origin ${branch}
\`\`\`

## Prossimi Passi
1. **Passo 1**: Creazione repository GitHub vuoto \`${handle}/${slug}\` + \`PROMPT.md\` e \`README.md\`.
2. **Passo 2**: Creazione workspace Monorepo Nx dedicato con \`create-nx-workspace\` e TypeScript strict.
3. **Passo 3**: Setup Angular CLI + Angular Material.
4. **Passo 4**: Setup NestJS API nel monorepo con Clean Architecture.
5. **Passo 5**: Setup Supabase PostgreSQL, migrazioni e Row Level Security.
6. **Passo 6**: Schema Zod, Mock Repository sostituibile e Dependency Injection per test rapidi.
7. **Passo 7**: Signals di default + RxJS solo per stream asincroni.
8. **Passo 8 (Attuale)**: CI GitHub Actions, deployment continuo su Vercel e flusso Google AI Studio / Antigravity.
`;
}

export function buildGitSteps(config: RepoConfig): GitStep[] {
  const slug = sanitizeSlug(config.repoSlug);
  const handle = sanitizeGithubHandle(config.githubUsername);
  const branch = config.defaultBranch.trim() || 'main';

  return [
    {
      id: 'step-1-save-push',
      number: '01',
      title: 'Crea un nuovo repository GitHub vuoto per il Monorepo Target',
      description:
        'La palestra reale resta su `' +
        PALESTRA_REPO_FULL_NAME +
        '` (Google AI Studio). Crea su GitHub un **nuovo repository vuoto** `' +
        handle +
        '/' +
        slug +
        '` senza spuntare "Add a README", così i due progetti restano 100% separati.',
      command: `# Su GitHub.com (New repository):
# Owner: ${handle}
# Repository name: ${slug}
# Lascia vuoto (nessun README / .gitignore iniziale)`,
      verificationHint:
        'Apri https://github.com/' +
        handle +
        '/' +
        slug +
        ' e verifica che il nuovo repository vuoto sia pronto sul tuo account GitHub.',
      officialUrl: 'https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository',
      officialLabel: 'docs.github.com · Creating a new repository',
    },
    {
      id: 'step-2-clone',
      number: '02',
      title: 'Scarica PROMPT.md e README.md e verifica i prerequisiti locali',
      description:
        'Scarica i due file fondativi generati sopra: li inserirai subito nella root del nuovo workspace Nx `' +
        slug +
        '` che creerai al Passo 2 (mai dentro `alai-ang-type-nest`).',
      command: `node -v && npm -v && git --version`,
      verificationHint: 'Node.js >= 20 LTS, npm e Git attivi senza errori: sei pronto per creare il workspace Nx nel Passo 2.',
      officialUrl: 'https://nx.dev/getting-started/installation',
      officialLabel: 'nx.dev · Installation prerequisites',
    },
    {
      id: 'step-3-verify-files',
      number: '03',
      title: 'Tieni sincronizzata la palestra su Google AI Studio (repository separato)',
      description:
        'Ogni volta che aggiorni la documentazione o gli esperimenti nella palestra, salva l’applet ed esegui **Push** su `' +
        PALESTRA_REPO_FULL_NAME +
        '` dal pannello *GitHub sync*.',
      command: `# Solo per studiare in locale la palestra React (opzionale):
git clone https://github.com/${PALESTRA_REPO_FULL_NAME}.git
cd ${PALESTRA_REPO_FULL_NAME.split('/')[1]} && npm install && npm test`,
      verificationHint:
        'La palestra rimane pulita e funzionante in anteprima; il monorepo Nx vivrà nella sua cartella separata `' +
        slug +
        '`.',
      officialUrl: 'https://docs.github.com/en/repositories/creating-and-managing-repositories/cloning-a-repository',
      officialLabel: 'docs.github.com · Cloning a repository',
    },
    {
      id: 'step-4-pull-ready',
      number: '04',
      title: 'Collega il remote del nuovo monorepo (subito dopo create-nx-workspace)',
      description:
        'Dopo aver creato la cartella `' +
        slug +
        '` nel Passo 2 con `create-nx-workspace`, copia dentro `PROMPT.md` e `README.md` ed esegui il primo push su `' +
        handle +
        '/' +
        slug +
        '` (branch `' +
        branch +
        '`).',
      command: `cd ${slug}
git remote add origin https://github.com/${handle}/${slug}.git
git branch -M ${branch}
git status`,
      verificationHint:
        'Esegui `git remote -v` dentro `' +
        slug +
        '`: deve puntare a https://github.com/' +
        handle +
        '/' +
        slug +
        '.git (e MAI alla palestra).',
      officialUrl: 'https://docs.github.com/en/get-started/git-basics/managing-remote-repositories',
      officialLabel: 'docs.github.com · Managing remote repositories',
    },
  ];
}

export function calculateStepCompletion(
  completedIds: string[],
  steps: GitStep[],
): {completedCount: number; totalCount: number; percentage: number; allDone: boolean} {
  const validSet = new Set(steps.map((s) => s.id));
  const completedCount = completedIds.filter((id) => validSet.has(id)).length;
  const totalCount = steps.length;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  return {
    completedCount,
    totalCount,
    percentage,
    allDone: totalCount > 0 && completedCount === totalCount,
  };
}
