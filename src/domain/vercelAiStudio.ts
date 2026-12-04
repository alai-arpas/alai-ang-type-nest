import {sanitizeNxScope} from './nxArchitecture';
import type {DatabaseDriverMode} from './zodMockStudio';

export type VercelArtifactKind =
  | 'vercel-json'
  | 'github-ci'
  | 'vercel-env-matrix'
  | 'ai-workflow';

export type DeployTargetEnv = 'preview' | 'production';

export interface VercelStudioSpec {
  artifactKind: VercelArtifactKind;
  targetEnv: DeployTargetEnv;
  dbDriver: DatabaseDriverMode;
  enableNxIgnore: boolean;
}

export const DEFAULT_VERCEL_SPEC: VercelStudioSpec = {
  artifactKind: 'vercel-json',
  targetEnv: 'preview',
  dbDriver: 'mock',
  enableNxIgnore: true,
};

export interface DeployReadinessInput {
  target: DeployTargetEnv;
  dbDriver: DatabaseDriverMode;
  ciPassing: boolean;
  geminiKeyServerOnly: boolean;
  supabaseFreeConfigured: boolean;
  rlsEnabled: boolean;
}

export interface DeployCheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface DeployReadinessResult {
  status: 'ready' | 'warning' | 'blocked';
  headline: string;
  summary: string;
  checks: DeployCheckItem[];
  officialUrl: string;
  officialLabel: string;
}

