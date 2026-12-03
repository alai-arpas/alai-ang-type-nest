import assert from 'node:assert/strict';
import test from 'node:test';
import {isOfficialUrl} from './repoBlueprint';
import {
  DEFAULT_SUPABASE_SPEC,
  buildPasso5Steps,
  buildSupabaseArtifactCode,
  buildSupabaseCliCommand,
  calculatePasso5Progress,
  sanitizeSqlIdentifier,
  simulateRlsAccess,
} from './supabaseStudio';

test('sanitizeSqlIdentifier protects SQL schema names from invalid characters', () => {
  assert.equal(sanitizeSqlIdentifier('Public Schema!', 'public'), 'public_schema');
  assert.equal(sanitizeSqlIdentifier('123invalid', 'public'), 'public');
  assert.equal(sanitizeSqlIdentifier('   ', 'public'), 'public');
});

test('buildSupabaseArtifactCode generates Free-tier env placeholders, SQL migrations, RLS policies, and DI adapter with fallback', () => {
  const envTemplate = buildSupabaseArtifactCode(
    {...DEFAULT_SUPABASE_SPEC, artifactKind: 'env-template', regionHint: 'eu-west-1'},
    'alai',
  );
  assert.equal(envTemplate.filename, '.env.example');
  assert.match(envTemplate.code, /SUPABASE_URL=/);
  assert.match(envTemplate.code, /SUPABASE_ANON_KEY=/);
  assert.match(envTemplate.code, /SUPABASE_SERVICE_ROLE_KEY=/);
  assert.match(envTemplate.code, /6543\/postgres\?pgbouncer=true/);
  assert.match(envTemplate.code, /eu-west-1/);

  const migration = buildSupabaseArtifactCode(
    {...DEFAULT_SUPABASE_SPEC, artifactKind: 'sql-migration'},
    'alai',
  );
  assert.match(migration.code, /create table if not exists public\.lessons/);
  assert.match(migration.code, /references public\.learning_tracks\(id\) on delete cascade/);

  const rls = buildSupabaseArtifactCode(
    {...DEFAULT_SUPABASE_SPEC, artifactKind: 'rls-policies'},
    'alai',
  );
  assert.match(rls.code, /enable row level security/);
  assert.match(rls.code, /auth\.uid\(\) = user_id/);

  const adapter = buildSupabaseArtifactCode(
    {...DEFAULT_SUPABASE_SPEC, artifactKind: 'repository-adapter', enableFallbackInMemory: true},
    'alai',
  );
  assert.match(adapter.code, /implements LessonRepositoryPort/);
  assert.match(adapter.code, /from '@alai\/domain'/);
  assert.match(adapter.code, /resolveLessonRepositoryProvider/);

  const cliCmd = buildSupabaseCliCommand({...DEFAULT_SUPABASE_SPEC, artifactKind: 'sql-migration'});
  assert.match(cliCmd, /npx supabase migration new init_learning_schema/);
});

test('simulateRlsAccess enforces least-privilege PostgreSQL RLS policies accurately', () => {
  assert.equal(simulateRlsAccess('anon', 'lessons', 'SELECT').allowed, true);
  assert.equal(simulateRlsAccess('anon', 'lessons', 'DELETE').allowed, false);
  assert.equal(simulateRlsAccess('anon', 'user_lesson_progress', 'SELECT').allowed, false);
  assert.equal(simulateRlsAccess('auth-other', 'user_lesson_progress', 'UPDATE').allowed, false);
  assert.equal(simulateRlsAccess('auth-owner', 'user_lesson_progress', 'INSERT').allowed, true);
  assert.equal(simulateRlsAccess('service-role', 'lessons', 'DELETE').allowed, true);
});

test('buildPasso5Steps links only official Supabase docs and tracks completion accurately', () => {
  const steps = buildPasso5Steps('alai', 'alai-ang-type-nest');
  assert.equal(steps.length, 4);
  for (const step of steps) {
    assert.equal(isOfficialUrl(step.officialUrl), true, `Non-official URL: ${step.officialUrl}`);
  }
  const progress = calculatePasso5Progress([steps[0].id, steps[2].id], steps);
  assert.equal(progress.completedCount, 2);
  assert.equal(progress.percentage, 50);
  assert.equal(progress.allDone, false);
});
