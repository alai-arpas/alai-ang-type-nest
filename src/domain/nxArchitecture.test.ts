import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARCHITECTURE_LAYERS,
  buildEslintBoundariesConfig,
  buildNxJson,
  buildPasso2Steps,
  buildTsConfigBase,
  calculatePasso2Progress,
  sanitizeNxScope,
  validateDependencyBoundary,
} from './nxArchitecture';

test('Clean Architecture dependency rules enforce strict inward boundaries', () => {
  assert.equal(ARCHITECTURE_LAYERS.length, 4);

  // Domain must never depend on outer layers
  assert.equal(validateDependencyBoundary('domain', 'domain').allowed, true);
  assert.equal(validateDependencyBoundary('domain', 'application').allowed, false);
  assert.equal(validateDependencyBoundary('domain', 'infrastructure').allowed, false);
  assert.equal(validateDependencyBoundary('domain', 'presentation').allowed, false);

  // Application can only depend on domain and application
  assert.equal(validateDependencyBoundary('application', 'domain').allowed, true);
  assert.equal(validateDependencyBoundary('application', 'infrastructure').allowed, false);
  assert.equal(validateDependencyBoundary('application', 'presentation').allowed, false);

  // Infrastructure implements domain/application ports, never presentation
  assert.equal(validateDependencyBoundary('infrastructure', 'domain').allowed, true);
  assert.equal(validateDependencyBoundary('infrastructure', 'application').allowed, true);
  assert.equal(validateDependencyBoundary('infrastructure', 'presentation').allowed, false);

  // Presentation calls application/domain, never infrastructure directly
  assert.equal(validateDependencyBoundary('presentation', 'domain').allowed, true);
  assert.equal(validateDependencyBoundary('presentation', 'application').allowed, true);
  assert.equal(validateDependencyBoundary('presentation', 'infrastructure').allowed, false);
});

test('sanitizeNxScope cleans prefixes and unsafe characters', () => {
  assert.equal(sanitizeNxScope('@Alai_Dev!'), 'alai-dev');
  assert.equal(sanitizeNxScope('   '), 'alai');
});

test('buildNxJson and buildTsConfigBase output valid JSON with strict TypeScript flags and scoped paths', () => {
  const nxCfg = JSON.parse(buildNxJson()) as {defaultBase: string; targetDefaults: Record<string, unknown>};
  assert.equal(nxCfg.defaultBase, 'main');
  assert.ok(nxCfg.targetDefaults['build']);
  assert.ok(nxCfg.targetDefaults['lint']);
  assert.ok(nxCfg.targetDefaults['test']);

  const tsCfg = JSON.parse(buildTsConfigBase('@alai')) as {
    compilerOptions: {strict: boolean; noImplicitOverride: boolean; paths: Record<string, string[]>};
  };
  assert.equal(tsCfg.compilerOptions.strict, true);
  assert.equal(tsCfg.compilerOptions.noImplicitOverride, true);
  assert.deepEqual(tsCfg.compilerOptions.paths['@alai/domain'], ['libs/shared/domain/src/index.ts']);
  assert.deepEqual(tsCfg.compilerOptions.paths['@alai/application'], [
    'libs/learning/application/src/index.ts',
  ]);
  assert.deepEqual(tsCfg.compilerOptions.paths['@alai/infrastructure'], [
    'libs/learning/infrastructure/src/index.ts',
  ]);
  assert.deepEqual(tsCfg.compilerOptions.paths['@alai/ui'], ['libs/ui/design-system/src/index.ts']);
});

test('buildEslintBoundariesConfig includes @nx/enforce-module-boundaries constraints', () => {
  const eslintCfg = buildEslintBoundariesConfig();
  assert.match(eslintCfg, /@nx\/enforce-module-boundaries/);
  assert.match(eslintCfg, /sourceTag: 'type:domain'/);
  assert.match(eslintCfg, /onlyDependOnLibsWithTags: \['type:domain'\]/);
});

test('buildPasso2Steps and calculatePasso2Progress compute accurate step progression in dedicated repo', () => {
  const steps = buildPasso2Steps('alai', 'alai-monorepo-app');
  assert.equal(steps.length, 4);
  assert.match(steps[0].command, /npx create-nx-workspace@latest alai-monorepo-app --preset=apps --nxCloud=skip/);
  assert.match(steps[0].command, /cd alai-monorepo-app/);
  assert.doesNotMatch(steps[0].command, /nx@latest init --integrated/);
  assert.match(steps[1].command, /--importPath=@alai\/domain/);
  assert.match(steps[3].command, /alai-monorepo-app\.git/);

  const fallbackSteps = buildPasso2Steps('alai', '');
  assert.match(fallbackSteps[0].command, /alai-monorepo-app/);
  assert.doesNotMatch(fallbackSteps[0].command, /cd alai-ang-type-nest/);

  const half = calculatePasso2Progress(['p2-step-1-nx-init', 'p2-step-2-ddd-libs'], steps);
  assert.equal(half.completedCount, 2);
  assert.equal(half.percentage, 50);
  assert.equal(half.allDone, false);

  const all = calculatePasso2Progress(
    steps.map((s) => s.id),
    steps,
  );
  assert.equal(all.percentage, 100);
  assert.equal(all.allDone, true);
});
