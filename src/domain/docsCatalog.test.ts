import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DOCS_MANIFEST,
  parseDocMarkdown,
  parseInlineTokens,
  resolveRelativeDocLink,
} from './docsCatalog';

test('all 6 docs/ markdown files exist and parse into structured blocks and Mermaid diagrams', () => {
  assert.equal(DOCS_MANIFEST.length, 6);

  let totalMermaidDiagrams = 0;

  for (const doc of DOCS_MANIFEST) {
    const fullPath = path.resolve(process.cwd(), doc.filename);
    assert.equal(fs.existsSync(fullPath), true, `Expected ${doc.filename} to exist`);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const blocks = parseDocMarkdown(raw);
    assert.ok(blocks.length > 0, `Expected parsed blocks for ${doc.filename}`);
    assert.equal(blocks[0].type, 'heading');

    const mermaidBlocks = blocks.filter((b) => b.type === 'mermaid');
    totalMermaidDiagrams += mermaidBlocks.length;

    if (
      doc.id === 'relazione-github' ||
      doc.id === 'scelte-palestra' ||
      doc.id === 'guida-stack-react'
    ) {
      assert.equal(mermaidBlocks.length, 1);
      assert.equal(mermaidBlocks[0].diagramKind, 'flowchart');
      assert.ok(blocks.some((b) => b.type === 'table'));
    }
    if (doc.id === 'c4-attuale' || doc.id === 'c4-target') {
      assert.equal(mermaidBlocks.length, 3);
      assert.deepEqual(
        mermaidBlocks.map((m) => m.diagramKind),
        ['C4Context', 'C4Container', 'C4Component'],
      );
    }
  }

  assert.equal(totalMermaidDiagrams, 9);
});

test('parseInlineTokens extracts bold, italic, inline code, safe links, and blocks unsafe URLs', () => {
  const tokens = parseInlineTokens(
    'Usa **Zod** con *GitHub sync* e `DB_DRIVER=mock`, vedi [C4](https://c4model.com) o [Doc 02](./02-architettura-c4-attuale.md) e [bad](javascript:alert(1)).',
  );

  assert.ok(tokens.some((t) => t.type === 'strong' && t.value === 'Zod'));
  assert.ok(tokens.some((t) => t.type === 'em' && t.value === 'GitHub sync'));
  assert.ok(tokens.some((t) => t.type === 'code' && t.value === 'DB_DRIVER=mock'));
  assert.ok(
    tokens.some(
      (t) => t.type === 'link' && t.href === 'https://c4model.com' && t.external === true,
    ),
  );
  assert.ok(
    tokens.some(
      (t) =>
        t.type === 'link' && t.href === './02-architettura-c4-attuale.md' && t.external === false,
    ),
  );
  // Unsafe javascript: URL must degrade to plain text
  assert.equal(
    tokens.some((t) => t.type === 'link' && t.href.startsWith('javascript:')),
    false,
  );
  assert.ok(tokens.some((t) => t.type === 'text' && t.value === 'bad'));
});

test('resolveRelativeDocLink maps docs relative paths to DocId', () => {
  assert.equal(resolveRelativeDocLink('./01-relazione-app-e-github.md'), 'relazione-github');
  assert.equal(resolveRelativeDocLink('./02-architettura-c4-attuale.md'), 'c4-attuale');
  assert.equal(resolveRelativeDocLink('./03-architettura-c4-target-monorepo.md'), 'c4-target');
  assert.equal(resolveRelativeDocLink('./04-scelte-tecnologiche-palestra.md'), 'scelte-palestra');
  assert.equal(resolveRelativeDocLink('./05-guida-stack-leggero-react.md'), 'guida-stack-react');
  assert.equal(resolveRelativeDocLink('./README.md'), 'docs-index');
  assert.equal(resolveRelativeDocLink('https://angular.dev'), null);
});
