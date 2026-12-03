import {sanitizeNxScope} from './nxArchitecture';

export type SupabaseArtifactKind = 'sql-migration' | 'rls-policies' | 'repository-adapter' | 'env-template';

export interface SupabaseSpec {
  schemaName: string;
  regionHint: string;
  artifactKind: SupabaseArtifactKind;
  enableFallbackInMemory: boolean;
}

export type RlsActorRole = 'anon' | 'auth-owner' | 'auth-other' | 'service-role';
export type RlsTableName = 'lessons' | 'user_lesson_progress';
export type RlsOperation = 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE';

export interface RlsSimulationResult {
  allowed: boolean;
  verdictLabel: string;
  policyEvaluated: string;
  sqlCondition: string;
  explanation: string;
  officialUrl: string;
  officialLabel: string;
}

export interface Passo5Step {
  id: string;
  number: string;
  title: string;
  description: string;
  command: string;
  verificationHint: string;
  officialUrl: string;
  officialLabel: string;
}

export const DEFAULT_SUPABASE_SPEC: SupabaseSpec = {
  schemaName: 'public',
  regionHint: 'eu-central-1',
  artifactKind: 'env-template',
  enableFallbackInMemory: true,
};

export function sanitizeSqlIdentifier(raw: string, fallback: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/_{2,}/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!cleaned || /^[0-9]/.test(cleaned)) {
    return fallback;
  }
  return cleaned;
}

export function buildSupabaseCliCommand(spec: SupabaseSpec): string {
  switch (spec.artifactKind) {
    case 'env-template':
      return `# Copia il template senza mai committare il file .env reale
cp .env.example .env
# Quando crei il progetto Supabase Free, compila SUPABASE_URL, SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY`;
    case 'sql-migration':
      return `npx supabase init
npx supabase migration new init_learning_schema
# Quando collegherai il progetto remoto:
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push`;
    case 'rls-policies':
      return `npx supabase migration new enable_rls_policies
npx supabase db push`;
    case 'repository-adapter':
      return `npm install @supabase/supabase-js
npx nx test learning-infrastructure --watch=false`;
  }
}

