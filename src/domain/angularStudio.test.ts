import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ANGULAR_CLI_SPEC,
  REACTIVE_SCENARIOS,
  buildAngularArtifactCode,
  buildAngularCliCommand,
  buildPasso3Steps,
  calculatePasso3Progress,
  sanitizeKebab,
  toPascalCase,
} from './angularStudio';

test('sanitizeKebab and toPascalCase format Angular feature names safely', () => {
  assert.equal(sanitizeKebab('  Course Enrollment! ', 'fallback'), 'course-enrollment');
  assert.equal(sanitizeKebab('   ', 'learning-catalog'), 'learning-catalog');
  assert.equal(toPascalCase('course-enrollment'), 'CourseEnrollment');
});

test('buildAngularCliCommand generates valid Nx Angular CLI commands with OnPush', () => {
  const cmd = buildAngularCliCommand(DEFAULT_ANGULAR_CLI_SPEC, 'alai');
  assert.match(cmd, /@nx\/angular:component/);
  assert.match(cmd, /--changeDetection=OnPush/);
  assert.match(cmd, /learning-catalog/);

  const matCmd = buildAngularCliCommand(
    {...DEFAULT_ANGULAR_CLI_SPEC, artifactKind: 'material-theme'},
    'alai',
  );
  assert.match(matCmd, /ng add @angular\/material/);
});

test('buildAngularArtifactCode emits modern standalone OnPush Angular code without legacy NgModules or animations', () => {
  const component = buildAngularArtifactCode(DEFAULT_ANGULAR_CLI_SPEC, 'alai');
  assert.match(component.code, /ChangeDetectionStrategy\.OnPush/);
  assert.match(component.code, /MatButtonModule/);
  assert.match(component.code, /inject\(LearningCatalogFacade\)/);
  assert.doesNotMatch(component.code, /standalone:\s*true/);
  assert.doesNotMatch(component.code, /@angular\/animations/);

  const zoneless = buildAngularArtifactCode(
    {...DEFAULT_ANGULAR_CLI_SPEC, artifactKind: 'zoneless-config'},
    'alai',
  );
  assert.match(zoneless.code, /provideBrowserGlobalErrorListeners/);
  assert.match(zoneless.code, /provideHttpClient\(withFetch\(\)\)/);
  assert.doesNotMatch(zoneless.code, /zone\.js/);
  assert.doesNotMatch(zoneless.code, /provideZoneChangeDetection/);
});

test('REACTIVE_SCENARIOS balances Angular Signals defaults and targeted RxJS interop with official links', () => {
  const signalCases = REACTIVE_SCENARIOS.filter((s) => s.recommendation === 'signals');
  const rxjsCases = REACTIVE_SCENARIOS.filter((s) => s.recommendation === 'rxjs-interop');
  assert.equal(signalCases.length, 3);
  assert.equal(rxjsCases.length, 3);
  for (const scenario of REACTIVE_SCENARIOS) {
    assert.match(scenario.officialUrl, /^https:\/\/(angular\.dev|rxjs\.dev)\//);
  }
});

test('buildPasso3Steps and calculatePasso3Progress track completion accurately', () => {
  const steps = buildPasso3Steps('alai', 'alai-monorepo-app');
  assert.equal(steps.length, 4);
  assert.match(steps[0].command, /@nx\/angular:application apps\/web/);
  assert.match(steps[1].command, /@angular\/material/);
  assert.match(steps[3].verificationHint, /alai-monorepo-app/);
  assert.doesNotMatch(steps[3].verificationHint, /alai-ang-type-nest/);

  const res = calculatePasso3Progress(['p3-step-1-nx-angular', 'p3-step-2-material'], steps);
  assert.equal(res.completedCount, 2);
  assert.equal(res.percentage, 50);
  assert.equal(res.allDone, false);
});
