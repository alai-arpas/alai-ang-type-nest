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
  status: 'active' | 'upcoming';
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
    id: 'google-ai-studio',
    technology: 'Google AI Studio / Gemini API',
    category: 'ai',
    role: 'Prototipazione assistita e integrazione AI server-side (@google/genai)',
    url: 'https://ai.google.dev/gemini-api/docs',
    host: 'ai.google.dev',
  },
];

export const LONG_TERM_ROADMAP: RoadmapPhase[] = [
  {
    step: 1,
    title: 'Repository Base (PROMPT.md + README.md)',
    summary:
      'Inizializzazione del repository GitHub pulito con il prompt architetturale master e il README collegato solo a fonti ufficiali.',
    status: 'active',
    technologies: ['GitHub', 'Markdown', 'Fonti Ufficiali'],
  },
  {
    step: 2,
    title: 'Workspace Monorepo Nx & TypeScript Strict',
    summary:
      'Creazione del monorepo Nx, configurazione tsconfig strict e regole ESLint @nx/enforce-module-boundaries per proteggere i layer DDD.',
    status: 'upcoming',
    technologies: ['Nx', 'TypeScript', 'DDD'],
  },
  {
    step: 3,
    title: 'Frontend Angular CLI & Angular Material',
    summary:
      'Generazione modulare tramite Angular CLI, setup tema Angular Material e gestione stato con Signals di default.',
    status: 'upcoming',
    technologies: ['Angular', 'Angular Material', 'Signals'],
  },
  {
    step: 4,
    title: 'Backend NestJS & Librerie Condivise',
    summary:
      'Creazione app API NestJS con Clean Architecture, porte del dominio condivise in libs/domain e unit test isolati.',
    status: 'upcoming',
    technologies: ['NestJS', 'Clean Architecture', 'Testing'],
  },
  {
    step: 5,
    title: 'Database Relazionale Supabase (PostgreSQL)',
    summary:
      'Progettazione schema relazionale normalizzato, migrazioni SQL versionate, Row Level Security e adapter Repository.',
    status: 'upcoming',
    technologies: ['Supabase', 'PostgreSQL', 'RLS'],
  },
  {
    step: 6,
    title: 'Stream Asincroni con RxJS & Interop Signals',
    summary:
      'Integrazione selettiva di RxJS per ricerche debounced, cancellation e stream real-time collegati via toSignal().',
    status: 'upcoming',
    technologies: ['RxJS', 'Angular Signals'],
  },
  {
    step: 7,
    title: 'Deployment Continuo Vercel & Flusso AI',
    summary:
      'Collegamento GitHub -> Vercel per il monorepo e utilizzo quotidiano di Google AI Studio e Antigravity.',
    status: 'upcoming',
    technologies: ['Vercel', 'GitHub Actions', 'Google AI Studio'],
  },
];

export const DEFAULT_REPO_CONFIG: RepoConfig = {
  projectName: 'ArchStack Studio',
  repoSlug: 'archstack-studio',
  githubUsername: 'tuo-utente',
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
  return cleaned || 'archstack-studio';
}

export function sanitizeGithubHandle(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9-]+/g, '')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'tuo-utente';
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

> Repository: \`${slug}\` · Da utilizzare in **Google AI Studio** e **Antigravity** come contratto architetturale di lungo periodo.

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
1. **Solo Documentazione Ufficiale**: cita e usa esclusivamente fonti primarie ufficiali (\`angular.dev\`, \`material.angular.dev\`, \`docs.nestjs.com\`, \`supabase.com/docs\`, \`nx.dev/docs\`, \`rxjs.dev\`, \`typescriptlang.org\`, \`vercel.com/docs\`, \`docs.github.com\`, \`ai.google.dev\`).
2. **DDD & Clean Architecture**: separa rigorosamente \`domain\` (logica pura senza import del framework), \`application\` (casi d'uso), \`infrastructure\` (adapter Supabase/HTTP) e \`presentation\` (UI).
3. **Manutenibilità e Testabilità**: ogni regola di business va isolata e verificata con unit test rapidi e deterministici.
4. **TypeScript Strict**: mantieni \`strict: true\` e condividi i contratti tramite librerie Nx.
5. **Angular Signals prima di RxJS**: utilizza Angular Signals (\`signal\`, \`computed\`, \`input\`, \`output\`) per stato sincrono e derivato; integra **RxJS** solo per stream asincroni complessi (debounce, cancellation con \`switchMap\`, WebSocket/SSE) con \`toSignal()\`.
6. **Angular CLI & Angular Material**: genera moduli, componenti e servizi con Angular CLI e costruisci l'interfaccia con Angular Material.
7. **Strumenti AI Integrati**: sfrutta Google AI Studio, Antigravity e l'SDK \`@google/genai\` lato server per velocizzare prototipazione e qualità del codice.

## Metodo Operativo (Un Passo alla Volta)
Procedi in modo incrementale, senza saltare verifiche:
- **Passo 1 (Attuale)**: Repository base GitHub contenente solo \`PROMPT.md\` e \`README.md\`.
- **Passo 2**: Inizializzazione Monorepo Nx + TypeScript strict + Module Boundaries.
- **Passo 3**: Frontend Angular via CLI + Angular Material.
- **Passo 4**: Backend NestJS + librerie condivise DDD.
- **Passo 5**: Schema relazionale Supabase PostgreSQL + migrazioni + RLS.
- **Passo 6**: Pattern reattivi Signals + RxJS + tutorial interattivi.
- **Passo 7**: CI/CD GitHub e deployment su Vercel.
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

  return `# ${name} — Repository Base (Passo 1)

