import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LEAN_REACT_OFFICIAL_SOURCES,
  LEAN_REACT_ROADMAP,
  isOfficialLeanStackUrl,
} from './leanStackGuide';
import {OFFICIAL_SOURCES} from './repoBlueprint';

test('all lightweight React stack official sources pass strict official URL validation', () => {
  assert.equal(LEAN_REACT_OFFICIAL_SOURCES.length, 12);
  for (const source of LEAN_REACT_OFFICIAL_SOURCES) {
    assert.equal(
      isOfficialLeanStackUrl(source.url),
      true,
      `Expected official URL for ${source.technology}: ${source.url}`,
    );
  }
  assert.equal(isOfficialLeanStackUrl('https://medium.com/react-guide'), false);
  assert.equal(isOfficialLeanStackUrl('http://react.dev'), false);
});

test('lightweight React stack keeps separate duplicated entries for shared technologies (TypeScript, Zod, GitHub, Vercel, Gemini)', () => {
  const complexIds = new Set(OFFICIAL_SOURCES.map((s) => s.id));
  const leanTechs = new Set(LEAN_REACT_OFFICIAL_SOURCES.map((s) => s.technology));

  for (const source of LEAN_REACT_OFFICIAL_SOURCES) {
    assert.equal(
      complexIds.has(source.id),
      false,
      `Lean source id ${source.id} must stay strictly separate from complex stack ids`,
    );
  }

  for (const duplicatedTech of [
    'TypeScript',
    'Zod',
    'GitHub',
    'Vercel',
    'Google AI Studio / Gemini API',
  ]) {
    assert.equal(
      leanTechs.has(duplicatedTech),
      true,
      `Expected duplicated standalone entry for ${duplicatedTech} in lightweight stack`,
    );
  }

  assert.equal(LEAN_REACT_ROADMAP.length, 6);
});