export function buildSupabaseArtifactCode(
  spec: SupabaseSpec,
  rawScope: string,
): {filename: string; code: string} {
  const schema = sanitizeSqlIdentifier(spec.schemaName, 'public');
  const region = spec.regionHint.trim() || 'eu-central-1';
  const scope = sanitizeNxScope(rawScope);

  if (spec.artifactKind === 'env-template') {
    return {
      filename: '.env.example',
      code: `# =============================================================================
# SUPABASE — Piano Free (variabili predisposte, da compilare alla creazione del DB)
# Guida ufficiale: https://supabase.com/docs/guides/database/connecting-to-postgres
# =============================================================================

# 1. URL del progetto (Project Settings > API > Project URL)
SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"

# 2. Chiave pubblica anon (sicura solo con Row Level Security attiva)
SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"

# 3. Chiave privilegiata server-side (SOLO backend NestJS, MAI nel client Angular)
SUPABASE_SERVICE_ROLE_KEY="YOUR_SUPABASE_SERVICE_ROLE_KEY"

# 4. Transaction Pooler (porta 6543, consigliato su Vercel / runtime serverless)
SUPABASE_DB_POOLER_URL="postgresql://postgres.YOUR_PROJECT_REF:YOUR_DB_PASSWORD@aws-0-${region}.pooler.supabase.com:6543/postgres?pgbouncer=true"

# 5. Connessione diretta (porta 5432, solo per migrazioni CLI supabase db push)
SUPABASE_DB_DIRECT_URL="postgresql://postgres:YOUR_DB_PASSWORD@db.YOUR_PROJECT_REF.supabase.co:5432/postgres"
`,
    };
  }

  if (spec.artifactKind === 'sql-migration') {
    return {
      filename: 'supabase/migrations/20250101000000_init_learning_schema.sql',
      code: `-- Schema relazionale normalizzato per ArchStack Studio (PostgreSQL 15+ / Supabase Free)
create extension if not exists "pgcrypto";

create table if not exists ${schema}.learning_tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(trim(title)) >= 3),
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists ${schema}.lessons (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references ${schema}.learning_tracks(id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 3),
  official_url text not null check (official_url ~ '^https://'),
  technology text not null,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists ${schema}.user_lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  lesson_id uuid not null references ${schema}.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

-- Indici leggeri ottimizzati per il piano Free (500 MB)
create index if not exists idx_lessons_track_id on ${schema}.lessons(track_id);
create index if not exists idx_progress_user_id on ${schema}.user_lesson_progress(user_id);
`,
    };
  }

  if (spec.artifactKind === 'rls-policies') {
    return {
      filename: 'supabase/migrations/20250101000001_enable_rls_policies.sql',
      code: `-- Row Level Security (RLS) secondo https://supabase.com/docs/guides/database/postgres/row-level-security
alter table ${schema}.learning_tracks enable row level security;
alter table ${schema}.lessons enable row level security;
alter table ${schema}.user_lesson_progress enable row level security;

-- 1. Catalogo pubblico in sola lettura (solo lezioni pubblicate)
create policy "Public read published lessons"
  on ${schema}.lessons
  for select
  to anon, authenticated
  using (published = true);

-- 2. Progressi strettamente privati: ogni utente accede solo alle proprie righe
create policy "Users select own progress"
  on ${schema}.user_lesson_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users insert own progress"
  on ${schema}.user_lesson_progress
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users update own progress"
  on ${schema}.user_lesson_progress
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users delete own progress"
  on ${schema}.user_lesson_progress
  for delete
  to authenticated
  using (auth.uid() = user_id);
`,
    };
  }

  // repository-adapter
  const fallbackSnippet = spec.enableFallbackInMemory
    ? `
// Provider DI in learning.module.ts: usa InMemory finché SUPABASE_URL non è configurata
export function resolveLessonRepositoryProvider(inMemoryCtor: unknown) {
  const isConfigured =
    Boolean(process.env.SUPABASE_URL) &&
    !process.env.SUPABASE_URL?.includes('YOUR_PROJECT_REF') &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY) &&
    !process.env.SUPABASE_SERVICE_ROLE_KEY?.includes('YOUR_SUPABASE_SERVICE_ROLE_KEY');

  return isConfigured ? SupabaseLessonRepository : inMemoryCtor;
}
`
    : '';

  return {
    filename: 'libs/learning/infrastructure/src/lib/supabase-lesson.repository.ts',
    code: `import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { LessonEntity, LessonRepositoryPort } from '@${scope}/domain';

// Layer Infrastructure: implementa la porta del dominio senza cambiare Use Case né Controller
export class SupabaseLessonRepository implements LessonRepositoryPort {
  private readonly client: SupabaseClient;

  constructor() {
    const url = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) {
      throw new Error(
        'Configura SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY nelle variabili ambiente server.',
      );
    }
    this.client = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  async findAll(): Promise<LessonEntity[]> {
    const { data, error } = await this.client
      .from('lessons')
      .select('id, title, official_url, technology, created_at')
      .eq('published', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(\`Supabase findAll error: \${error.message}\`);

    return (data ?? []).map((row) => ({
      id: String(row.id),
      title: String(row.title),
      officialUrl: String(row.official_url),
      technology: String(row.technology),
      createdAt: String(row.created_at),
    }));
  }

  async save(entity: LessonEntity): Promise<LessonEntity> {
    const { data, error } = await this.client
      .from('lessons')
      .insert({
        id: entity.id,
        title: entity.title,
        official_url: entity.officialUrl,
        technology: entity.technology,
        published: true,
      })
      .select('id, title, official_url, technology, created_at')
      .single();

    if (error) throw new Error(\`Supabase save error: \${error.message}\`);

    return {
      id: String(data.id),
      title: String(data.title),
      officialUrl: String(data.official_url),
      technology: String(data.technology),
      createdAt: String(data.created_at),
    };
  }
}
${fallbackSnippet}`,
  };
}

