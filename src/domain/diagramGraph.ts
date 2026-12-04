/**
 * Layer: Domain (Logica pura — zero dipendenze da React o @xyflow/react)
 *
 * Converte i blocchi Mermaid (C4Context, C4Container, C4Component, flowchart)
 * letti da `docs/*.md` in un grafo strutturato con coordinate deterministiche
 * prive di sovrapposizioni, pronto per il rendering interattivo in React Flow.
 */
import type {MermaidDiagramKind} from './docsCatalog';

export type DiagramNodeKind =
  | 'person'
  | 'system'
  | 'container'
  | 'database'
  | 'component'
  | 'external'
  | 'flow'
  | 'boundary';

export type HandleSide = 'top' | 'bottom' | 'left' | 'right';

export interface DiagramNodeModel {
  id: string;
  kind: DiagramNodeKind;
  label: string;
  subtitle?: string;
  description?: string;
  parentId?: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DiagramEdgeModel {
  id: string;
  source: string;
  target: string;
  label?: string;
  technology?: string;
  sourceSide: HandleSide;
  targetSide: HandleSide;
}

export interface ArchitectureGraph {
  title: string;
  direction: 'TB' | 'LR';
  diagramKind: MermaidDiagramKind;
  nodes: DiagramNodeModel[];
  edges: DiagramEdgeModel[];
}

interface RawNode {
  id: string;
  kind: Exclude<DiagramNodeKind, 'boundary'>;
  label: string;
  subtitle?: string;
  description?: string;
  boundaryId?: string;
}

interface RawBoundary {
  id: string;
  label: string;
  nodeIds: string[];
}

interface RawEdge {
  source: string;
  target: string;
  label?: string;
  technology?: string;
}

const NODE_WIDTH = 248;
const NODE_HEIGHT = 102;
const H_GAP = 84;
const V_GAP = 96;
const BOUNDARY_GAP = 104;
const BOUNDARY_PAD_X = 36;
const BOUNDARY_PAD_TOP = 60;
const BOUNDARY_PAD_BOTTOM = 32;

function cleanBreakText(raw: string): string[] {
  return raw
    .split(/<br\s*\/?>/gi)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Estrae gli argomenti di una chiamata C4 tipo `Container(id, "Label", "Tech", "Desc")`. */
function parseC4Args(argsText: string): string[] {
  const args: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < argsText.length; i += 1) {
    const ch = argsText[i];
    if (ch === '"' && argsText[i - 1] !== '\\') {
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === ',' && !inQuotes) {
      args.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) {
    args.push(current.trim());
  }
  return args;
}

function parseC4Diagram(code: string): {
  title: string;
  nodes: RawNode[];
  boundaries: RawBoundary[];
  edges: RawEdge[];
} {
  let title = '';
  const nodes: RawNode[] = [];
  const boundaries: RawBoundary[] = [];
  const edges: RawEdge[] = [];
  const boundaryStack: RawBoundary[] = [];

  const lines = code.replace(/\r\n/g, '\n').split('\n');

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('%%') || line.startsWith('UpdateLayoutConfig')) {
      continue;
    }

    if (/^title\s+/i.test(line)) {
      title = line.replace(/^title\s+/i, '').trim();
      continue;
    }

    const boundaryMatch = /^(System_Boundary|Container_Boundary|Boundary)\s*\((.+)\)\s*\{$/.exec(
      line,
    );
    if (boundaryMatch) {
      const args = parseC4Args(boundaryMatch[2]);
      const boundary: RawBoundary = {
        id: `boundary-${args[0] || boundaries.length}`,
        label: args[1] || args[0] || 'Contesto',
        nodeIds: [],
      };
      boundaries.push(boundary);
      boundaryStack.push(boundary);
      continue;
    }

    if (line === '}') {
      boundaryStack.pop();
      continue;
    }

    const nodeMatch =
      /^(Person|System_Ext|System|ContainerDb|Container|ComponentDb|Component)\s*\((.+)\)$/.exec(
        line,
      );
    if (nodeMatch) {
      const fnName = nodeMatch[1];
      const args = parseC4Args(nodeMatch[2]);
      const id = args[0];
      if (!id) continue;

      const currentBoundary = boundaryStack[boundaryStack.length - 1];
      let kind: RawNode['kind'] = 'component';
      let label = args[1] ?? id;
      let subtitle: string | undefined;
      let description: string | undefined;

      if (fnName === 'Person') {
        kind = 'person';
        subtitle = 'Attore';
        description = args[2];
      } else if (fnName === 'System') {
        kind = 'system';
        subtitle = 'Sistema Applicativo';
        description = args[2];
      } else if (fnName === 'System_Ext') {
        kind = 'external';
        subtitle = 'Sistema Esterno';
        description = args[2];
      } else if (fnName === 'ContainerDb' || fnName === 'ComponentDb') {
        kind = 'database';
        subtitle = args[2];
        description = args[3];
      } else if (fnName === 'Container') {
        kind = 'container';
        subtitle = args[2];
        description = args[3];
      } else {
        kind = 'component';
        subtitle = args[2];
        description = args[3];
      }

      nodes.push({
        id,
        kind,
        label,
        subtitle,
        description,
        boundaryId: currentBoundary?.id,
      });
      if (currentBoundary) {
        currentBoundary.nodeIds.push(id);
      }
      continue;
    }

    const relMatch = /^Rel(?:_[A-Z]+)?\s*\((.+)\)$/.exec(line);
    if (relMatch) {
      const args = parseC4Args(relMatch[1]);
      if (args[0] && args[1]) {
        edges.push({
          source: args[0],
          target: args[1],
          label: args[2] || undefined,
          technology: args[3] || undefined,
        });
      }
    }
  }

  return {title, nodes, boundaries, edges};
}

function parseFlowNodeToken(token: string): {
  id: string;
  kind?: RawNode['kind'];
  label?: string;
  subtitle?: string;
  description?: string;
} | null {
  const trimmed = token.trim();
  if (!trimmed) return null;

  // Cylinder syntax: ID[(Label)]
  const dbMatch = /^([A-Za-z0-9_-]+)\[\((.+)\)\]$/.exec(trimmed);
  if (dbMatch) {
    const parts = cleanBreakText(dbMatch[2]);
    return {
      id: dbMatch[1],
      kind: 'database',
      label: parts[0] ?? dbMatch[1],
      subtitle: parts[1],
      description: parts.slice(1).join(' · ') || undefined,
    };
  }

  // Standard box syntax: ID[Label]
  const boxMatch = /^([A-Za-z0-9_-]+)\[(.+)\]$/.exec(trimmed);
  if (boxMatch) {
    const parts = cleanBreakText(boxMatch[2]);
    return {
      id: boxMatch[1],
      kind: 'flow',
      label: parts[0] ?? boxMatch[1],
      subtitle: parts[1],
      description: parts.slice(1).join(' · ') || undefined,
    };
  }

  // Bare node ID reference
  const bareMatch = /^([A-Za-z0-9_-]+)$/.exec(trimmed);
  if (bareMatch) {
    return {id: bareMatch[1]};
  }

  return null;
}

function parseFlowchartDiagram(code: string): {
  title: string;
  direction: 'TB' | 'LR';
  nodes: RawNode[];
  edges: RawEdge[];
} {
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  let direction: 'TB' | 'LR' = 'LR';
  const nodeMap = new Map<string, RawNode>();
  const edges: RawEdge[] = [];

  const registerNode = (parsed: ReturnType<typeof parseFlowNodeToken>) => {
    if (!parsed) return;
    const existing = nodeMap.get(parsed.id);
    if (!existing) {
      nodeMap.set(parsed.id, {
        id: parsed.id,
        kind: parsed.kind ?? 'flow',
        label: parsed.label ?? parsed.id,
        subtitle: parsed.subtitle,
        description: parsed.description,
      });
    } else if (parsed.label && existing.label === existing.id) {
      existing.label = parsed.label;
      existing.kind = parsed.kind ?? existing.kind;
      existing.subtitle = parsed.subtitle;
      existing.description = parsed.description;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('%%')) continue;

    const dirMatch = /^(?:flowchart|graph)\s+(LR|RL|TB|TD|BT)/i.exec(line);
    if (dirMatch) {
      const token = dirMatch[1].toUpperCase();
      direction = token === 'TB' || token === 'TD' || token === 'BT' ? 'TB' : 'LR';
      continue;
    }

    // Edge with label: LEFT -->|label| RIGHT
    const labeledEdge = /^(.+?)\s*-->\s*\|([^|]+)\|\s*(.+)$/.exec(line);
    if (labeledEdge) {
      const left = parseFlowNodeToken(labeledEdge[1]);
      const right = parseFlowNodeToken(labeledEdge[3]);
      registerNode(left);
      registerNode(right);
      if (left && right) {
        const labelParts = cleanBreakText(labeledEdge[2]);
        edges.push({
          source: left.id,
          target: right.id,
          label: labelParts[0],
          technology: labelParts.slice(1).join(' · ') || undefined,
        });
      }
      continue;
    }

    // Unlabeled edge: LEFT --> RIGHT
    const plainEdge = /^(.+?)\s*-->\s*(.+)$/.exec(line);
    if (plainEdge) {
      const left = parseFlowNodeToken(plainEdge[1]);
      const right = parseFlowNodeToken(plainEdge[2]);
      registerNode(left);
      registerNode(right);
      if (left && right) {
        edges.push({
          source: left.id,
          target: right.id,
        });
      }
      continue;
    }

    const standalone = parseFlowNodeToken(line);
    registerNode(standalone);
  }

  return {
    title: 'Diagramma di Flusso',
    direction,
    nodes: Array.from(nodeMap.values()),
    edges,
  };
}

/** Calcola il livello topologico (longest-path) di un sottoinsieme di nodi per disporli a strati ordinati. */
function computeTopologicalLevels(nodeIds: string[], edges: RawEdge[]): Map<string, number> {
  const idSet = new Set(nodeIds);
  const inDegree = new Map<string, number>();
  const outgoing = new Map<string, string[]>();

  for (const id of nodeIds) {
    inDegree.set(id, 0);
    outgoing.set(id, []);
  }

  for (const edge of edges) {
    if (idSet.has(edge.source) && idSet.has(edge.target) && edge.source !== edge.target) {
      outgoing.get(edge.source)?.push(edge.target);
      inDegree.set(edge.target, (inDegree.get(edge.target) ?? 0) + 1);
    }
  }

  const level = new Map<string, number>();
  const queue: string[] = [];
  for (const id of nodeIds) {
    if ((inDegree.get(id) ?? 0) === 0) {
      level.set(id, 0);
      queue.push(id);
    }
  }

  // Fallback se il grafo contiene un ciclo
  if (queue.length === 0 && nodeIds.length > 0) {
    level.set(nodeIds[0], 0);
    queue.push(nodeIds[0]);
  }

  let visited = 0;
  const maxSteps = nodeIds.length * nodeIds.length + 10;

  while (queue.length > 0 && visited < maxSteps) {
    visited += 1;
    const current = queue.shift()!;
    const currentLvl = level.get(current) ?? 0;

    for (const next of outgoing.get(current) ?? []) {
      const proposed = currentLvl + 1;
      if (proposed > (level.get(next) ?? -1)) {
        level.set(next, proposed);
        queue.push(next);
      }
    }
  }

  for (const id of nodeIds) {
    if (!level.has(id)) {
      level.set(id, 0);
    }
  }

  return level;
}

/** Raggruppa una lista di ID in righe di al massimo `maxPerRow` elementi. */
function chunkRows(ids: string[], maxPerRow: number): string[][] {
  const rows: string[][] = [];
  for (let i = 0; i < ids.length; i += maxPerRow) {
    rows.push(ids.slice(i, i + maxPerRow));
  }
  return rows;
}

function layoutFlowchart(
  nodes: RawNode[],
  edges: RawEdge[],
  direction: 'TB' | 'LR',
): DiagramNodeModel[] {
  const levels = computeTopologicalLevels(
    nodes.map((n) => n.id),
    edges,
  );
  const buckets = new Map<number, RawNode[]>();
  for (const node of nodes) {
    const lvl = levels.get(node.id) ?? 0;
    const list = buckets.get(lvl) ?? [];
    list.push(node);
    buckets.set(lvl, list);
  }

  const sortedLevels = Array.from(buckets.keys()).sort((a, b) => a - b);
  const result: DiagramNodeModel[] = [];

  if (direction === 'LR') {
    const colGap = 150;
    const rowGap = 52;
    const maxCount = Math.max(...sortedLevels.map((l) => buckets.get(l)!.length), 1);
    const totalHeight = maxCount * NODE_HEIGHT + (maxCount - 1) * rowGap;

    sortedLevels.forEach((lvl, colIdx) => {
      const colNodes = buckets.get(lvl)!;
      const colHeight = colNodes.length * NODE_HEIGHT + (colNodes.length - 1) * rowGap;
      const offsetY = Math.round((totalHeight - colHeight) / 2);

      colNodes.forEach((node, rowIdx) => {
        result.push({
          id: node.id,
          kind: node.kind,
          label: node.label,
          subtitle: node.subtitle,
          description: node.description,
          x: colIdx * (NODE_WIDTH + colGap),
          y: offsetY + rowIdx * (NODE_HEIGHT + rowGap),
          width: NODE_WIDTH,
          height: NODE_HEIGHT,
        });
      });
    });
  } else {
    const maxCount = Math.max(...sortedLevels.map((l) => buckets.get(l)!.length), 1);
    const totalWidth = maxCount * NODE_WIDTH + (maxCount - 1) * H_GAP;

    sortedLevels.forEach((lvl, rowIdx) => {
      const rowNodes = buckets.get(lvl)!;
      const rowWidth = rowNodes.length * NODE_WIDTH + (rowNodes.length - 1) * H_GAP;
      const offsetX = Math.round((totalWidth - rowWidth) / 2);

      rowNodes.forEach((node, colIdx) => {
        result.push({
          id: node.id,
          kind: node.kind,
          label: node.label,
          subtitle: node.subtitle,
          description: node.description,
          x: offsetX + colIdx * (NODE_WIDTH + H_GAP),
          y: rowIdx * (NODE_HEIGHT + V_GAP),
          width: NODE_WIDTH,
          height: NODE_HEIGHT,
        });
      });
    });
  }

  return result;
}

function layoutC4Diagram(
  nodes: RawNode[],
  boundaries: RawBoundary[],
  edges: RawEdge[],
): DiagramNodeModel[] {
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const positioned: DiagramNodeModel[] = [];

  // 1. Calcola dimensioni e posizioni interne di ogni Boundary
  interface LaidOutBoundary {
    boundary: RawBoundary;
    width: number;
    height: number;
    children: DiagramNodeModel[];
  }

  const laidOutBoundaries: LaidOutBoundary[] = boundaries.map((boundary) => {
    const internalIds = boundary.nodeIds.filter((id) => nodeById.has(id));
    const internalLevels = computeTopologicalLevels(internalIds, edges);
    const levelBuckets = new Map<number, string[]>();

    for (const id of internalIds) {
      const lvl = internalLevels.get(id) ?? 0;
      const list = levelBuckets.get(lvl) ?? [];
      list.push(id);
      levelBuckets.set(lvl, list);
    }

    const sortedLevels = Array.from(levelBuckets.keys()).sort((a, b) => a - b);
    const rows: string[][] = [];
    for (const lvl of sortedLevels) {
      const idsInLevel = levelBuckets.get(lvl)!;
      rows.push(...chunkRows(idsInLevel, 3));
    }

    const maxCols = Math.max(...rows.map((r) => r.length), 1);
    const innerWidth = maxCols * NODE_WIDTH + (maxCols - 1) * H_GAP;
    const innerHeight = rows.length * NODE_HEIGHT + Math.max(0, rows.length - 1) * V_GAP;
    const width = innerWidth + BOUNDARY_PAD_X * 2;
    const height = innerHeight + BOUNDARY_PAD_TOP + BOUNDARY_PAD_BOTTOM;

    const children: DiagramNodeModel[] = [];
    rows.forEach((rowIds, rowIdx) => {
      const rowWidth = rowIds.length * NODE_WIDTH + (rowIds.length - 1) * H_GAP;
      const startX = BOUNDARY_PAD_X + Math.round((innerWidth - rowWidth) / 2);
      const y = BOUNDARY_PAD_TOP + rowIdx * (NODE_HEIGHT + V_GAP);

      rowIds.forEach((id, colIdx) => {
        const raw = nodeById.get(id)!;
        children.push({
          id: raw.id,
          kind: raw.kind,
          label: raw.label,
          subtitle: raw.subtitle,
          description: raw.description,
          parentId: boundary.id,
          x: startX + colIdx * (NODE_WIDTH + H_GAP),
          y,
          width: NODE_WIDTH,
          height: NODE_HEIGHT,
        });
      });
    });

    return {boundary, width, height, children};
  });

  // 2. Separa nodi top-level fuori dai boundary: Attori (in alto), Sistemi centrali, Esterni/DB (in basso)
  const topLevelNodes = nodes.filter((n) => !n.boundaryId);
  const topActors = topLevelNodes.filter((n) => n.kind === 'person');
  const coreSystems = topLevelNodes.filter((n) => n.kind === 'system');
  const bottomNodes = topLevelNodes.filter((n) => n.kind !== 'person' && n.kind !== 'system');

  const actorRows = chunkRows(
    topActors.map((n) => n.id),
    3,
  );
  const coreRows = chunkRows(
    coreSystems.map((n) => n.id),
    3,
  );
  const bottomRows = chunkRows(
    bottomNodes.map((n) => n.id),
    4,
  );

  // Larghezza complessiva del canvas per centrare ogni banda verticalmente
  const rowWidthOf = (count: number) =>
    count > 0 ? count * NODE_WIDTH + (count - 1) * H_GAP : 0;

  const canvasWidth = Math.max(
    ...actorRows.map((r) => rowWidthOf(r.length)),
    ...coreRows.map((r) => rowWidthOf(r.length)),
    ...bottomRows.map((r) => rowWidthOf(r.length)),
    ...laidOutBoundaries.map((b) => b.width),
    NODE_WIDTH,
  );

  let cursorY = 0;

  const placeTopLevelRows = (rows: string[][]) => {
    for (const rowIds of rows) {
      const rw = rowWidthOf(rowIds.length);
      const startX = Math.round((canvasWidth - rw) / 2);
      rowIds.forEach((id, idx) => {
        const raw = nodeById.get(id)!;
        positioned.push({
          id: raw.id,
          kind: raw.kind,
          label: raw.label,
          subtitle: raw.subtitle,
          description: raw.description,
          x: startX + idx * (NODE_WIDTH + H_GAP),
          y: cursorY,
          width: NODE_WIDTH,
          height: NODE_HEIGHT,
        });
      });
      cursorY += NODE_HEIGHT + V_GAP;
    }
  };

  placeTopLevelRows(actorRows);
  placeTopLevelRows(coreRows);

  // 3. Posiziona i Boundary uno sotto l'altro centrati (perfetto per layer C4 / Clean Architecture)
  for (const item of laidOutBoundaries) {
    const bx = Math.round((canvasWidth - item.width) / 2);
    positioned.push({
      id: item.boundary.id,
      kind: 'boundary',
      label: item.boundary.label,
      x: bx,
      y: cursorY,
      width: item.width,
      height: item.height,
    });
    for (const child of item.children) {
      positioned.push(child);
    }
    cursorY += item.height + BOUNDARY_GAP;
  }

  // 4. Posiziona nodi esterni e database in basso
  placeTopLevelRows(bottomRows);

  return positioned;
}

function getAbsoluteCenter(
  node: DiagramNodeModel,
  nodeById: Map<string, DiagramNodeModel>,
): {cx: number; cy: number} {
  let absX = node.x;
  let absY = node.y;
  if (node.parentId) {
    const parent = nodeById.get(node.parentId);
    if (parent) {
      absX += parent.x;
      absY += parent.y;
    }
  }
  return {
    cx: absX + node.width / 2,
    cy: absY + node.height / 2,
  };
}

function buildRoutedEdges(
  rawEdges: RawEdge[],
  nodes: DiagramNodeModel[],
  direction: 'TB' | 'LR',
): DiagramEdgeModel[] {
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const routed: DiagramEdgeModel[] = [];

  rawEdges.forEach((edge, index) => {
    const src = nodeById.get(edge.source);
    const tgt = nodeById.get(edge.target);
    if (!src || !tgt) return;

    const sc = getAbsoluteCenter(src, nodeById);
    const tc = getAbsoluteCenter(tgt, nodeById);
    const dx = tc.cx - sc.cx;
    const dy = tc.cy - sc.cy;

    let sourceSide: HandleSide = direction === 'LR' ? 'right' : 'bottom';
    let targetSide: HandleSide = direction === 'LR' ? 'left' : 'top';

    if (direction === 'LR') {
      if (Math.abs(dx) < 40) {
        sourceSide = dy >= 0 ? 'bottom' : 'top';
        targetSide = dy >= 0 ? 'top' : 'bottom';
      } else if (dx < 0) {
        sourceSide = 'left';
        targetSide = 'right';
      }
    } else {
      if (Math.abs(dy) < 40) {
        sourceSide = dx >= 0 ? 'right' : 'left';
        targetSide = dx >= 0 ? 'left' : 'right';
      } else if (dy < 0) {
        sourceSide = 'top';
        targetSide = 'bottom';
      }
    }

    routed.push({
      id: `e-${index}-${edge.source}-${edge.target}`,
      source: edge.source,
      target: edge.target,
      label: edge.label,
      technology: edge.technology,
      sourceSide,
      targetSide,
    });
  });

  return routed;
}

/**
 * Punto di ingresso principale del dominio: trasforma qualsiasi blocco Mermaid
 * di `docs/*.md` in un `ArchitectureGraph` pronto per React Flow.
 */
export function buildArchitectureGraph(
  code: string,
  diagramKind: MermaidDiagramKind,
): ArchitectureGraph {
  const isC4 =
    diagramKind === 'C4Context' || diagramKind === 'C4Container' || diagramKind === 'C4Component';

  if (isC4) {
    const parsed = parseC4Diagram(code);
    const nodes = layoutC4Diagram(parsed.nodes, parsed.boundaries, parsed.edges);
    const edges = buildRoutedEdges(parsed.edges, nodes, 'TB');
    return {
      title: parsed.title || diagramKind,
      direction: 'TB',
      diagramKind,
      nodes,
      edges,
    };
  }

  const parsed = parseFlowchartDiagram(code);
  const nodes = layoutFlowchart(parsed.nodes, parsed.edges, parsed.direction);
  const edges = buildRoutedEdges(parsed.edges, nodes, parsed.direction);
  return {
    title: parsed.title,
    direction: parsed.direction,
    diagramKind,
    nodes,
    edges,
  };
}
