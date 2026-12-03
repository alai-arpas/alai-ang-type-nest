import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_NEST_CLI_SPEC,
  DEFAULT_NEST_SIMULATION_PAYLOAD,
  buildNestArtifactCode,
  buildNestCliCommand,
  buildPasso4Steps,
  calculatePasso4Progress,
  simulateNestRequest,
} from './nestjsStudio';
import {isOfficialUrl} from './repoBlueprint';

test('buildNestCliCommand generates valid Nx NestJS CLI commands', () => {
  const ctrlCmd = buildNestCliCommand(
    {...DEFAULT_NEST_CLI_SPEC, aggregateName: 'Tutorial Track', boundedContext: 'Catalog', artifactKind: 'nest-controller'},
    '@Alai',
  );
  assert.match(ctrlCmd, /@nx\/nest:controller apps\/api\/src\/app\/catalog\/tutorial-track/);
  assert.match(ctrlCmd, /@nx\/nest:module apps\/api\/src\/app\/catalog\/catalog/);
});

test('buildNestArtifactCode keeps domain port framework-free and wires DI token in controller', () => {
  const domainPort = buildNestArtifactCode(
    {...DEFAULT_NEST_CLI_SPEC, artifactKind: 'domain-port'},
    'alai',
  );
  assert.match(domainPort.filename, /libs\/shared\/domain\/src\/lib\/lesson\.port\.ts/);
  assert.match(domainPort.code, /export const LESSON_REPOSITORY_PORT = Symbol/);
  assert.doesNotMatch(domainPort.code, /@nestjs\//);

  const controller = buildNestArtifactCode(
    {...DEFAULT_NEST_CLI_SPEC, artifactKind: 'nest-controller', strictValidationPipe: true},
    'alai',
  );
  assert.match(controller.code, /@Inject\(LESSON_REPOSITORY_PORT\)/);
  assert.match(controller.code, /ValidationPipe\(\{ whitelist: true, forbidNonWhitelisted: true/);

  const specFile = buildNestArtifactCode(
    {...DEFAULT_NEST_CLI_SPEC, artifactKind: 'use-case-spec'},
    'alai',
  );
  assert.match(specFile.code, /InMemoryLessonRepository/);
  assert.match(specFile.code, /CreateLessonUseCase/);
});

test('simulateNestRequest enforces ValidationPipe (400), Domain official URL invariant (422), and success (201)', () => {
  const emptyRes = simulateNestRequest(
    {title: '', officialUrl: 'https://docs.nestjs.com', technology: 'NestJS'},
    'in-memory',
  );
  assert.equal(emptyRes.httpStatus, 400);
  assert.equal(emptyRes.accepted, false);
  assert.equal(emptyRes.stages[0].status, 'blocked');
  assert.equal(emptyRes.stages[1].status, 'skipped');

  const nonOfficialRes = simulateNestRequest(
    {title: 'Guida non ufficiale', officialUrl: 'https://medium.com/random-nest', technology: 'NestJS'},
    'in-memory',
  );
  assert.equal(nonOfficialRes.httpStatus, 422);
  assert.equal(nonOfficialRes.accepted, false);
  assert.equal(nonOfficialRes.stages[2].status, 'blocked');
  assert.equal(nonOfficialRes.stages[3].status, 'skipped');

  const okRes = simulateNestRequest(DEFAULT_NEST_SIMULATION_PAYLOAD, 'supabase-preview');
  assert.equal(okRes.httpStatus, 201);
  assert.equal(okRes.accepted, true);
  assert.match(okRes.adapterUsed, /SupabaseLessonRepository/);
  assert.ok(okRes.stages.every((s) => s.status === 'passed'));
});

test('buildPasso4Steps uses only official documentation links and computes progress accurately', () => {
  const steps = buildPasso4Steps('alai', 'alai-ang-type-nest');
  assert.equal(steps.length, 4);
  for (const step of steps) {
    assert.equal(isOfficialUrl(step.officialUrl), true, `Non-official step URL: ${step.officialUrl}`);
  }
  const half = calculatePasso4Progress([steps[0].id, steps[1].id, 'unknown'], steps);
  assert.equal(half.completedCount, 2);
  assert.equal(half.percentage, 50);
  assert.equal(half.allDone, false);

  const full = calculatePasso4Progress(
    steps.map((s) => s.id),
    steps,
  );
  assert.equal(full.percentage, 100);
  assert.equal(full.allDone, true);
});
