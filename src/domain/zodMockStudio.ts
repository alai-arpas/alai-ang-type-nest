import {z} from 'zod';
import {sanitizeNxScope} from './nxArchitecture';
import {isOfficialUrl} from './repoBlueprint';

export const LessonStackEnum = z.enum([
  'angular',
  'nestjs',
  'supabase',
  'nx',
  'rxjs',
  'zod',
]);

export const LessonLevelEnum = z.enum(['base', 'intermedio', 'avanzato']);

export const LessonEntitySchema = z.object({
  id: z.string().min(1, 'ID obbligatorio'),
  slug: z
    .string()
    .trim()
    .min(3, 'Lo slug deve avere almeno 3 caratteri')
    .max(64, 'Lo slug non può superare 64 caratteri')
    .regex(/^[a-z0-9-]+$/, 'Usa solo lettere minuscole, numeri e trattini (es. zod-mock-di)'),
  title: z
    .string()
    .trim()
    .min(5, 'Il titolo deve avere almeno 5 caratteri')
    .max(120, 'Il titolo non può superare 120 caratteri'),
  stack: LessonStackEnum,
  level: LessonLevelEnum,
  officialUrl: z
    .string()
    .trim()
    .url('Inserisci un URL HTTPS valido')
    .refine(
      (value) => isOfficialUrl(value),
      'Consentite solo fonti ufficiali verificate (es. angular.dev, docs.nestjs.com, supabase.com, zod.dev)',
    ),
  published: z.boolean().default(true),
  createdAt: z.string().min(1),
});

export const CreateLessonInputSchema = LessonEntitySchema.omit({
  id: true,
  createdAt: true,
});

export type LessonStack = z.infer<typeof LessonStackEnum>;
export type LessonLevel = z.infer<typeof LessonLevelEnum>;
export type LessonEntity = z.infer<typeof LessonEntitySchema>;
export type CreateLessonInput = z.infer<typeof CreateLessonInputSchema>;

export interface ZodValidationIssue {
  field: string;
  message: string;
}

export type RepositoryMutationResult<T> =
  | {ok: true; data: T}
  | {ok: false; issues: ZodValidationIssue[]};

export type DatabaseDriverMode = 'mock' | 'supabase';

/**
 * Clean Architecture Port (Domain Layer).
 * Nessuna dipendenza da Supabase, PostgreSQL o NestJS:
 * qualsiasi adapter (ZodMock o Supabase) deve rispettare esattamente questo contratto.
 */
export interface LessonRepositoryPort {
  readonly driver: DatabaseDriverMode;
  readonly adapterLabel: string;
  readonly persistenceNote: string;
  findAll(): LessonEntity[];
  findById(id: string): LessonEntity | undefined;
  create(rawInput: unknown): RepositoryMutationResult<LessonEntity>;
  remove(id: string): boolean;
  reset(): void;
}

export const INITIAL_SEED_LESSONS: LessonEntity[] = [
  LessonEntitySchema.parse({
    id: 'lesson-01',
    slug: 'angular-signals-vs-rxjs',
    title: 'Angular Signals di default e RxJS per stream asincroni',
    stack: 'angular',
    level: 'intermedio',
    officialUrl: 'https://angular.dev/guide/signals',
    published: true,
    createdAt: '2026-01-10T09:00:00.000Z',
  }),
  LessonEntitySchema.parse({
    id: 'lesson-02',
    slug: 'nestjs-custom-providers-di',
    title: 'Custom Providers e Dependency Injection in NestJS',
    stack: 'nestjs',
    level: 'intermedio',
    officialUrl: 'https://docs.nestjs.com/fundamentals/custom-providers',
    published: true,
    createdAt: '2026-01-12T10:30:00.000Z',
  }),
  LessonEntitySchema.parse({
    id: 'lesson-03',
    slug: 'zod-schema-first-validation',
    title: 'Contratti runtime type-safe con Zod in Clean Architecture',
    stack: 'zod',
    level: 'base',
    officialUrl: 'https://zod.dev',
    published: true,
    createdAt: '2026-01-14T14:15:00.000Z',
  }),
];

function formatZodIssues(error: z.ZodError): ZodValidationIssue[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : 'payload',
    message: issue.message,
  }));
}

/**
 * Adapter 1 (Infrastructure): Mock sostitutivo di Supabase validato da Zod.
 * Ideale per sviluppo locale senza DB attivo e per unit/integration test deterministici.
 */
