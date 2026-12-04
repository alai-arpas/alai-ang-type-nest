export type ArchitectureLayer = 'domain' | 'application' | 'infrastructure' | 'presentation';

export interface LayerMeta {
  id: ArchitectureLayer;
  label: string;
  nxTag: string;
  folder: string;
  importSuffix: string;
  responsibility: string;
}

export interface BoundaryValidationResult {
  allowed: boolean;
  source: ArchitectureLayer;
  target: ArchitectureLayer;
  ruleSummary: string;
  explanation: string;
  remediation: string;
}

export interface Passo2Step {
  id: string;
  number: string;
  title: string;
  description: string;
  command: string;
  verificationHint: string;
  officialUrl: string;
  officialLabel: string;
}

export const ARCHITECTURE_LAYERS: LayerMeta[] = [
  {
    id: 'domain',
    label: 'Domain (Core puro)',
    nxTag: 'type:domain',
    folder: 'libs/shared/domain',
    importSuffix: 'domain',
    responsibility:
      'Entità, Value Object, regole di business pure e interfacce Repository (Porte). Zero import di Angular, NestJS o Supabase.',
  },
  {
    id: 'application',
    label: 'Application (Casi d’uso)',
    nxTag: 'type:application',
    folder: 'libs/learning/application',
    importSuffix: 'application',
    responsibility:
      'Orchestrazione dei casi d’uso, Facade e stato applicativo (Angular Signals di default, RxJS solo per stream asincroni).',
  },
  {
    id: 'infrastructure',
    label: 'Infrastructure (Adapter)',
    nxTag: 'type:infrastructure',
    folder: 'libs/learning/infrastructure',
    importSuffix: 'infrastructure',
    responsibility:
      'Implementazioni concrete delle porte: client HTTP, adapter Supabase PostgreSQL, storage locale e servizi esterni.',
  },
  {
    id: 'presentation',
    label: 'Presentation (UI)',
    nxTag: 'type:presentation',
    folder: 'libs/ui/design-system',
    importSuffix: 'ui',
    responsibility:
      'Componenti standalone Angular + Angular Material focalizzati sul rendering e sull’interazione utente.',
  },
];

const ALLOWED_TARGETS: Record<ArchitectureLayer, ArchitectureLayer[]> = {
  domain: ['domain'],
  application: ['domain', 'application'],
  infrastructure: ['domain', 'application', 'infrastructure'],
  presentation: ['domain', 'application', 'presentation'],
};

export function sanitizeNxScope(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'alai';
}

export function validateDependencyBoundary(
  source: ArchitectureLayer,
  target: ArchitectureLayer,
): BoundaryValidationResult {
  const allowed = ALLOWED_TARGETS[source].includes(target);

  if (allowed) {
    if (source === target) {
      return {
        allowed: true,
        source,
        target,
        ruleSummary: `type:${source} -> type:${target} consentito`,
        explanation:
          'Le dipendenze interne allo stesso layer sono permesse purché si evitino import circolari.',
        remediation: 'Nessuna modifica richiesta: mantieni barrel export (index.ts) puliti.',
      };
    }

    if (source === 'application' && target === 'domain') {
      return {
        allowed: true,
        source,
        target,
        ruleSummary: 'type:application -> type:domain consentito',
        explanation:
          'I casi d’uso dipendono esclusivamente dalle entità e dalle porte del dominio, garantendo testabilità senza database o UI.',
        remediation: 'Inietta le interfacce definite in libs/shared/domain nei tuoi casi d’uso.',
      };
    }

    if (source === 'infrastructure') {
      return {
        allowed: true,
        source,
        target,
        ruleSummary: `type:infrastructure -> type:${target} consentito`,
        explanation:
          'Gli adapter di infrastruttura (es. SupabaseRepository) implementano le porte definite nel dominio e forniscono servizi all’application layer.',
        remediation:
          'Espone solo l’implementazione del contratto senza far trapelare dettagli SQL nel dominio.',
      };
    }

    return {
      allowed: true,
      source,
      target,
      ruleSummary: `type:presentation -> type:${target} consentito`,
      explanation:
        'La UI consuma modelli di dominio e facade/use-case dell’application layer mantenendo i componenti leggeri e testabili.',
      remediation: 'Usa Angular Signals esposti dalle facade invece di accedere direttamente agli adapter.',
    };
  }

  if (source === 'domain') {
    return {
      allowed: false,
      source,
      target,
      ruleSummary: `VIOLAZIONE: type:domain non può importare type:${target}`,
      explanation:
        'Il layer Domain deve restare puro e indipendente da framework, database o UI. Importare strati esterni distrugge la testabilità nel lungo periodo.',
      remediation:
        'Applica Dependency Inversion: definisci un’interfaccia (Port) dentro libs/shared/domain e implementala in libs/learning/infrastructure.',
    };
  }

  if (source === 'presentation' && target === 'infrastructure') {
    return {
      allowed: false,
      source,
      target,
      ruleSummary: 'VIOLAZIONE: type:presentation non può importare type:infrastructure',
      explanation:
        'I componenti UI non devono mai chiamare direttamente client Supabase, SQL o adapter HTTP concreti.',
      remediation:
        'Passa sempre attraverso un caso d’uso o una Facade in libs/learning/application.',
    };
  }

  return {
    allowed: false,
    source,
    target,
    ruleSummary: `VIOLAZIONE: type:${source} non può importare type:${target}`,
    explanation:
      'Questa dipendenza inverte la direzione consentita da Clean Architecture e viene bloccata automaticamente da @nx/enforce-module-boundaries.',
    remediation:
      'Sposta il contratto condiviso in libs/shared/domain oppure orchestra la dipendenza tramite Injection Token nel composition root dell’app.',
  };
}