export function simulateRlsAccess(
  actor: RlsActorRole,
  table: RlsTableName,
  operation: RlsOperation,
): RlsSimulationResult {
  const rlsDocUrl = 'https://supabase.com/docs/guides/database/postgres/row-level-security';
  const rlsDocLabel = 'supabase.com/docs · Row Level Security';

  if (actor === 'service-role') {
    return {
      allowed: true,
      verdictLabel: 'CONSENTITO (bypass RLS — solo backend NestJS)',
      policyEvaluated: 'Ruolo PostgreSQL service_role (BYPASSRLS)',
      sqlCondition: 'BYPASSRLS attivo: da usare esclusivamente lato server con SUPABASE_SERVICE_ROLE_KEY',
      explanation:
        'La chiave service_role ignora le policy RLS. Va tenuta solo nelle variabili ambiente del backend NestJS e mai inviata al browser Angular.',
      officialUrl: 'https://supabase.com/docs/guides/api/api-keys',
      officialLabel: 'supabase.com/docs · API Keys',
    };
  }

  if (table === 'lessons') {
    if (operation === 'SELECT') {
      return {
        allowed: true,
        verdictLabel: 'CONSENTITO (sola lettura su catalogo pubblico)',
        policyEvaluated: 'Policy "Public read published lessons" FOR SELECT',
        sqlCondition: 'USING (published = true)',
        explanation:
          'Sia gli utenti anonimi che quelli autenticati possono leggere solo le lezioni con published = true.',
        officialUrl: rlsDocUrl,
        officialLabel: rlsDocLabel,
      };
    }

    return {
      allowed: false,
      verdictLabel: `BLOCCATO da PostgreSQL RLS (${operation} negata)`,
      policyEvaluated: `Nessuna policy permissiva per ${operation} su lessons`,
      sqlCondition: 'DEFAULT DENY (RLS abilitata senza policy di scrittura client)',
      explanation:
        'Quando RLS è attiva e non esiste una policy per INSERT/UPDATE/DELETE, PostgreSQL nega di default qualsiasi modifica diretta dal client.',
      officialUrl: rlsDocUrl,
      officialLabel: rlsDocLabel,
    };
  }

  // table === 'user_lesson_progress' (target row belongs to user-andrea)
  if (actor === 'anon') {
    return {
      allowed: false,
      verdictLabel: 'BLOCCATO da PostgreSQL RLS (sessione anonima)',
      policyEvaluated: `Policy "Users ${operation.toLowerCase()} own progress" TO authenticated`,
      sqlCondition: 'auth.uid() IS NULL → condizione (auth.uid() = user_id) falsa',
      explanation:
        'Un utente non autenticato ha auth.uid() nullo e non rientra nel ruolo authenticated: non può leggere né modificare i progressi di nessuno.',
      officialUrl: rlsDocUrl,
      officialLabel: rlsDocLabel,
    };
  }

  if (actor === 'auth-other') {
    return {
      allowed: false,
      verdictLabel: 'BLOCCATO da PostgreSQL RLS (proprietario diverso)',
      policyEvaluated: `Policy "Users ${operation.toLowerCase()} own progress"`,
      sqlCondition: "auth.uid() ('user-marco') = user_id ('user-andrea') → FALSE",
      explanation:
        'Anche se Marco è autenticato, PostgreSQL filtra o blocca automaticamente la riga perché auth.uid() non coincide con user_id della riga.',
      officialUrl: rlsDocUrl,
      officialLabel: rlsDocLabel,
    };
  }

  // actor === 'auth-owner'
  const clause =
    operation === 'INSERT'
      ? "WITH CHECK (auth.uid() = user_id) → 'user-andrea' = 'user-andrea' (TRUE)"
      : operation === 'UPDATE'
        ? "USING & WITH CHECK (auth.uid() = user_id) → 'user-andrea' = 'user-andrea' (TRUE)"
        : "USING (auth.uid() = user_id) → 'user-andrea' = 'user-andrea' (TRUE)";

  return {
    allowed: true,
    verdictLabel: `CONSENTITO (proprietario autenticato · ${operation})`,
    policyEvaluated: `Policy "Users ${operation.toLowerCase()} own progress" TO authenticated`,
    sqlCondition: clause,
    explanation:
      'Andrea è autenticato e auth.uid() corrisponde esattamente al campo user_id della riga: PostgreSQL autorizza l’operazione in sicurezza.',
    officialUrl: rlsDocUrl,
    officialLabel: rlsDocLabel,
  };
}