export class ZodMockLessonRepository implements LessonRepositoryPort {
  readonly driver: DatabaseDriverMode = 'mock';
  readonly adapterLabel = 'ZodMockLessonRepository';
  readonly persistenceNote =
    'In-memory deterministico validato da Zod · zero rete, ideale per sviluppo offline e unit test.';

  private records: LessonEntity[];
  private sequence: number;
  private readonly initialSeed: LessonEntity[];
  private readonly idPrefix: string;

  constructor(seed: LessonEntity[] = INITIAL_SEED_LESSONS, idPrefix = 'mock') {
    this.idPrefix = idPrefix;
    this.initialSeed = seed.map((item) => LessonEntitySchema.parse(item));
    this.records = this.initialSeed.map((item) => ({...item}));
    this.sequence = this.records.length + 1;
  }

  findAll(): LessonEntity[] {
    return this.records.map((item) => ({...item}));
  }

  findById(id: string): LessonEntity | undefined {
    const found = this.records.find((item) => item.id === id);
    return found ? {...found} : undefined;
  }

  create(rawInput: unknown): RepositoryMutationResult<LessonEntity> {
    const parsed = CreateLessonInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {ok: false, issues: formatZodIssues(parsed.error)};
    }

    const duplicate = this.records.some((item) => item.slug === parsed.data.slug);
    if (duplicate) {
      return {
        ok: false,
        issues: [
          {
            field: 'slug',
            message: `Esiste già una lezione con slug "${parsed.data.slug}" (vincolo UNIQUE simulato).`,
          },
        ],
      };
    }

    const entity = LessonEntitySchema.parse({
      ...parsed.data,
      id: `${this.idPrefix}-${String(this.sequence).padStart(2, '0')}`,
      createdAt: new Date(Date.UTC(2026, 0, 15 + this.sequence)).toISOString(),
    });
    this.sequence += 1;
    this.records = [entity, ...this.records];
    return {ok: true, data: {...entity}};
  }

  remove(id: string): boolean {
    const before = this.records.length;
    this.records = this.records.filter((item) => item.id !== id);
    return this.records.length < before;
  }

  reset(): void {
    this.records = this.initialSeed.map((item) => ({...item}));
    this.sequence = this.records.length + 1;
  }
}

/**
 * Adapter 2 (Infrastructure): Simulazione del driver Supabase conforme allo stesso Port.
 * Mostra come il Use Case applicativo non cambi una riga quando il container DI scambia il driver.
 */
export class SupabasePreviewLessonRepository implements LessonRepositoryPort {
  readonly driver: DatabaseDriverMode = 'supabase';
  readonly adapterLabel = 'SupabaseLessonRepository (via DI)';
  readonly persistenceNote =
    'Contratto identico al Mock: valida con Zod prima della query PostgreSQL e usa le env di Supabase Free quando attive.';

  private readonly delegate: ZodMockLessonRepository;

  constructor(seed: LessonEntity[] = INITIAL_SEED_LESSONS) {
    this.delegate = new ZodMockLessonRepository(seed, 'pg');
  }

  findAll(): LessonEntity[] {
    return this.delegate.findAll();
  }

  findById(id: string): LessonEntity | undefined {
    return this.delegate.findById(id);
  }

  create(rawInput: unknown): RepositoryMutationResult<LessonEntity> {
    return this.delegate.create(rawInput);
  }

  remove(id: string): boolean {
    return this.delegate.remove(id);
  }

  reset(): void {
    this.delegate.reset();
  }
}

/**
 * Application Layer Use Case: dipende ESCLUSIVAMENTE dall'interfaccia LessonRepositoryPort.
 * Riceve l'implementazione via Constructor Dependency Injection.
 */
export class LessonCatalogUseCase {
  constructor(private readonly repository: LessonRepositoryPort) {}

  getAdapterInfo(): {
    driver: DatabaseDriverMode;
    adapterLabel: string;
    persistenceNote: string;
  } {
    return {
      driver: this.repository.driver,
      adapterLabel: this.repository.adapterLabel,
      persistenceNote: this.repository.persistenceNote,
    };
  }

  listLessons(): LessonEntity[] {
    return this.repository.findAll();
  }

  registerLesson(input: unknown): RepositoryMutationResult<LessonEntity> {
    return this.repository.create(input);
  }

  deleteLesson(id: string): boolean {
    return this.repository.remove(id);
  }

  resetCatalog(): void {
    this.repository.reset();
  }
}

