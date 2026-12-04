import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ZOD_MOCK_SPEC,
  INITIAL_SEED_LESSONS,
  SupabasePreviewLessonRepository,
  ZodMockLessonRepository,
  buildPasso6Steps,
  buildZodCliCommand,
  buildZodMockArtifactCode,
  calculatePasso6Progress,
  createLessonCatalogUseCase,
  type DatabaseDriverMode,
  type LessonRepositoryPort,
} from './zodMockStudio';
import {OFFICIAL_SOURCES, isOfficialUrl} from './repoBlueprint';

test('Zod is included in OFFICIAL_SOURCES and passes official URL guard', () => {
  const zodSource = OFFICIAL_SOURCES.find((item) => item.id === 'zod');
  assert.ok(zodSource, 'Expected Zod to be registered in OFFICIAL_SOURCES');
  assert.equal(zodSource.url, 'https://zod.dev');
  assert.equal(isOfficialUrl('https://zod.dev/basics'), true);
});

function verifyRepositoryContract(label: string, factory: () => LessonRepositoryPort) {
  test(`Clean Architecture Contract Test (${label}): create, validate, deduplicate, remove, reset`, () => {
    const repo = factory();
    const initialCount = repo.findAll().length;
    assert.equal(initialCount, INITIAL_SEED_LESSONS.length);

    // 1. Valid payload succeeds via Zod schema
    const created = repo.create({
      slug: 'zod-di-swappable-db',
      title: 'Sostituire Supabase con Mock Zod via Dependency Injection',
      stack: 'zod',
      level: 'intermedio',
      officialUrl: 'https://zod.dev',
      published: true,
    });
    assert.equal(created.ok, true);
    if (created.ok) {
      assert.equal(created.data.slug, 'zod-di-swappable-db');
      assert.equal(repo.findAll().length, initialCount + 1);
      assert.ok(repo.findById(created.data.id));
    }

    // 2. Duplicate slug rejected deterministically
    const duplicate = repo.create({
      slug: 'zod-di-swappable-db',
      title: 'Titolo duplicato ma valido',
      stack: 'zod',
      level: 'base',
      officialUrl: 'https://zod.dev',
      published: true,
    });
    assert.equal(duplicate.ok, false);
    if (!duplicate.ok) {
      assert.equal(duplicate.issues[0].field, 'slug');
    }

    // 3. Invalid slug & unofficial URL rejected by Zod schema
    const invalid = repo.create({
      slug: 'Slug Non Valido!',
      title: 'abc',
      stack: 'zod',
      level: 'base',
      officialUrl: 'https://medium.com/unofficial-post',
      published: true,
    });
    assert.equal(invalid.ok, false);
    if (!invalid.ok) {
      const fields = invalid.issues.map((i) => i.field);
      assert.ok(fields.includes('slug'));
      assert.ok(fields.includes('title'));
      assert.ok(fields.includes('officialUrl'));
    }

    // 4. Remove & Reset restore deterministic test state
    if (created.ok) {
      assert.equal(repo.remove(created.data.id), true);
      assert.equal(repo.findAll().length, initialCount);
    }
    repo.reset();
    assert.equal(repo.findAll().length, INITIAL_SEED_LESSONS.length);
  });
}

verifyRepositoryContract('ZodMockLessonRepository', () => new ZodMockLessonRepository());
verifyRepositoryContract(
  'SupabasePreviewLessonRepository',
  () => new SupabasePreviewLessonRepository(),
);

test('LessonCatalogUseCase swaps database driver via DI without changing business logic', () => {
  const drivers: DatabaseDriverMode[] = ['mock', 'supabase'];

  for (const driver of drivers) {
    const useCase = createLessonCatalogUseCase(driver);
    assert.equal(useCase.getAdapterInfo().driver, driver);

    const res = useCase.registerLesson({
      slug: `clean-arch-${driver}`,
      title: `Lezione verificata su driver ${driver}`,
      stack: 'nestjs',
      level: 'avanzato',
      officialUrl: 'https://docs.nestjs.com/fundamentals/custom-providers',
      published: true,
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      if (driver === 'mock') {
        assert.match(res.data.id, /^mock-/);
      } else {
        assert.match(res.data.id, /^pg-/);
      }
    }
  }
});

test('buildZodMockArtifactCode generates all 4 monorepo files with Zod, DI token, and contract tests', () => {
  const schema = buildZodMockArtifactCode(
    {...DEFAULT_ZOD_MOCK_SPEC, artifactKind: 'zod-schema'},
    'alai',
  );
  assert.equal(schema.filename, 'libs/shared/domain/src/lib/schemas/lesson.schema.ts');
  assert.match(schema.code, /import \{ z \} from 'zod'/);
  assert.match(schema.code, /z\.infer<typeof LessonEntitySchema>/);
  assert.match(schema.code, /'zod\.dev'/);

  const mockRepo = buildZodMockArtifactCode(
    {...DEFAULT_ZOD_MOCK_SPEC, artifactKind: 'mock-repository'},
    'alai',
  );
  assert.match(mockRepo.code, /implements LessonRepositoryPort/);
  assert.match(mockRepo.code, /CreateLessonSchema\.safeParse/);
  assert.doesNotMatch(mockRepo.code, /@supabase\/supabase-js/);

  const diModule = buildZodMockArtifactCode(
    {...DEFAULT_ZOD_MOCK_SPEC, artifactKind: 'di-module', defaultDriver: 'mock'},
    'alai',
  );
  assert.match(diModule.code, /LESSON_REPOSITORY_PORT/);
  assert.match(diModule.code, /useFactory/);
  assert.match(diModule.code, /process\.env\.DB_DRIVER/);
  assert.match(diModule.code, /ZodMockLessonRepository/);
  assert.match(diModule.code, /SupabaseLessonRepository/);

  const contractTest = buildZodMockArtifactCode(
    {...DEFAULT_ZOD_MOCK_SPEC, artifactKind: 'contract-test'},
    'alai',
  );
  assert.match(contractTest.code, /runLessonRepositoryContractTests/);

  const cmd = buildZodCliCommand(DEFAULT_ZOD_MOCK_SPEC, 'alai');
  assert.match(cmd, /npm install zod/);
});

test('buildPasso6Steps returns 4 official-sourced steps and accurate progress', () => {
  const steps = buildPasso6Steps('alai', 'alai-ang-type-nest');
  assert.equal(steps.length, 4);
  for (const step of steps) {
    assert.equal(isOfficialUrl(step.officialUrl), true, `Invalid official URL: ${step.officialUrl}`);
  }

  const progress = calculatePasso6Progress(['p6-step-1-zod-schema', 'p6-step-3-di-provider'], steps);
  assert.equal(progress.completedCount, 2);
  assert.equal(progress.totalCount, 4);
  assert.equal(progress.percentage, 50);
  assert.equal(progress.allDone, false);
});
