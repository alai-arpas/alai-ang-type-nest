import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {DOCS_MANIFEST, parseDocMarkdown} from './docsCatalog';
import {buildArchitectureGraph, type DiagramNodeModel} from './diagramGraph';

function getAbsoluteBox(node: DiagramNodeModel, byId: Map<string, DiagramNodeModel>) {
  const parent = node.parentId ? byId.get(node.parentId) : undefined;
  const x = node.x + (parent?.x ?? 0);
  const y = node.y + (parent?.y ?? 0);
  return {left: x, top: y, right: x + node.width, bottom: y + node.height};
}

function boxesOverlap(
  a: {left: number; top: number; right: number; bottom: number},
  b: {left: number; top: number; right: number; bottom: number},
): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

test('buildArchitectureGraph parses all 8 real docs/*.md diagrams with valid edges and zero node overlaps', () => {
  let diagramCount = 0;

  for (const doc of DOCS_MANIFEST) {
    const raw = fs.readFileSync(path.resolve(process.cwd(), doc.filename), 'utf8');
    const blocks = parseDocMarkdown(raw);

    for (const block of blocks) {
      if (block.type !== 'mermaid') continue;
      diagramCount += 1;

      const graph = buildArchitectureGraph(block.code, block.diagramKind);
      const nonBoundaryNodes = graph.nodes.filter((n) => n.kind !== 'boundary');

      assert.ok(
        nonBoundaryNodes.length >= 4,
        `Expected >= 4 nodes in ${doc.filename} (${block.diagramKind}), got ${nonBoundaryNodes.length}`,
      );
      assert.ok(
        graph.edges.length >= 3,
        `Expected >= 3 edges in ${doc.filename} (${block.diagramKind}), got ${graph.edges.length}`,
      );

      const byId = new Map(graph.nodes.map((n) => [n.id, n]));

      for (const edge of graph.edges) {
        assert.ok(byId.has(edge.source), `Missing edge source ${edge.source} in ${doc.filename}`);
        assert.ok(byId.has(edge.target), `Missing edge target ${edge.target} in ${doc.filename}`);
      }

      // Nessun paio di nodi foglia deve mai sovrapporsi
      for (let i = 0; i < nonBoundaryNodes.length; i += 1) {
        for (let j = i + 1; j < nonBoundaryNodes.length; j += 1) {
          const boxA = getAbsoluteBox(nonBoundaryNodes[i], byId);
          const boxB = getAbsoluteBox(nonBoundaryNodes[j], byId);
          assert.equal(
            boxesOverlap(boxA, boxB),
            false,
            `Overlap detected between ${nonBoundaryNodes[i].id} and ${nonBoundaryNodes[j].id} in ${doc.filename} (${block.diagramKind})`,
          );
        }
      }
    }
  }

  assert.equal(diagramCount, 8);
});

test('buildArchitectureGraph preserves C4 boundaries and Clean Architecture layering for Doc 02 C4Component', () => {
  const raw = fs.readFileSync(path.resolve(process.cwd(), 'docs/02-architettura-c4-attuale.md'), 'utf8');
  const blocks = parseDocMarkdown(raw);
  const c4Comp = blocks.find((b) => b.type === 'mermaid' && b.diagramKind === 'C4Component');
  assert.ok(c4Comp && c4Comp.type === 'mermaid');

  const graph = buildArchitectureGraph(c4Comp.code, 'C4Component');
  const boundaries = graph.nodes.filter((n) => n.kind === 'boundary');
  assert.equal(boundaries.length, 3);
  // Presentation < Domain < Infrastructure dall'alto verso il basso
  assert.ok(boundaries[0].y < boundaries[1].y);
  assert.ok(boundaries[1].y < boundaries[2].y);
});

test('buildArchitectureGraph parses LR flowchart nodes including database cylinders and unlabeled edges', () => {
  const raw = fs.readFileSync(
    path.resolve(process.cwd(), 'docs/04-scelte-tecnologiche-palestra.md'),
    'utf8',
  );
  const blocks = parseDocMarkdown(raw);
  const flow = blocks.find((b) => b.type === 'mermaid' && b.diagramKind === 'flowchart');
  assert.ok(flow && flow.type === 'mermaid');

  const graph = buildArchitectureGraph(flow.code, 'flowchart');
  assert.equal(graph.direction, 'LR');
  assert.ok(graph.nodes.some((n) => n.id === 'DOCS'));
  assert.ok(graph.nodes.some((n) => n.id === 'GEM'));
  assert.ok(graph.edges.some((e) => e.source === 'DOMAIN' && e.target === 'UI'));
});