/**
 * Composition Root / DI Factory: unico punto che conosce gli adapter concreti.
 */
export function createLessonCatalogUseCase(
  driver: DatabaseDriverMode,
  seed: LessonEntity[] = INITIAL_SEED_LESSONS,
): LessonCatalogUseCase {
  const repository: LessonRepositoryPort =
    driver === 'supabase'
      ? new SupabasePreviewLessonRepository(seed)
      : new ZodMockLessonRepository(seed);
  return new LessonCatalogUseCase(repository);
}

// ============================================================================
// Generatore Artefatti Monorepo Nx (Passo 6)
// ============================================================================

export type ZodMockArtifactKind =
  | 'zod-schema'
  | 'mock-repository'
  | 'di-module'
  | 'contract-test';

export interface ZodMockSpec {
  artifactKind: ZodMockArtifactKind;
  defaultDriver: DatabaseDriverMode;
  enforceOfficialUrls: boolean;
}

export const DEFAULT_ZOD_MOCK_SPEC: ZodMockSpec = {
  artifactKind: 'zod-schema',
  defaultDriver: 'mock',
  enforceOfficialUrls: true,
};

export interface Passo6Step {
  id: string;
  number: string;
  title: string;
  description: string;
  command: string;
  verificationHint: string;
  officialUrl: string;
  officialLabel: string;
}

export function buildZodCliCommand(spec: ZodMockSpec, rawScope: string): string {
  const scope = sanitizeNxScope(rawScope);
  if (spec.artifactKind === 'zod-schema') {
    return [
      `# Installa Zod nel monorepo come dipendenza condivisa per Domain e API`,
      `npm install zod`,
      `# Verifica il type-checking strict sulla libreria @${scope}/domain`,
      `npx nx test domain`,
    ].join('\n');
  }
  if (spec.artifactKind === 'mock-repository') {
    return [
      `# Avvia l'API NestJS usando il Mock validato da Zod senza alcun DB esterno`,
      `DB_DRIVER=mock npx nx serve api`,
    ].join('\n');
  }
  if (spec.artifactKind === 'di-module') {
    return [
      `# Scambia l'adapter DB cambiando una sola variabile ambiente (zero modifiche al codice)`,
      `DB_DRIVER=${spec.defaultDriver} npx nx serve api`,
    ].join('\n');
  }
  return [
    `# Esegui la suite Contract Test contro ZodMockLessonRepository (e poi contro Supabase)`,
    `DB_DRIVER=mock npx nx test infrastructure`,
  ].join('\n');
}

