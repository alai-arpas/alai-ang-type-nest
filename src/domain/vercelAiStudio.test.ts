import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_VERCEL_SPEC,
  buildPasso8Steps,
  buildVercelArtifactCode,
  buildVercelCliCommand,
  calculatePasso8Progress,
  evaluateDeployReadiness,
} from './vercelAiStudio';
import {isOfficialUrl} from './repoBlueprint';

test('evaluateDeployReadiness blocks client secret exposure, failing CI, and incomplete production Supabase setup', () => {
  const leakedSecret = evaluateDeployReadiness({
    target: 'preview',
    dbDriver: 'mock',
    ciPassing: true,
    geminiKeyServerOnly: false,
    supabaseFreeConfigured: false,
    rlsEnabled: false,
  });
  assert.equal(leakedSecret.status, 'blocked');
  assert.match(leakedSecret.headline, /segreti/i);

  const failingCi = evaluateDeployReadiness({
    target: 'preview',
    dbDriver: 'mock',
    ciPassing: false,
    geminiKeyServerOnly: true,
    supabaseFreeConfigured: false,
    rlsEnabled: false,
  });
  assert.equal(failingCi.status, 'blocked');
  assert.match(failingCi.headline, /CI/i);

  const missingSupabase = evaluateDeployReadiness({
    target: 'production',
    dbDriver: 'supabase',
    ciPassing: true,
    geminiKeyServerOnly: true,
    supabaseFreeConfigured: false,
    rlsEnabled: false,
  });
  assert.equal(missingSupabase.status, 'blocked');
  assert.match(missingSupabase.headline, /Supabase/i);
});

test('evaluateDeployReadiness approves Preview mock, Production demo warning, and full Production Supabase', () => {
  const previewMock = evaluateDeployReadiness({
    target: 'preview',
    dbDriver: 'mock',
    ciPassing: true,
    geminiKeyServerOnly: true,
    supabaseFreeConfigured: false,
    rlsEnabled: false,
  });
  assert.equal(previewMock.status, 'ready');

  const prodMock = evaluateDeployReadiness({
    target: 'production',
    dbDriver: 'mock',
    ciPassing: true,
    geminiKeyServerOnly: true,
    supabaseFreeConfigured: false,
    rlsEnabled: false,
  });
  assert.equal(prodMock.status, 'warning');

  const prodFull = evaluateDeployReadiness({
    target: 'production',
    dbDriver: 'supabase',
    ciPassing: true,
    geminiKeyServerOnly: true,
    supabaseFreeConfigured: true,
    rlsEnabled: true,
  });
  assert.equal(prodFull.status, 'ready');
  assert.equal(prodFull.checks.every((c) => c.passed), true);
});

test('buildVercelArtifactCode outputs valid vercel.json, GitHub Actions CI, env matrix, and AI workflow', () => {
  const vercelFile = buildVercelArtifactCode(
    {...DEFAULT_VERCEL_SPEC, artifactKind: 'vercel-json'},
    'alai',
    'alai-ang-type-nest',
  );
  assert.equal(vercelFile.filename, 'vercel.json');
  const parsed = JSON.parse(vercelFile.code) as Record<string, unknown>;
  assert.equal(parsed.framework, 'angular');
  assert.equal(parsed.ignoreCommand, 'npx nx-ignore web');

  const ciFile = buildVercelArtifactCode(
    {...DEFAULT_VERCEL_SPEC, artifactKind: 'github-ci'},
    'alai',
    'alai-ang-type-nest',
  );
  assert.equal(ciFile.filename, '.github/workflows/ci.yml');
  assert.match(ciFile.code, /DB_DRIVER: mock/);
  assert.match(ciFile.code, /nx affected -t lint test build/);

  const envMatrix = buildVercelArtifactCode(
    {...DEFAULT_VERCEL_SPEC, artifactKind: 'vercel-env-matrix', dbDriver: 'supabase'},
    'alai',
    'alai-ang-type-nest',
  );
  assert.match(envMatrix.code, /6543/);
  assert.match(envMatrix.code, /GEMINI_API_KEY/);
  assert.match(envMatrix.code, /SUPABASE_SERVICE_ROLE_KEY/);

  const aiWorkflow = buildVercelArtifactCode(
    {...DEFAULT_VERCEL_SPEC, artifactKind: 'ai-workflow'},
    'alai',
    'alai-ang-type-nest',
  );
  assert.match(aiWorkflow.code, /Google AI Studio/);
  assert.match(aiWorkflow.code, /Antigravity/);
  assert.match(aiWorkflow.code, /PROMPT\.md/);

  const cmd = buildVercelCliCommand(DEFAULT_VERCEL_SPEC, 'alai-ang-type-nest');
  assert.match(cmd, /npx vercel/);
});

test('buildPasso8Steps links only official documentation and computes accurate progress', () => {
  const steps = buildPasso8Steps('alai-ang-type-nest');
  assert.equal(steps.length, 4);
  for (const step of steps) {
    assert.equal(isOfficialUrl(step.officialUrl), true, `Invalid official URL: ${step.officialUrl}`);
  }

  const prog = calculatePasso8Progress(
    steps.map((s) => s.id),
    steps,
  );
  assert.equal(prog.completedCount, 4);
  assert.equal(prog.percentage, 100);
  assert.equal(prog.allDone, true);
});
