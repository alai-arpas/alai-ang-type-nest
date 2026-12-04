import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_RXJS_SPEC,
  SIMULATION_SCENARIOS,
  buildPasso7Steps,
  buildRxjsArtifactCode,
  buildRxjsCliCommand,
  calculatePasso7Progress,
  simulateReactivePipeline,
} from './rxjsInteropStudio';
import {isOfficialUrl} from './repoBlueprint';

test('simulateReactivePipeline detects race condition on naive strategy and eliminates it with switchMap', () => {
  const rapidSearch = SIMULATION_SCENARIOS[0].events;

  const naive = simulateReactivePipeline('signal-naive', 0, rapidSearch);
  assert.equal(naive.hasRaceCondition, true);
  assert.equal(naive.severity, 'danger');
  assert.equal(naive.finalDisplayedQuery, 'ang');
  assert.equal(naive.httpCallsSent, 3);

  const switched = simulateReactivePipeline('switchMap', 150, rapidSearch);
  assert.equal(switched.hasRaceCondition, false);
  assert.equal(switched.severity, 'safe');
  assert.equal(switched.finalDisplayedQuery, 'angular');
  assert.equal(switched.httpCallsSent, 1);

  const switchedNoDebounce = simulateReactivePipeline('switchMap', 0, rapidSearch);
  assert.equal(switchedNoDebounce.hasRaceCondition, false);
  assert.equal(switchedNoDebounce.cancelledCount, 2);
  assert.equal(switchedNoDebounce.finalDisplayedQuery, 'angular');
});

test('simulateReactivePipeline enforces exhaustMap anti-double-submit and concatMap FIFO ordering', () => {
  const doubleSubmit = SIMULATION_SCENARIOS[1].events;
  const exhausted = simulateReactivePipeline('exhaustMap', 0, doubleSubmit);
  assert.equal(exhausted.httpCallsSent, 1);
  assert.equal(exhausted.finalDisplayedQuery, 'POST /lessons #1');
  assert.equal(exhausted.timeline.some((e) => e.status === 'ignored'), true);

  const queued = SIMULATION_SCENARIOS[2].events;
  const concatenated = simulateReactivePipeline('concatMap', 0, queued);
  assert.equal(concatenated.httpCallsSent, 3);
  assert.equal(concatenated.cancelledCount, 0);
  assert.equal(concatenated.finalDisplayedQuery, 'step-03: done');
});

test('buildRxjsArtifactCode emits modern Angular Signals + RxJS interop without legacy anti-patterns', () => {
  const search = buildRxjsArtifactCode(
    {...DEFAULT_RXJS_SPEC, artifactKind: 'to-observable-search', debounceMs: 300, operator: 'switchMap'},
    'alai',
  );
  assert.match(search.code, /toObservable/);
  assert.match(search.code, /toSignal/);
  assert.match(search.code, /debounceTime\(300\)/);
  assert.match(search.code, /switchMap/);
  assert.doesNotMatch(search.code, /BehaviorSubject/);
  assert.doesNotMatch(search.code, /NgModule/);

  const resource = buildRxjsArtifactCode(
    {...DEFAULT_RXJS_SPEC, artifactKind: 'rx-resource-interop'},
    'alai',
  );
  assert.match(resource.code, /rxResource/);
  assert.match(resource.code, /ChangeDetectionStrategy\.OnPush/);

  const guard = buildRxjsArtifactCode(
    {...DEFAULT_RXJS_SPEC, artifactKind: 'signal-vs-rxjs-guard'},
    'alai',
  );
  assert.match(guard.code, /REACTIVE_ARCHITECTURE_RULES/);

  const marble = buildRxjsArtifactCode(
    {...DEFAULT_RXJS_SPEC, artifactKind: 'marble-unit-test'},
    'alai',
  );
  assert.match(marble.code, /TestScheduler/);

  const cli = buildRxjsCliCommand(DEFAULT_RXJS_SPEC, 'alai');
  assert.match(cli, /npx nx g @nx\/angular:service/);
});

test('buildPasso7Steps uses only official URLs and computes exact completion progress', () => {
  const steps = buildPasso7Steps('alai', 'alai-ang-type-nest');
  assert.equal(steps.length, 4);
  for (const step of steps) {
    assert.equal(isOfficialUrl(step.officialUrl), true, `Invalid official URL: ${step.officialUrl}`);
  }

  const prog = calculatePasso7Progress(['p7-step-1-interop-store'], steps);
  assert.equal(prog.completedCount, 1);
  assert.equal(prog.totalCount, 4);
  assert.equal(prog.percentage, 25);
  assert.equal(prog.allDone, false);
});