export function buildZodMockArtifactCode(
  spec: ZodMockSpec,
  rawScope: string,
): {filename: string; code: string} {
  const scope = sanitizeNxScope(rawScope);

  if (spec.artifactKind === 'zod-schema') {
    const urlGuard = spec.enforceOfficialUrls
      ? `  officialUrl: z\n    .string()\n    .url('URL non valido')\n    .refine(\n      (url) => ALLOWED_OFFICIAL_HOSTS.includes(new URL(url).hostname),\n      'Sono ammesse solo fonti ufficiali verificate'\n    ),`
      : `  officialUrl: z.string().url('URL non valido'),`;

    return {
      filename: 'libs/shared/domain/src/lib/schemas/lesson.schema.ts',
      code: `import { z } from 'zod';

const ALLOWED_OFFICIAL_HOSTS = [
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

export const LessonStackSchema = z.enum([
  'angular',
  'nestjs',
  'supabase',
  'nx',
  'rxjs',
  'zod',
]);

export const LessonEntitySchema = z.object({
  id: z.string().min(1),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(64)
    .regex(/^[a-z0-9-]+$/, 'Usa solo kebab-case (a-z, 0-9, -)'),
  title: z.string().trim().min(5).max(120),
  stack: LessonStackSchema,
  level: z.enum(['base', 'intermedio', 'avanzato']),
${urlGuard}
  published: z.boolean().default(true),
  createdAt: z.string().datetime(),
});

export const CreateLessonSchema = LessonEntitySchema.omit({
  id: true,
  createdAt: true,
});

// Single Source of Truth: tipi TypeScript derivati dallo schema Zod
export type LessonEntity = z.infer<typeof LessonEntitySchema>;
export type CreateLessonDto = z.infer<typeof CreateLessonSchema>;
`,
    };
  }

  if (spec.artifactKind === 'mock-repository') {
    return {
      filename: 'libs/learning/infrastructure/src/lib/zod-mock-lesson.repository.ts',
      code: `import { randomUUID } from 'node:crypto';
import {
  CreateLessonSchema,
  LessonEntitySchema,
  type LessonEntity,
  type LessonRepositoryPort,
} from '@${scope}/domain';

export class ZodValidationDomainError extends Error {
  constructor(public readonly issues: Array<{ path: string; message: string }>) {
    super('Validazione schema Zod fallita');
    this.name = 'ZodValidationDomainError';
  }
}

/**
 * Implementazione sostitutiva di SupabaseLessonRepository.
 * Usa Zod per validare ogni scrittura/seed esattamente come vincoli SQL + DTO.
 */
export class ZodMockLessonRepository implements LessonRepositoryPort {
  private readonly store = new Map<string, LessonEntity>();

  constructor(initialSeed: LessonEntity[] = []) {
    for (const item of initialSeed) {
      const valid = LessonEntitySchema.parse(item);
      this.store.set(valid.id, valid);
    }
  }

  async findAll(): Promise<LessonEntity[]> {
    return Array.from(this.store.values()).map((row) => ({ ...row }));
  }

  async findBySlug(slug: string): Promise<LessonEntity | null> {
    for (const row of this.store.values()) {
      if (row.slug === slug) return { ...row };
    }
    return null;
  }

  async create(rawInput: unknown): Promise<LessonEntity> {
    const parsed = CreateLessonSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ZodValidationDomainError(
        parsed.error.issues.map((i) => ({
          path: i.path.join('.') || 'payload',
          message: i.message,
        }))
      );
    }

    const exists = await this.findBySlug(parsed.data.slug);
    if (exists) {
      throw new ZodValidationDomainError([
        { path: 'slug', message: \`Slug duplicato: \${parsed.data.slug}\` },
      ]);
    }

    const entity = LessonEntitySchema.parse({
      ...parsed.data,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    });
    this.store.set(entity.id, entity);
    return { ...entity };
  }

  async clear(): Promise<void> {
    this.store.clear();
  }
}
`,
    };
  }

  if (spec.artifactKind === 'di-module') {
    return {
      filename: 'apps/api/src/app/learning/database.module.ts',
      code: `import { Module } from '@nestjs/common';
import { LESSON_REPOSITORY_PORT, type LessonRepositoryPort } from '@${scope}/domain';
import {
  SupabaseLessonRepository,
  ZodMockLessonRepository,
} from '@${scope}/infrastructure';

/**
 * Clean Architecture Composition Root (NestJS Custom Provider).
 * La scelta del database avviene tramite DB_DRIVER (default: "${spec.defaultDriver}").
 * Domain e Use Cases non conoscono mai l'implementazione concreta.
 */
@Module({
  providers: [
    {
      provide: LESSON_REPOSITORY_PORT,
      useFactory: (): LessonRepositoryPort => {
        const driver = (process.env.DB_DRIVER ?? '${spec.defaultDriver}').toLowerCase();
        const url = process.env.SUPABASE_URL;
        const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (driver === 'supabase' && url && key && !url.includes('YOUR_PROJECT_REF')) {
          return new SupabaseLessonRepository(url, key);
        }

        // Sostituzione trasparente: test locali, CI e sviluppo prima del DB Free
        return new ZodMockLessonRepository();
      },
    },
  ],
  exports: [LESSON_REPOSITORY_PORT],
})
export class DatabaseModule {}
`,
    };
  }

  return {
    filename: 'libs/learning/infrastructure/src/lib/lesson-repository.contract.spec.ts',
    code: `import { describe, it, expect, beforeEach } from 'vitest';
import type { LessonRepositoryPort } from '@${scope}/domain';
import { ZodMockLessonRepository } from './zod-mock-lesson.repository';

/**
 * Contract Test Suite condivisa (Clean Architecture):
 * la stessa suite verifica ZodMockLessonRepository oggi e SupabaseLessonRepository domani.
 */
export function runLessonRepositoryContractTests(
  label: string,
  createRepo: () => LessonRepositoryPort
) {
  describe(\`LessonRepositoryPort Contract — \${label}\`, () => {
    let repo: LessonRepositoryPort;

    beforeEach(() => {
      repo = createRepo();
    });

    it('crea e restituisce una lezione conforme allo schema Zod', async () => {
      const created = await repo.create({
        slug: 'zod-clean-arch',
        title: 'Validazione Zod e Dependency Injection',
        stack: 'zod',
        level: 'intermedio',
        officialUrl: 'https://zod.dev',
        published: true,
      });

      const list = await repo.findAll();
      expect(created.id).toBeTruthy();
      expect(list.some((item) => item.slug === 'zod-clean-arch')).toBe(true);
    });

    it('rifiuta URL non ufficiali o slug non validi prima della persistenza', async () => {
      await expect(
        repo.create({
          slug: 'Slug Non Valido!',
          title: 'Test',
          stack: 'zod',
          level: 'base',
          officialUrl: 'https://blog-non-ufficiale.example.com',
          published: true,
        })
      ).rejects.toThrow();
    });
  });
}

runLessonRepositoryContractTests(
  'ZodMockLessonRepository (DB_DRIVER=mock)',
  () => new ZodMockLessonRepository()
);
`,
  };
}