Piattaforma per imparare passo dopo passo lo stack **Angular + Angular Material + NestJS + Supabase + Nx Monorepo + Vercel**, basata su **DDD**, **Clean Architecture**, **TypeScript** e **fonti ufficiali**.

## Contenuto della Fase 1
In questa configurazione iniziale il repository include intenzionalmente solo due file fondamentali:
- [\`PROMPT.md\`](./PROMPT.md) — Il prompt architetturale master per Google AI Studio e Antigravity.
- [\`README.md\`](./README.md) — Collegamenti alla documentazione ufficiale e roadmap incrementale.

## Documentazione Ufficiale (Fonti Primarie)

| Tecnologia | Ruolo nello Stack | Documentazione Ufficiale |
| :--- | :--- | :--- |
${tableRows}

## Inizializzazione Repository GitHub (Passo 1)

\`\`\`bash
mkdir ${slug} && cd ${slug}
git init -b ${branch}
# Inserisci PROMPT.md e README.md nella cartella radice
git add PROMPT.md README.md
git commit -m "docs: initial base repository with PROMPT.md and README.md"
git remote add origin https://github.com/${handle}/${slug}.git
git push -u origin ${branch}
\`\`\`

## Prossimi Passi
1. **Passo 1 (Completamento ora)**: Repository base con \`PROMPT.md\` e \`README.md\`.
2. **Passo 2**: Creazione workspace Monorepo Nx con TypeScript strict.
3. **Passo 3**: Setup Angular CLI + Angular Material.
4. **Passo 4**: Setup NestJS API nel monorepo con Clean Architecture.
5. **Passo 5**: Setup Supabase PostgreSQL, migrazioni e Row Level Security.
6. **Passo 6**: Signals di default + RxJS solo per stream asincroni.
7. **Passo 7**: Deployment continuo su Vercel.
`;
}

export function buildGitSteps(config: RepoConfig): GitStep[] {
  const slug = sanitizeSlug(config.repoSlug);
  const handle = sanitizeGithubHandle(config.githubUsername);
  const branch = config.defaultBranch.trim() || 'main';

  return [
    {
      id: 'step-1-folder',
      number: '01',
      title: 'Crea la cartella locale e inizializza Git',
      description:
        'Partiamo da una cartella pulita con branch principale standard, senza ancora installare dipendenze o codice applicativo.',
      command: `mkdir ${slug} && cd ${slug}\ngit init -b ${branch}`,
      verificationHint: 'Esegui `git status`: deve confermare "On branch ' + branch + '" senza errori.',
      officialUrl: 'https://docs.github.com/en/get-started/git-basics/set-up-git',
      officialLabel: 'docs.github.com · Set up Git',
    },
    {
      id: 'step-2-files',
      number: '02',
      title: 'Salva i due file fondativi: PROMPT.md e README.md',
      description:
        'Scarica o copia i due file generati in questa pagina nella radice del repository. Sono la base documentale e architetturale del progetto.',
      command: `ls -la PROMPT.md README.md`,
      verificationHint: 'Entrambi i file devono comparire nella directory radice di `' + slug + '`.',
      officialUrl: 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes',
      officialLabel: 'docs.github.com · About READMEs',
    },
    {
      id: 'step-3-commit',
      number: '03',
      title: 'Crea il primo commit pulito',
      description:
        'Traccia esclusivamente PROMPT.md e README.md con un messaggio Conventional Commits chiaro e leggibile nel tempo.',
      command: `git add PROMPT.md README.md\ngit commit -m "docs: initial base repository with PROMPT.md and README.md"`,
      verificationHint: 'Esegui `git log --oneline -n 1`: deve mostrare il tuo primo commit.',
      officialUrl: 'https://docs.github.com/en/get-started/using-git/about-git',
      officialLabel: 'docs.github.com · About Git',
    },
    {
      id: 'step-4-push',
      number: '04',
      title: 'Crea il repository vuoto su GitHub e fai il push',
      description:
        'Su GitHub crea un nuovo repository vuoto chiamato `' +
        slug +
        '` (senza spuntare "Add a README" per evitare conflitti), poi collega il remote e pubblica.',
      command: `git remote add origin https://github.com/${handle}/${slug}.git\ngit push -u origin ${branch}`,
      verificationHint:
        'Apri https://github.com/' + handle + '/' + slug + ' e verifica che README.md e PROMPT.md siano visibili.',
      officialUrl: 'https://docs.github.com/en/get-started/importing-your-projects-to-github/importing-source-code-to-github/adding-locally-hosted-code-to-github',
      officialLabel: 'docs.github.com · Push local repo',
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
