import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_REPO_CONFIG,
  OFFICIAL_SOURCES,
  buildGitSteps,
  buildMasterPromptMarkdown,
  buildReadmeMarkdown,
  calculateStepCompletion,
  isOfficialUrl,
  sanitizeGithubHandle,
  sanitizeSlug,
} from './repoBlueprint';

test('all curated official sources pass official domain validation', () => {
  assert.ok(OFFICIAL_SOURCES.length >= 10);
  for (const source of OFFICIAL_SOURCES) {
    assert.equal(
      isOfficialUrl(source.url),
      true,
      `Expected ${source.url} to be recognized as an official documentation URL`,
    );
  }
});

test('non-official URLs are rejected by official domain guard', () => {
  assert.equal(isOfficialUrl('https://medium.com/some-angular-post'), false);
  assert.equal(isOfficialUrl('http://angular.dev'), false);
  assert.equal(isOfficialUrl('not-a-url'), false);
});

test('sanitizeSlug normalizes spaces, uppercase, and special characters', () => {
  assert.equal(sanitizeSlug('  My Angular + NestJS App! '), 'my-angular-nestjs-app');
  assert.equal(sanitizeSlug('   '), 'alai-monorepo-app');
  assert.equal(DEFAULT_REPO_CONFIG.repoSlug, 'alai-monorepo-app');
  assert.notEqual(DEFAULT_REPO_CONFIG.repoSlug, 'alai-ang-type-nest');
});

test('sanitizeGithubHandle strips @ prefix and unsafe chars', () => {
  assert.equal(sanitizeGithubHandle('@alai-arpas'), 'alai-arpas');
  assert.equal(sanitizeGithubHandle('  '), 'alai-arpas');
});

test('buildMasterPromptMarkdown and buildReadmeMarkdown include configured slug, handle, and official links', () => {
  const cfg = {
    ...DEFAULT_REPO_CONFIG,
    projectName: 'DevCraft Academy',
    repoSlug: 'alai-monorepo-app',
    githubUsername: '@alai-arpas',
    defaultBranch: 'main',
  };

  const promptMd = buildMasterPromptMarkdown(cfg);
  const readmeMd = buildReadmeMarkdown(cfg);

  assert.match(promptMd, /DevCraft Academy/);
  assert.match(promptMd, /`alai-monorepo-app`/);
  assert.match(promptMd, /DDD & Clean Architecture/);
  assert.match(promptMd, /Angular Signals/);

  assert.match(readmeMd, /https:\/\/github\.com\/alai-arpas\/alai-monorepo-app\.git/);
  assert.match(readmeMd, /create-nx-workspace@latest alai-monorepo-app/);
  assert.match(readmeMd, /https:\/\/angular\.dev/);
  assert.match(readmeMd, /https:\/\/docs\.nestjs\.com/);
  assert.match(readmeMd, /https:\/\/supabase\.com\/docs/);
  assert.match(readmeMd, /https:\/\/nx\.dev\/docs/);
  assert.match(readmeMd, /https:\/\/vercel\.com\/docs/);
});

test('buildGitSteps generates 4 ordered commands and calculateStepCompletion computes exact progress', () => {
  const steps = buildGitSteps(DEFAULT_REPO_CONFIG);
  assert.equal(steps.length, 4);
  assert.equal(steps[0].number, '01');
  assert.equal(steps[3].number, '04');
  assert.match(steps[0].command, /alai-monorepo-app/);
  assert.match(steps[3].command, /git remote add origin https:\/\/github\.com\/alai-arpas\/alai-monorepo-app\.git/);

  const initial = calculateStepCompletion([], steps);
  assert.equal(initial.completedCount, 0);
  assert.equal(initial.percentage, 0);
  assert.equal(initial.allDone, false);

  const partial = calculateStepCompletion(['step-1-save-push', 'step-2-clone', 'unknown-id'], steps);
  assert.equal(partial.completedCount, 2);
  assert.equal(partial.percentage, 50);
  assert.equal(partial.allDone, false);

  const done = calculateStepCompletion(
    steps.map((s) => s.id),
    steps,
  );
  assert.equal(done.completedCount, 4);
  assert.equal(done.percentage, 100);
  assert.equal(done.allDone, true);
});