export function buildPasso6Steps(rawScope: string, repoSlug: string): Passo6Step[] {
  const scope = sanitizeNxScope(rawScope);
  return [
    {
      id: 'p6-step-1-zod-schema',
      number: '01',
      title: `Installa Zod e definisci gli schemi condivisi in @${scope}/domain`,
      description: `Aggiungi Zod come fonte unica di verità per validazione runtime e tipi TypeScript (\`z.infer<>\`) nel repository \`${repoSlug}\`, così frontend Angular, API NestJS e mock condividono lo stesso contratto.`,
      command: `npm install zod\nnpx nx test domain`,
      verificationHint:
        'Lo schema `LessonEntitySchema` deve esportare i tipi TypeScript con `z.infer` senza duplicare interfacce manuali.',
      officialUrl: 'https://zod.dev',
      officialLabel: 'zod.dev · Documentation',
    },
    {
      id: 'p6-step-2-mock-repo',
      number: '02',
      title: `Implementa ZodMockLessonRepository in @${scope}/infrastructure`,
      description:
        'Crea l’adapter in memoria che implementa `LessonRepositoryPort`, valida ogni payload con `safeParse()`, applica il vincolo `UNIQUE` sullo slug e consente reset immediato tra un test e l’altro.',
      command: `npx nx g @nx/js:file libs/learning/infrastructure/src/lib/zod-mock-lesson.repository.ts\nnpx nx lint infrastructure`,
      verificationHint:
        'Verifica che `ZodMockLessonRepository` implementi tutti i metodi di `LessonRepositoryPort` senza importare `@supabase/supabase-js`.',
      officialUrl: 'https://zod.dev/basics',
      officialLabel: 'zod.dev · Basic usage & safeParse',
    },
    {
      id: 'p6-step-3-di-provider',
      number: '03',
      title: 'Configura il Custom Provider DI NestJS pilotato da DB_DRIVER',
      description:
        'Registra `LESSON_REPOSITORY_PORT` con `useFactory` in `DatabaseModule`: con `DB_DRIVER=mock` usa `ZodMockLessonRepository`, con `DB_DRIVER=supabase` inietta `SupabaseLessonRepository` senza toccare alcun Use Case.',
      command: `DB_DRIVER=mock npx nx serve api\n# Quando il DB Supabase Free sarà attivo:\n# DB_DRIVER=supabase npx nx serve api`,
      verificationHint:
        'Cambiando solo `DB_DRIVER` nel `.env`, controller e use case continuano a funzionare senza alcuna modifica al codice.',
      officialUrl: 'https://docs.nestjs.com/fundamentals/custom-providers',
      officialLabel: 'docs.nestjs.com · Custom Providers DI',
    },
    {
      id: 'p6-step-4-contract-tests',
      number: '04',
      title: 'Esegui i Contract Test condivisi per garantire sostituibilità del DB',
      description:
        'Scrivi una suite di test contro il Port (`LessonRepositoryPort`): oggi gira in pochi millisecondi su `ZodMockLessonRepository`, domani verificherà esattamente lo stesso comportamento su Supabase PostgreSQL.',
      command: `DB_DRIVER=mock npx nx run-many -t lint test build`,
      verificationHint:
        'Tutti i test di contratto devono passare in locale e in CI senza dipendere da rete o database esterni.',
      officialUrl: 'https://docs.nestjs.com/fundamentals/testing',
      officialLabel: 'docs.nestjs.com · Testing & DI Overrides',
    },
  ];
}

export function calculatePasso6Progress(
  completedIds: string[],
  steps: Passo6Step[],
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
