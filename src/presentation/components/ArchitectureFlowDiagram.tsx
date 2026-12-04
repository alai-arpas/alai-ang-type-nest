/**
 * Layer: Presentation (Visualizzatore interattivo C4 & Flow con React Flow)
 *
 * Riceve il sorgente Mermaid da `docs/*.md`, lo converte tramite il dominio puro
 * (`buildArchitectureGraph`) in nodi/archi posizionati senza sovrapposizioni e li
 * renderizza in una canvas interattiva (zoom, pan, fullscreen, ispezione nodi).
 */
import {useEffect, useMemo, useState} from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  ArrowRight,
  Box,
  Check,
  Code2,
  Copy,
  Cpu,
  Database,
  Eye,
  Globe,
  Layers,
  Maximize2,
  Minimize2,
  User,
  Workflow,
  X,
} from 'lucide-react';
import {
  buildArchitectureGraph,
  type DiagramNodeKind,
  type DiagramNodeModel,
  type HandleSide,
} from '../../domain/diagramGraph';
import type {MermaidDiagramKind} from '../../domain/docsCatalog';
import {copyToClipboard} from '../../infrastructure/architectClient';

interface ArchitectureFlowDiagramProps {
  code: string;
  diagramKind: MermaidDiagramKind;
}

interface C4NodeData extends Record<string, unknown> {
  label: string;
  kind: Exclude<DiagramNodeKind, 'boundary'>;
  subtitle?: string;
  description?: string;
  selectedNodeId: string | null;
  connectedIds: Set<string>;
}

interface BoundaryNodeData extends Record<string, unknown> {
  label: string;
}

const KIND_LABELS: Record<MermaidDiagramKind, string> = {
  C4Context: 'Diagramma C4 · Livello 1 (System Context)',
  C4Container: 'Diagramma C4 · Livello 2 (Container)',
  C4Component: 'Diagramma C4 · Livello 3 (Component)',
  flowchart: 'Diagramma di Flusso · Architettura',
  mermaid: 'Diagramma Architetturale',
};

const NODE_KIND_META: Record<
  Exclude<DiagramNodeKind, 'boundary'>,
  {
    typeLabel: string;
    cardClass: string;
    selectedRing: string;
    kickerClass: string;
    titleClass: string;
    subClass: string;
    iconClass: string;
  }
> = {
  person: {
    typeLabel: 'Attore',
    cardClass: 'border-slate-800 bg-slate-900 text-white',
    selectedRing: 'ring-2 ring-blue-500 ring-offset-2',
    kickerClass: 'text-slate-300',
    titleClass: 'text-white',
    subClass: 'text-slate-300',
    iconClass: 'text-blue-300',
  },
  system: {
    typeLabel: 'Sistema',
    cardClass: 'border-blue-800 bg-blue-700 text-white',
    selectedRing: 'ring-2 ring-blue-400 ring-offset-2',
    kickerClass: 'text-blue-100',
    titleClass: 'text-white',
    subClass: 'text-blue-100',
    iconClass: 'text-blue-100',
  },
  container: {
    typeLabel: 'Container',
    cardClass: 'border-blue-300 bg-white text-slate-900',
    selectedRing: 'ring-2 ring-blue-600 ring-offset-1',
    kickerClass: 'text-blue-700',
    titleClass: 'text-slate-950',
    subClass: 'text-slate-600',
    iconClass: 'text-blue-700',
  },
  database: {
    typeLabel: 'Database / Storage',
    cardClass: 'border-emerald-300 bg-emerald-50/90 text-emerald-950',
    selectedRing: 'ring-2 ring-emerald-600 ring-offset-1',
    kickerClass: 'text-emerald-700',
    titleClass: 'text-emerald-950',
    subClass: 'text-emerald-800',
    iconClass: 'text-emerald-700',
  },
  component: {
    typeLabel: 'Component',
    cardClass: 'border-slate-300 bg-white text-slate-900',
    selectedRing: 'ring-2 ring-blue-600 ring-offset-1',
    kickerClass: 'text-slate-500',
    titleClass: 'text-slate-950',
    subClass: 'text-slate-600',
    iconClass: 'text-blue-700',
  },
  external: {
    typeLabel: 'Sistema Esterno',
    cardClass: 'border-slate-300 bg-slate-100 text-slate-900',
    selectedRing: 'ring-2 ring-blue-600 ring-offset-1',
    kickerClass: 'text-slate-500',
    titleClass: 'text-slate-900',
    subClass: 'text-slate-600',
    iconClass: 'text-slate-600',
  },
  flow: {
    typeLabel: 'Nodo Flusso',
    cardClass: 'border-slate-300 bg-white text-slate-900',
    selectedRing: 'ring-2 ring-blue-600 ring-offset-1',
    kickerClass: 'text-blue-700',
    titleClass: 'text-slate-950',
    subClass: 'text-slate-600',
    iconClass: 'text-blue-700',
  },
};