export function buildNxJson(): string {
  return JSON.stringify(
    {
      $schema: './node_modules/nx/schemas/nx-schema.json',
      defaultBase: 'main',
      namedInputs: {
        default: ['{projectRoot}/**/*', 'sharedGlobals'],
        production: [
          'default',
          '!{projectRoot}/**/?(*.)+(spec|test).[jt]s?(x)?(.snap)',
          '!{projectRoot}/tsconfig.spec.json',
          '!{projectRoot}/eslint.config.mjs',
        ],
        sharedGlobals: ['{workspaceRoot}/tsconfig.base.json'],
      },
      targetDefaults: {
        build: {
          cache: true,
          dependsOn: ['^build'],
          inputs: ['production', '^production'],
        },
        lint: {
          cache: true,
          inputs: ['default', '{workspaceRoot}/eslint.config.mjs'],
        },
        test: {
          cache: true,
          inputs: ['default', '^production'],
        },
      },
    },
    null,
    2,
  );
}

export function buildTsConfigBase(rawScope: string): string {
  const scope = sanitizeNxScope(rawScope);
  return JSON.stringify(
    {
      compileOnSave: false,
      compilerOptions: {
        rootDir: '.',
        sourceMap: true,
        declaration: false,
        moduleResolution: 'bundler',
        emitDecoratorMetadata: true,
        experimentalDecorators: true,
        importHelpers: true,
        target: 'ES2022',
        module: 'ESNext',
        lib: ['ES2022', 'dom'],
        skipLibCheck: true,
        strict: true,
        noImplicitOverride: true,
        noPropertyAccessFromIndexSignature: true,
        noImplicitReturns: true,
        noFallthroughCasesInSwitch: true,
        baseUrl: '.',
        paths: {
          [`@${scope}/domain`]: ['libs/shared/domain/src/index.ts'],
          [`@${scope}/application`]: ['libs/learning/application/src/index.ts'],
          [`@${scope}/infrastructure`]: ['libs/learning/infrastructure/src/index.ts'],
          [`@${scope}/ui`]: ['libs/ui/design-system/src/index.ts'],
        },
      },
      exclude: ['node_modules', 'tmp', 'dist'],
    },
    null,
    2,
  );
}

export function buildEslintBoundariesConfig(): string {
  return `import nx from '@nx/eslint-plugin';

export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: [],
          depConstraints: [
            {
              sourceTag: 'type:domain',
              onlyDependOnLibsWithTags: ['type:domain'],
            },
            {
              sourceTag: 'type:application',
              onlyDependOnLibsWithTags: ['type:domain', 'type:application'],
            },
            {
              sourceTag: 'type:infrastructure',
              onlyDependOnLibsWithTags: ['type:domain', 'type:application', 'type:infrastructure'],
            },
            {
              sourceTag: 'type:presentation',
              onlyDependOnLibsWithTags: ['type:domain', 'type:application', 'type:presentation'],
            },
            {
              sourceTag: 'type:app',
              onlyDependOnLibsWithTags: [
                'type:domain',
                'type:application',
                'type:infrastructure',
                'type:presentation',
              ],
            },
          ],
        },
      ],
    },
  },
];
`;
}