export function evaluateDeployReadiness(input: DeployReadinessInput): DeployReadinessResult {
  const needsSupabase = input.dbDriver === 'supabase';

  const checks: DeployCheckItem[] = [
    {
      id: 'ci',
      label: 'GitHub Actions CI (nx affected -t lint test build)',
      passed: input.ciPassing,
      detail: input.ciPassing
        ? 'Lint, unit test, marble test RxJS e contract test Zod superati.'
        : 'Esegui e correggi `npx nx affected -t lint test build` prima del deploy.',
    },
    {
      id: 'secrets',
      label: 'Segreti AI e DB confinati lato server',
      passed: input.geminiKeyServerOnly,
      detail: input.geminiKeyServerOnly
        ? 'GEMINI_API_KEY e chiavi server configurate esclusivamente nei Vercel Secrets.'
        : 'Critico: nessun segreto deve mai comparire nei file client Angular o nel repository Git.',
    },
    {
      id: 'database',
      label: needsSupabase
        ? 'Variabili Supabase Free (Pooler 6543 + API URL/Keys)'
        : 'Modalità Mock Zod (DB_DRIVER=mock)',
      passed: needsSupabase ? input.supabaseFreeConfigured : true,
      detail: needsSupabase
        ? input.supabaseFreeConfigured
          ? 'SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY e SUPABASE_DB_POOLER_URL presenti.'
          : 'Compila le 5 variabili Supabase Free nei Secrets Vercel o usa DB_DRIVER=mock finché il DB non è pronto.'
        : 'ZodMockLessonRepository attivo via DI: deploy funzionante senza database esterno.',
    },
    {
      id: 'rls',
      label: needsSupabase
        ? 'Row Level Security (RLS) attiva su PostgreSQL'
        : 'Contract Test Zod sostitutivi di RLS in locale/Preview',
      passed: needsSupabase ? input.rlsEnabled : true,
      detail: needsSupabase
        ? input.rlsEnabled
          ? 'Migrazioni SQL applicate e nessuna tabella pubblica "Unrestricted".'
          : 'Attiva ENABLE ROW LEVEL SECURITY e verifica le policy prima di esporre Supabase in produzione.'
        : 'Lo schema Zod valida tutti i payload del Mock in anteprima.',
    },
  ];

  if (!input.geminiKeyServerOnly) {
    return {
      status: 'blocked',
      headline: 'BLOCCATO: segreti esposti lato client',
      summary:
        'Non avviare il deploy finché GEMINI_API_KEY e SUPABASE_SERVICE_ROLE_KEY non sono salvate solo nei Secrets server-side di Vercel.',
      checks,
      officialUrl: 'https://vercel.com/docs/environment-variables',
      officialLabel: 'vercel.com/docs · Environment Variables',
    };
  }

  if (!input.ciPassing) {
    return {
      status: 'blocked',
      headline: 'BLOCCATO: pipeline CI GitHub Actions non verde',
      summary:
        'Proteggi il branch main: ogni Pull Request deve superare lint, unit test, marble test e contract test Zod prima del deploy su Vercel.',
      checks,
      officialUrl: 'https://docs.github.com/en/actions',
      officialLabel: 'docs.github.com · GitHub Actions',
    };
  }

  if (needsSupabase && (!input.supabaseFreeConfigured || !input.rlsEnabled)) {
    return {
      status: 'blocked',
      headline: 'BLOCCATO: configurazione Supabase Free incompleta',
      summary:
        'Con DB_DRIVER=supabase servono sia le variabili di connessione (Transaction Pooler 6543) sia le policy RLS attive. In alternativa imposta DB_DRIVER=mock finché non crei il database.',
      checks,
      officialUrl: 'https://supabase.com/docs/guides/database/connecting-to-postgres',
      officialLabel: 'supabase.com/docs · Connecting to Postgres',
    };
  }

  if (input.target === 'production' && input.dbDriver === 'mock') {
    return {
      status: 'warning',
      headline: 'DEPLOY CONSENTITO IN MODALITÀ DEMO (DB_DRIVER=mock)',
      summary:
        'L’app può già andare online su Vercel con ZodMockLessonRepository (dati in memoria). Appena creerai il DB Supabase Free, ti basterà aggiornare le variabili ambiente su Vercel impostando DB_DRIVER=supabase senza toccare il codice.',
      checks,
      officialUrl: 'https://vercel.com/docs/monorepos/nx',
      officialLabel: 'vercel.com/docs · Deploying Nx Monorepos',
    };
  }

  if (input.target === 'preview') {
    return {
      status: 'ready',
      headline: 'PRONTO PER VERCEL PREVIEW ENVIRONMENT',
      summary:
        input.dbDriver === 'mock'
          ? 'Preview isolata e istantanea per ogni Pull Request usando DB_DRIVER=mock e zero consumo del piano Free di Supabase.'
          : 'Preview pronta e collegata a Supabase con tutte le verifiche CI e sicurezza superate.',
      checks,
      officialUrl: 'https://vercel.com/docs/monorepos/nx',
      officialLabel: 'vercel.com/docs · Nx Monorepos on Vercel',
    };
  }

  return {
    status: 'ready',
    headline: 'PRONTO PER PRODUZIONE COMPLETA SU VERCEL',
    summary:
      'CI verde, segreti server-side protetti, Supabase Free con Transaction Pooler (6543) e RLS verificati: puoi pubblicare sul branch main.',
    checks,
    officialUrl: 'https://vercel.com/docs/monorepos/nx',
    officialLabel: 'vercel.com/docs · Production Deployments',
  };
}

export function buildVercelCliCommand(spec: VercelStudioSpec, repoSlug: string): string {
  if (spec.artifactKind === 'github-ci') {
    return [
      `# Simula esattamente la pipeline GitHub Actions in locale prima del push`,
      `DB_DRIVER=mock npx nx affected -t lint test build --base=origin/main`,
    ].join('\n');
  }
  if (spec.artifactKind === 'vercel-env-matrix') {
    return [
      `# Collega il repository ${repoSlug} a Vercel e configura le env per ambiente`,
      `npx vercel link`,
      `npx vercel env pull .env.vercel.local`,
    ].join('\n');
  }
  if (spec.artifactKind === 'ai-workflow') {
    return [
      `# Dopo ogni feature generata con Google AI Studio / Antigravity, verifica sempre:`,
      `DB_DRIVER=mock npx nx run-many -t lint test build`,
    ].join('\n');
  }
  return [
    `# Anteprima deploy monorepo Nx su Vercel (${spec.targetEnv})`,
    spec.targetEnv === 'production' ? `npx vercel --prod` : `npx vercel`,
  ].join('\n');
}