export function buildPasso5Steps(rawScope: string, repoSlug: string): Passo5Step[] {
  const scope = sanitizeNxScope(rawScope);
  const slug = repoSlug.trim() || 'alai-ang-type-nest';

  return [
    {
      id: 'p5-step-1-env-vars',
      number: '01',
      title: 'Predisponi le variabili ambiente Supabase Free (.env.example → .env)',
      description:
        'Nel repository `' +
        slug +
        '` le variabili `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` e `SUPABASE_DB_POOLER_URL` sono già definite come segnaposto in `.env.example`. Quando creerai il DB Free, compilerai solo il `.env` locale (ignorato da Git) o i Secrets di Vercel.',
      command: `cp .env.example .env
# Verifica che .env sia in .gitignore prima di qualsiasi commit
git check-ignore -v .env`,
      verificationHint:
        '`git check-ignore -v .env` deve confermare che `.env` non verrà mai caricato su GitHub.',
      officialUrl: 'https://supabase.com/docs/guides/database/connecting-to-postgres',
      officialLabel: 'supabase.com/docs · Connecting to Postgres',
    },
    {
      id: 'p5-step-2-sql-migrations',
      number: '02',
      title: 'Versiona lo schema relazionale normalizzato in supabase/migrations/',
      description:
        'Salva le migrazioni SQL (`learning_tracks`, `lessons`, `user_lesson_progress`) nel repository così potrai applicarle con un solo comando appena il progetto Supabase Free sarà attivo.',
      command: `npx supabase init
npx supabase migration new init_learning_schema
# Quando avrai il Project Ref del piano Free:
# npx supabase link --project-ref YOUR_PROJECT_REF && npx supabase db push`,
      verificationHint:
        'Controlla che la cartella `supabase/migrations/` contenga i file SQL con chiavi esterne, vincoli `CHECK` e indici.',
      officialUrl: 'https://supabase.com/docs/guides/local-development/overview',
      officialLabel: 'supabase.com/docs · CLI & Migrations',
    },
    {
      id: 'p5-step-3-rls-policies',
      number: '03',
      title: 'Attiva Row Level Security (RLS) su tutte le tabelle pubbliche',
      description:
        'Abilita `ENABLE ROW LEVEL SECURITY` e definisci policy esplicite `SELECT` pubblico su `lessons` e `auth.uid() = user_id` su `user_lesson_progress`.',
      command: `npx supabase migration new enable_rls_policies
# Dopo il link del DB Free: npx supabase db push`,
      verificationHint:
        'Nel dashboard Supabase (Authentication > Policies) nessuna tabella esposta deve risultare "Unrestricted".',
      officialUrl: 'https://supabase.com/docs/guides/database/postgres/row-level-security',
      officialLabel: 'supabase.com/docs · Row Level Security',
    },
    {
      id: 'p5-step-4-adapter-fallback',
      number: '04',
      title: 'Collega SupabaseLessonRepository in @' + scope + '/infrastructure con fallback sicuro',
      description:
        'Implementa `LessonRepositoryPort` usando `@supabase/supabase-js` e mantieni il fallback automatico su `InMemoryLessonRepository` finché non inserirai le chiavi reali del piano Free.',
      command: `npm install @supabase/supabase-js
npx nx run-many -t lint test build`,
      verificationHint:
        'L’app compila e supera tutti i test anche senza DB attivo; inserendo le variabili reali si collega subito a Supabase senza cambiare codice.',
      officialUrl: 'https://supabase.com/docs/reference/javascript/introduction',
      officialLabel: 'supabase.com/docs · JS Client',
    },
  ];
}

export function calculatePasso5Progress(
  completedIds: string[],
  steps: Passo5Step[],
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
