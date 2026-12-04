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

export const LONG_TERM_ROADMAP: RoadmapPhase[] = [
  {
    step: 1,
    title: 'Repository Base (PROMPT.md + README.md)',
    summary:
      'Repository GitHub alai-arpas/alai-ang-type-nest creato con il prompt architetturale master e il README collegato solo a fonti ufficiali.',
    status: 'completed',
    technologies: ['GitHub', 'Markdown', 'Fonti Ufficiali'],
  },
  {
    step: 2,
    title: 'Workspace Monorepo Nx & TypeScript Strict',
    summary:
      'Creazione del monorepo Nx, configurazione tsconfig strict e regole ESLint @nx/enforce-module-boundaries per proteggere i layer DDD.',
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
  projectName: 'ArchStack Studio',
  repoSlug: 'alai-ang-type-nest',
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
  return cleaned || 'alai-ang-type-nest';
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
1. **Solo Documentazione Ufficiale**: cita e usa esclusivamente fonti primarie ufficiali (\`angular.dev\`, \`material.angular.dev\`, \`docs.nestjs.com\`, \`supabase.com/docs\`, \`zod.dev\`, \`nx.dev/docs\`, \`rxjs.dev\`, \`typescriptlang.org\`, \`vercel.com/docs\`, \`docs.github.com\`, \`ai.google.dev\`).
2. **DDD & Clean Architecture**: separa rigorosamente \`domain\` (logica pura senza import del framework), \`application\` (casi d'uso), \`infrastructure\` (adapter Supabase/Mock HTTP) e \`presentation\` (UI).
3. **Manutenibilità, Validazione Zod e Testabilità**: definisci gli schemi con **Zod** come fonte unica di verità e rendi il database sostituibile via **Dependency Injection** (\`ZodMockLessonRepository\` ↔ \`SupabaseLessonRepository\`) con contract test rapidi e deterministici.
4. **TypeScript Strict**: mantieni \`strict: true\` e condividi i contratti tramite librerie Nx.
5. **Angular Signals prima di RxJS**: utilizza Angular Signals (\`signal\`, \`computed\`, \`input\`, \`output\`) per stato sincrono e derivato; integra **RxJS** solo per stream asincroni complessi (debounce, cancellation con \`switchMap\`, WebSocket/SSE) con \`toSignal()\`.
6. **Angular CLI & Angular Material**: genera moduli, componenti e servizi con Angular CLI e costruisci l'interfaccia con Angular Material.
7. **Strumenti AI Integrati**: sfrutta Google AI Studio, Antigravity e l'SDK \`@google/genai\` lato server per velocizzare prototipazione e qualità del codice.
8. **Palestra Interattiva & Documentazione Viva (\`docs/\`)**: mantieni sempre attiva l'anteprima interattiva su Google AI Studio come palestra di apprendimento e sincronizza ogni guida o diagramma C4 tra \`docs/\` su GitHub e la vista **Docs & C4** nell'app.

## Metodo Operativo (Un Passo alla Volta)
Procedi in modo incrementale, senza saltare verifiche:
- **Passo 1**: Repository base GitHub contenente \`PROMPT.md\` e \`README.md\`.
- **Passo 2**: Inizializzazione Monorepo Nx + TypeScript strict + Module Boundaries.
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

## Sincronizzazione e Clone Locale (Repository \`${handle}/${slug}\`)

\`\`\`bash
# 1. In Google AI Studio: salva l'applet ed esegui il Push dal pannello GitHub sync (${branch})
# 2. Sul tuo computer, clona il repository già collegato:
git clone https://github.com/${handle}/${slug}.git
cd ${slug}
git checkout ${branch}
ls -la PROMPT.md README.md
\`\`\`

## Prossimi Passi
1. **Passo 1 (Sync ora)**: Repository base \`${handle}/${slug}\` con \`PROMPT.md\` e \`README.md\`.
2. **Passo 2**: Creazione workspace Monorepo Nx con TypeScript strict.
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
      title: 'Salva l’applet in Google AI Studio ed esegui il Push su GitHub',
      description:
        'Il repository `' +
        handle +
        '/' +
        slug +
        '` è già collegato su branch `' +
        branch +
        '`. Salva le modifiche nell’applet (Ctrl/Cmd + S) e clicca Push nel pannello GitHub sync per pubblicare `PROMPT.md` e `README.md`.',
      command: `# Dal pannello GitHub sync di Google AI Studio:\n# 1) Salva l'applet\n# 2) Esegui Push su ${handle}/${slug} (${branch})`,
      verificationHint:
        'Apri https://github.com/' +
        handle +
        '/' +
        slug +
        ' e verifica che PROMPT.md e README.md siano presenti sul branch ' +
        branch +
        '.',
      officialUrl: 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes',
      officialLabel: 'docs.github.com · About READMEs',
    },
    {
      id: 'step-2-clone',
      number: '02',
      title: 'Clona il repository in locale sul tuo computer',
      description:
        'Scarica in locale il repository già creato così potrai eseguire Nx, Angular CLI e NestJS dal terminale.',
      command: `git clone https://github.com/${handle}/${slug}.git\ncd ${slug}`,
      verificationHint: 'Esegui `git remote -v`: deve puntare a https://github.com/' + handle + '/' + slug + '.git.',
      officialUrl: 'https://docs.github.com/en/repositories/creating-and-managing-repositories/cloning-a-repository',
      officialLabel: 'docs.github.com · Cloning a repository',
    },
    {
      id: 'step-3-verify-files',
      number: '03',
      title: 'Verifica branch principale e presenza di PROMPT.md e README.md',
      description:
        'Controlla che l’albero di lavoro sia pulito sul branch `' +
        branch +
        '` e che i due file fondativi siano allineati.',
      command: `git status\nls -la PROMPT.md README.md`,
      verificationHint: 'Deve rispondere "On branch ' + branch + ' — nothing to commit, working tree clean".',
      officialUrl: 'https://docs.github.com/en/get-started/using-git/about-git',
      officialLabel: 'docs.github.com · About Git',
    },
    {
      id: 'step-4-pull-ready',
      number: '04',
      title: 'Verifica i prerequisiti locali prima del Passo 2 (Monorepo Nx)',
      description:
        'Prima di inizializzare Nx nel Passo 2, verifica che Node.js LTS (20/22+), npm e Git siano attivi senza errori.',
      command: `node -v && npm -v && git --version`,
      verificationHint: 'Node.js >= 20 LTS e npm attivi: sei pronto a chiedermi di avviare il Passo 2 (Nx Monorepo).',
      officialUrl: 'https://nx.dev/getting-started/installation',
      officialLabel: 'nx.dev · Installation prerequisites',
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