export function buildVercelArtifactCode(
  spec: VercelStudioSpec,
  rawScope: string,
  repoSlug: string,
): {filename: string; code: string} {
  const scope = sanitizeNxScope(rawScope);

  if (spec.artifactKind === 'vercel-json') {
    const config: Record<string, unknown> = {
      $schema: 'https://openapi.vercel.sh/vercel.json',
      framework: 'angular',
      installCommand: 'npm ci',
      buildCommand: 'npx nx build web --configuration=production',
      outputDirectory: 'dist/apps/web/browser',
      ...(spec.enableNxIgnore ? {ignoreCommand: 'npx nx-ignore web'} : {}),
      headers: [
        {
          source: '/(.*)',
          headers: [
            {key: 'X-Content-Type-Options', value: 'nosniff'},
            {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
          ],
        },
      ],
    };

    return {
      filename: 'vercel.json',
      code: JSON.stringify(config, null, 2),
    };
  }

  if (spec.artifactKind === 'github-ci') {
    return {
      filename: '.github/workflows/ci.yml',
      code: `name: CI Monorepo Nx (${repoSlug})

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  verify:
    runs-on: ubuntu-latest
    env:
      # In CI usa sempre ZodMockLessonRepository: test veloci, deterministici, zero DB esterni
      DB_DRIVER: mock
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Setup Node.js 22 LTS
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Verifica confini DDD, unit test, contract test Zod e build
        run: npx nx affected -t lint test build --base=origin/main --head=HEAD
`,
    };
  }

  if (spec.artifactKind === 'vercel-env-matrix') {
    return {
      filename: 'docs/vercel-env-checklist.md',
      code: `# Matrice Variabili Ambiente Vercel — ${repoSlug}

> Documentazione ufficiale: https://vercel.com/docs/environment-variables

| Variabile | Preview (PR) | Production (main) | Visibilità |
| :--- | :--- | :--- | :--- |
| \`DB_DRIVER\` | \`mock\` | \`${spec.dbDriver}\` | Server-only |
| \`GEMINI_API_KEY\` | Secret Vercel | Secret Vercel | **SOLO Server** (mai client Angular) |
| \`SUPABASE_URL\` | Opzionale | \`https://<ref>.supabase.co\` | Server / Client (pubblico) |
| \`SUPABASE_ANON_KEY\` | Opzionale | Chiave anon (con RLS attiva) | Server / Client (con RLS) |
| \`SUPABASE_SERVICE_ROLE_KEY\` | Non usata con mock | Secret Vercel | **SOLO Server NestJS** |
| \`SUPABASE_DB_POOLER_URL\` | Non usata con mock | Porta \`6543\` (Transaction Pooler) | **SOLO Server** |

## Passaggio finale da Mock a Supabase Free
1. Crea il progetto su Supabase (Piano Free, regione EU consigliata).
2. Applica le migrazioni SQL versionate con \`npx supabase link && npx supabase db push\`.
3. Imposta le 5 variabili Supabase e \`DB_DRIVER=supabase\` nei Settings di Vercel.
4. Riesegui il deploy su Vercel: nessuna modifica richiesta in \`@${scope}/domain\` o \`@${scope}/application\`.
`,
    };
  }

  return {
    filename: 'docs/ai-workflow-antigravity.md',
    code: `# Flusso di Sviluppo Quotidiano — Google AI Studio & Antigravity

> Riferimento ufficiale Gemini API: https://ai.google.dev/gemini-api/docs

## Ciclo ripetibile in 5 passi (alta velocità, zero debito tecnico)
1. **Contratto architetturale sempre aperto**: mantieni \`PROMPT.md\` aggiornato nella root del repository \`${repoSlug}\` come fonte di verità per Google AI Studio e Antigravity.
2. **Schema-First con Zod**: ogni nuova feature parte dallo schema in \`@${scope}/domain\` (tipi TypeScript derivati via \`z.infer<>\`) e dal relativo Port.
3. **Sviluppo offline con Mock DI**: lavora e prototipa velocemente con \`DB_DRIVER=mock\` (\`ZodMockLessonRepository\`), così non consumi connessioni o quota del DB Supabase Free.
4. **Generazione modulare CLI + AI**: genera componenti Angular standalone/OnPush e moduli NestJS con Nx CLI, affidando ad Antigravity/AI Studio il boilerplate e i test unitari/marble.
5. **Gate automatico prima del merge**: prima di ogni push su \`main\`, esegui:
   \`\`\`bash
   DB_DRIVER=mock npx nx affected -t lint test build --base=origin/main
   \`\`\`
   Quando la CI GitHub Actions è verde, Vercel pubblica automaticamente l'anteprima o la produzione.
`,
  };
}

export interface Passo8Step {
  id: string;
  number: string;
  title: string;
  description: string;
  command: string;
  verificationHint: string;
  officialUrl: string;
  officialLabel: string;
}

export function buildPasso8Steps(repoSlug: string): Passo8Step[] {
  return [
    {
      id: 'p8-step-1-github-ci',
      number: '01',
      title: 'Attiva la pipeline CI GitHub Actions con DB_DRIVER=mock',
      description: `Salva \`.github/workflows/ci.yml\` nel repository \`${repoSlug}\` così ogni Pull Request verifica automaticamente confini DDD Nx, unit test, marble test RxJS e contract test Zod senza database esterni.`,
      command: `mkdir -p .github/workflows\nDB_DRIVER=mock npx nx run-many -t lint test build`,
      verificationHint:
        'Su GitHub > Actions il workflow "CI Monorepo Nx" deve completarsi con spunta verde su ogni PR.',
      officialUrl: 'https://docs.github.com/en/actions',
      officialLabel: 'docs.github.com · GitHub Actions',
    },
    {
      id: 'p8-step-2-vercel-monorepo',
      number: '02',
      title: 'Collega il monorepo GitHub a Vercel con vercel.json e nx-ignore',
      description:
        'Importa il repository GitHub in Vercel, imposta il build command Nx (`npx nx build web --configuration=production`) e aggiungi `ignoreCommand: "npx nx-ignore web"` per evitare build inutili.',
      command: `npx vercel link\nnpx vercel`,
      verificationHint:
        'Vercel genera un URL di Preview funzionante per ogni branch e ridistribuisce solo quando l’app interessata cambia.',
      officialUrl: 'https://vercel.com/docs/monorepos/nx',
      officialLabel: 'vercel.com/docs · Deploying Nx Monorepos',
    },
    {
      id: 'p8-step-3-env-secrets',
      number: '03',
      title: 'Configura i Secrets Vercel e attiva Supabase Free quando pronto',
      description:
        'Imposta `GEMINI_API_KEY` (solo server) e `DB_DRIVER=mock` per le Preview. Quando creerai il tuo progetto Supabase Free, aggiungi le 5 variabili di connessione (incluso Pooler 6543) e passa a `DB_DRIVER=supabase` in Produzione.',
      command: `npx vercel env add GEMINI_API_KEY production\nnpx vercel env add DB_DRIVER production`,
      verificationHint:
        'Nessuna chiave segreta compare nei bundle browser; il passaggio da Mock a Supabase avviene solo cambiando le env.',
      officialUrl: 'https://vercel.com/docs/environment-variables',
      officialLabel: 'vercel.com/docs · Environment Variables',
    },
    {
      id: 'p8-step-4-ai-workflow',
      number: '04',
      title: 'Standardizza il flusso quotidiano con Google AI Studio e Antigravity',
      description:
        'Usa `PROMPT.md`, gli schemi Zod e le fonti ufficiali verificate come base per ogni nuova feature: prototipa e documenta nella palestra su Google AI Studio (`alai-arpas/alai-ang-type-nest`) e rilascia il codice applicativo nel monorepo dedicato `' +
        (repoSlug.trim() || 'alai-monorepo-app') +
        '` su Vercel.',
      command: `cd ${repoSlug.trim() || 'alai-monorepo-app'}\ngit status && git push origin main`,
      verificationHint:
        'Tutto il percorso in 8 passi è completo e replicabile sul monorepo dedicato mantenendo la palestra sempre pulita.',
      officialUrl: 'https://ai.google.dev/gemini-api/docs',
      officialLabel: 'ai.google.dev · Gemini API Docs',
    },
  ];
}

export function calculatePasso8Progress(
  completedIds: string[],
  steps: Passo8Step[],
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