export function buildPasso2Steps(rawScope: string, repoSlug: string): Passo2Step[] {
  const scope = sanitizeNxScope(rawScope);
  const slug = repoSlug.trim() || 'alai-monorepo-app';

  return [
    {
      id: 'p2-step-1-nx-init',
      number: '01',
      title: 'Crea il nuovo workspace Nx dedicato (fuori dalla palestra)',
      description:
        'Esegui `create-nx-workspace` nella tua cartella progetti (NON dentro la palestra `alai-ang-type-nest`) per creare un monorepo `' +
        slug +
        '` pulito e indipendente.',
      command: `# Esegui nella cartella progetti (NON dentro alai-ang-type-nest)
npx create-nx-workspace@latest ${slug} --preset=apps --nxCloud=skip
cd ${slug}`,
      verificationHint: 'Esegui `npx nx --version` dentro `' + slug + '`: deve stampare la versione Nx senza errori.',
      officialUrl: 'https://nx.dev/getting-started/installation',
      officialLabel: 'nx.dev · Installation',
    },
    {
      id: 'p2-step-2-ddd-libs',
      number: '02',
      title: 'Genera le 4 librerie DDD condivise con tag di layer',
      description:
        'Crea subito i confini di Clean Architecture (`domain`, `application`, `infrastructure`, `ui`) con `@nx/js` così siano condivisibili tra Angular e NestJS.',
      command: `npx nx add @nx/js
npx nx g @nx/js:lib libs/shared/domain --importPath=@${scope}/domain --tags=scope:shared,type:domain --unitTestRunner=vitest
npx nx g @nx/js:lib libs/learning/application --importPath=@${scope}/application --tags=scope:learning,type:application --unitTestRunner=vitest
npx nx g @nx/js:lib libs/learning/infrastructure --importPath=@${scope}/infrastructure --tags=scope:learning,type:infrastructure --unitTestRunner=vitest
npx nx g @nx/js:lib libs/ui/design-system --importPath=@${scope}/ui --tags=scope:ui,type:presentation --unitTestRunner=vitest`,
      verificationHint:
        'Verifica che ogni `project.json` contenga i `tags` corretti (`type:domain`, `type:application`, `type:infrastructure`, `type:presentation`).',
      officialUrl: 'https://nx.dev/concepts/decisions/project-size',
      officialLabel: 'nx.dev · Library types & tags',
    },
    {
      id: 'p2-step-3-strict-boundaries',
      number: '03',
      title: 'Applica TypeScript strict e @nx/enforce-module-boundaries',
      description:
        'Salva `tsconfig.base.json` (con `strict: true`) ed `eslint.config.mjs` generati sopra per impedire automaticamente violazioni Clean Architecture in fase di lint.',
      command: `npx nx run-many -t lint test`,
      verificationHint:
        'Tutti i target `lint` e `test` sulle 4 librerie devono chiudersi con esito verde (0 errori).',
      officialUrl: 'https://nx.dev/features/enforce-module-boundaries',
      officialLabel: 'nx.dev · Enforce Module Boundaries',
    },
    {
      id: 'p2-step-4-graph-commit',
      number: '04',
      title: 'Ispeziona il grafo e collega il repository GitHub dedicato',
      description:
        'Visualizza il grafo Nx, aggiungi `PROMPT.md` e `README.md` scaricati al Passo 1 e pubblica il monorepo sul suo repository GitHub dedicato (`' +
        slug +
        '`).',
      command: `npx nx graph
git remote add origin https://github.com/alai-arpas/${slug}.git
git add .
git commit -m "chore(nx): initialize dedicated monorepo with strict TypeScript and DDD boundaries"
git push -u origin main`,
      verificationHint:
        'Il grafo Nx mostra le 4 librerie senza dipendenze circolari e `git remote -v` punta al repository dedicato `' +
        slug +
        '`.',
      officialUrl: 'https://nx.dev/features/explore-graph',
      officialLabel: 'nx.dev · Explore the Project Graph',
    },
  ];
}

export function calculatePasso2Progress(
  completedIds: string[],
  steps: Passo2Step[],
): {completedCount: number; totalCount: number; percentage: number; allDone: boolean} {
  const valid = new Set(steps.map((s) => s.id));
  const completedCount = completedIds.filter((id) => valid.has(id)).length;
  const totalCount = steps.length;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  return {
    completedCount,
    totalCount,
    percentage,
    allDone: totalCount > 0 && completedCount === totalCount,
  };
}