function renderKindIcon(kind: Exclude<DiagramNodeKind, 'boundary'>, className: string) {
  switch (kind) {
    case 'person':
      return <User className={className} aria-hidden="true" />;
    case 'system':
      return <Layers className={className} aria-hidden="true" />;
    case 'container':
      return <Box className={className} aria-hidden="true" />;
    case 'database':
      return <Database className={className} aria-hidden="true" />;
    case 'component':
      return <Cpu className={className} aria-hidden="true" />;
    case 'external':
      return <Globe className={className} aria-hidden="true" />;
    case 'flow':
      return <Workflow className={className} aria-hidden="true" />;
  }
}

const HANDLE_STYLE = {
  width: 6,
  height: 6,
  background: 'transparent',
  border: 'none',
  pointerEvents: 'none' as const,
};

function C4CardNode({id, data}: NodeProps<Node<C4NodeData>>) {
  const style = NODE_KIND_META[data.kind];
  const isSelected = data.selectedNodeId === id;
  const isDimmed = data.selectedNodeId !== null && !isSelected && !data.connectedIds.has(id);

  return (
    <div
      data-testid={`flow-node-${id}`}
      className={`flex h-full w-full flex-col justify-center rounded-xl border px-3.5 py-2.5 shadow-xs transition-all cursor-pointer ${style.cardClass} ${
        isSelected ? style.selectedRing : ''
      } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
    >
      <Handle id="t-top" type="target" position={Position.Top} style={HANDLE_STYLE} />
      <Handle id="s-top" type="source" position={Position.Top} style={HANDLE_STYLE} />
      <Handle id="t-bottom" type="target" position={Position.Bottom} style={HANDLE_STYLE} />
      <Handle id="s-bottom" type="source" position={Position.Bottom} style={HANDLE_STYLE} />
      <Handle id="t-left" type="target" position={Position.Left} style={HANDLE_STYLE} />
      <Handle id="s-left" type="source" position={Position.Left} style={HANDLE_STYLE} />
      <Handle id="t-right" type="target" position={Position.Right} style={HANDLE_STYLE} />
      <Handle id="s-right" type="source" position={Position.Right} style={HANDLE_STYLE} />

      <div className="flex items-center gap-1.5 text-[11px] font-medium">
        {renderKindIcon(data.kind, `h-3.5 w-3.5 shrink-0 ${style.iconClass}`)}
        <span className={`truncate ${style.kickerClass}`}>{style.typeLabel}</span>
      </div>

      <p className={`mt-1 line-clamp-2 text-[13px] font-semibold leading-snug ${style.titleClass}`}>
        {data.label}
      </p>

      {data.subtitle && data.subtitle !== style.typeLabel && (
        <p className={`mt-0.5 truncate font-mono text-[10.5px] ${style.subClass}`}>
          {data.subtitle}
        </p>
      )}
    </div>
  );
}

function C4BoundaryNode({data}: NodeProps<Node<BoundaryNodeData>>) {
  return (
    <div className="h-full w-full rounded-xl border border-dashed border-slate-300 bg-slate-100/60 px-4 py-3">
      <p className="font-mono text-[11px] font-semibold text-slate-600">{data.label}</p>
    </div>
  );
}

const NODE_TYPES = {
  c4Card: C4CardNode,
  c4Boundary: C4BoundaryNode,
};

function handleId(prefix: 's' | 't', side: HandleSide): string {
  return `${prefix}-${side}`;
}

export function ArchitectureFlowDiagram({code, diagramKind}: ArchitectureFlowDiagramProps) {
  const [viewMode, setViewMode] = useState<'diagram' | 'source'>('diagram');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const graph = useMemo(() => buildArchitectureGraph(code, diagramKind), [code, diagramKind]);

  // Chiudi la modalità schermo intero con Esc
  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const connectedIds = useMemo(() => {
    const set = new Set<string>();
    if (!selectedNodeId) return set;
    for (const edge of graph.edges) {
      if (edge.source === selectedNodeId) set.add(edge.target);
      if (edge.target === selectedNodeId) set.add(edge.source);
    }
    return set;
  }, [graph.edges, selectedNodeId]);

  const nodeMap = useMemo(
    () => new Map<string, DiagramNodeModel>(graph.nodes.map((n) => [n.id, n])),
    [graph.nodes],
  );

  const rfNodes = useMemo<Node[]>(() => {
    // I nodi boundary devono precedere i figli nell'array React Flow
    const ordered = [
      ...graph.nodes.filter((n) => n.kind === 'boundary'),
      ...graph.nodes.filter((n) => n.kind !== 'boundary'),
    ];

    return ordered.map((n) => {
      if (n.kind === 'boundary') {
        return {
          id: n.id,
          type: 'c4Boundary',
          position: {x: n.x, y: n.y},
          style: {width: n.width, height: n.height},
          draggable: false,
          selectable: false,
          focusable: false,
          data: {label: n.label},
        };
      }

      return {
        id: n.id,
        type: 'c4Card',
        parentId: n.parentId,
        extent: n.parentId ? ('parent' as const) : undefined,
        position: {x: n.x, y: n.y},
        style: {width: n.width, height: n.height},
        draggable: false,
        data: {
          label: n.label,
          kind: n.kind,
          subtitle: n.subtitle,
          description: n.description,
          selectedNodeId,
          connectedIds,
        },
      };
    });
  }, [graph.nodes, selectedNodeId, connectedIds]);

  const rfEdges = useMemo<Edge[]>(() => {
    return graph.edges.map((edge) => {
      const isHighlighted =
        selectedNodeId !== null &&
        (edge.source === selectedNodeId || edge.target === selectedNodeId);
      const isDimmed = selectedNodeId !== null && !isHighlighted;
      const edgeText = isHighlighted
        ? [edge.label, edge.technology].filter(Boolean).join(' · ')
        : (edge.label ?? edge.technology ?? '');

      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        sourceHandle: handleId('s', edge.sourceSide),
        targetHandle: handleId('t', edge.targetSide),
        type: 'smoothstep',
        pathOptions: {borderRadius: 12},
        zIndex: isHighlighted ? 20 : 1,
        animated: isHighlighted,
        label: edgeText || undefined,
        labelStyle: {
          fill: isHighlighted ? '#1d4ed8' : '#334155',
          fontSize: 11,
          fontWeight: isHighlighted ? 600 : 500,
          fontFamily: 'Plus Jakarta Sans, system-ui, sans-serif',
        },
        labelBgStyle: {
          fill: isHighlighted ? '#eff6ff' : '#ffffff',
          fillOpacity: 0.96,
          stroke: isHighlighted ? '#93c5fd' : '#e2e8f0',
          strokeWidth: 1,
        },
        labelBgPadding: [6, 3] as [number, number],
        labelBgBorderRadius: 6,
        style: {
          stroke: isHighlighted ? '#1d4ed8' : '#64748b',
          strokeWidth: isHighlighted ? 2.2 : 1.4,
          opacity: isDimmed ? 0.22 : 1,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isHighlighted ? '#1d4ed8' : '#64748b',
          width: 16,
          height: 16,
        },
      };
    });
  }, [graph.edges, selectedNodeId]);

  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) ?? null : null;

  const selectedRelations = useMemo(() => {
    if (!selectedNodeId) return {incoming: [], outgoing: []};
    const incoming = graph.edges
      .filter((e) => e.target === selectedNodeId)
      .map((e) => ({
        node: nodeMap.get(e.source),
        label: [e.label, e.technology].filter(Boolean).join(' · '),
      }))
      .filter((item): item is {node: DiagramNodeModel; label: string} => Boolean(item.node));

    const outgoing = graph.edges
      .filter((e) => e.source === selectedNodeId)
      .map((e) => ({
        node: nodeMap.get(e.target),
        label: [e.label, e.technology].filter(Boolean).join(' · '),
      }))
      .filter((item): item is {node: DiagramNodeModel; label: string} => Boolean(item.node));

    return {incoming, outgoing};
  }, [graph.edges, nodeMap, selectedNodeId]);

  // Altezza proporzionata al grafo così i diagrammi piccoli restano compatti e quelli C4 profondi restano leggibili
  const inlineCanvasHeight = useMemo(() => {
    const boundaryCount = graph.nodes.filter((n) => n.kind === 'boundary').length;
    if (diagramKind === 'flowchart') return 380;
    if (boundaryCount >= 2) return 620;
    if (graph.nodes.length >= 7) return 600;
    return 460;
  }, [diagramKind, graph.nodes]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const renderCanvas = (heightClassOrStyle: {height: string | number}) => (
    <div style={heightClassOrStyle} className="w-full bg-slate-50/70">
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={NODE_TYPES}
        fitView
        fitViewOptions={{padding: 0.08, maxZoom: 1.05}}
        minZoom={0.35}
        maxZoom={1.75}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
        onNodeClick={(_evt, node) => {
          if (node.type === 'c4Boundary') return;
          setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
        }}
        onPaneClick={() => setSelectedNodeId(null)}
      >
        <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="#cbd5e1" />
        <Controls showInteractive={false} position="bottom-left" />
      </ReactFlow>
    </div>
  );

  const renderInspectorBar = () => {
    if (!selectedNode || selectedNode.kind === 'boundary') {
      return (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
          <span>
            Clicca su un nodo per evidenziare i collegamenti e leggere i dettagli · Usa rotella o
            controlli in basso a sinistra per zoom e adattamento.
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            {graph.nodes.filter((n) => n.kind !== 'boundary').length} nodi · {graph.edges.length}{' '}
            relazioni
          </span>
        </div>
      );
    }

    const meta = NODE_KIND_META[selectedNode.kind];

    return (
      <div
        data-testid="flow-node-inspector"
        className="border-t border-slate-200 bg-blue-50/40 px-4 py-3.5 text-xs text-slate-700"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
              <span className="font-semibold text-blue-700">{meta.typeLabel}</span>
              {selectedNode.subtitle && selectedNode.subtitle !== meta.typeLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-700">{selectedNode.subtitle}</span>
                </>
              )}
            </div>
            <p className="mt-0.5 text-sm font-semibold text-slate-950">{selectedNode.label}</p>
            {selectedNode.description && (
              <p className="mt-1 max-w-3xl leading-relaxed text-slate-700">
                {selectedNode.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSelectedNodeId(null)}
            aria-label="Chiudi dettaglio nodo"
            className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {(selectedRelations.incoming.length > 0 || selectedRelations.outgoing.length > 0) && (
          <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-200/80 pt-2.5 sm:grid-cols-2">
            <div>
              <p className="font-medium text-slate-500">Riceve da</p>
              {selectedRelations.incoming.length === 0 ? (
                <p className="mt-1 text-slate-400">Nessun nodo in ingresso</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {selectedRelations.incoming.map((rel, idx) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedNodeId(rel.node.id)}
                        className="font-medium text-blue-700 hover:underline cursor-pointer"
                      >
                        {rel.node.label}
                      </button>
                      {rel.label && (
                        <>
                          <ArrowRight className="h-3 w-3 text-slate-400 shrink-0" aria-hidden="true" />
                          <span className="text-slate-600">{rel.label}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <p className="font-medium text-slate-500">Comunica con</p>
              {selectedRelations.outgoing.length === 0 ? (
                <p className="mt-1 text-slate-400">Nessun nodo in uscita</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {selectedRelations.outgoing.map((rel, idx) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedNodeId(rel.node.id)}
                        className="font-medium text-blue-700 hover:underline cursor-pointer"
                      >
                        {rel.node.label}
                      </button>
                      {rel.label && (
                        <>
                          <ArrowRight className="h-3 w-3 text-slate-400 shrink-0" aria-hidden="true" />
                          <span className="text-slate-600">{rel.label}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div
        data-testid={`flow-block-${diagramKind}`}
        className="my-6 overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
          <div className="min-w-0">
            <span className="font-mono text-xs font-semibold text-slate-800">
              {KIND_LABELS[diagramKind]}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {viewMode === 'diagram' && (
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Espandi</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setViewMode((prev) => (prev === 'diagram' ? 'source' : 'diagram'))}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              {viewMode === 'diagram' ? (
                <>
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sorgente Mermaid</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Diagramma</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copiato</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copia</span>
                </>
              )}
            </button>
          </div>
        </div>

        {viewMode === 'source' ? (
          <pre className="overflow-x-auto bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
            <code>{code}</code>
          </pre>
        ) : (
          <>
            {renderCanvas({height: inlineCanvasHeight})}
            {renderInspectorBar()}
          </>
        )}
      </div>

      {/* Modale Schermo Intero per studio comodo del diagramma */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={KIND_LABELS[diagramKind]}
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6"
        >
          <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3">
              <div>
                <p className="font-mono text-xs font-semibold text-slate-800">
                  {KIND_LABELS[diagramKind]}
                </p>
                {graph.title && graph.title !== diagramKind && (
                  <p className="text-xs text-slate-500">{graph.title}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 cursor-pointer"
              >
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Chiudi</span>
              </button>
            </div>
            <div className="min-h-0 flex-1">
              {renderCanvas({height: '100%'})}
            </div>
            {renderInspectorBar()}
          </div>
        </div>
      )}
    </>
  );
}
