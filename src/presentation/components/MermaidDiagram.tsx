import {useEffect, useId, useRef, useState} from 'react';
import {AlertCircle, Check, Code2, Copy, Eye} from 'lucide-react';
import mermaid from 'mermaid';
import type {MermaidDiagramKind} from '../../domain/docsCatalog';
import {copyToClipboard} from '../../infrastructure/architectClient';

interface MermaidDiagramProps {
  code: string;
  diagramKind: MermaidDiagramKind;
}

const KIND_LABELS: Record<MermaidDiagramKind, string> = {
  C4Context: 'Diagramma C4 · Livello 1 (System Context)',
  C4Container: 'Diagramma C4 · Livello 2 (Container)',
  C4Component: 'Diagramma C4 · Livello 3 (Component)',
  flowchart: 'Diagramma di Flusso · Sincronizzazione',
  mermaid: 'Diagramma Mermaid',
};

let mermaidInitialized = false;

function ensureMermaidInit() {
  if (mermaidInitialized) return;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'default',
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, sans-serif',
    flowchart: {
      useMaxWidth: true,
      htmlLabels: true,
      curve: 'basis',
    },
    c4: {
      useMaxWidth: true,
      diagramMarginX: 32,
      diagramMarginY: 20,
      c4ShapeMargin: 80,
      c4ShapePadding: 24,
      messageFontSize: 12,
    },
  });
  mermaidInitialized = true;
}

export function MermaidDiagram({code, diagramKind}: MermaidDiagramProps) {
  const reactId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<'diagram' | 'source'>('diagram');
  const [renderError, setRenderError] = useState<string | null>(null);
  const [rendering, setRendering] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (viewMode !== 'diagram') return;
    let cancelled = false;
    setRendering(true);
    setRenderError(null);

    const safeId = `mmd-${reactId.replace(/[^a-zA-Z0-9]/g, '')}-${Date.now()}`;

    const renderSvg = async () => {
      try {
        ensureMermaidInit();
        const {svg} = await mermaid.render(safeId, code);
        if (cancelled) return;

        const target = containerRef.current;
        if (!target) return;

        const parsed = new DOMParser().parseFromString(svg, 'text/html');
        const svgElement = parsed.body.querySelector('svg');
        if (!svgElement) {
          throw new Error('SVG non generato dal renderer Mermaid.');
        }
        svgElement.style.maxWidth = '100%';
        svgElement.style.height = 'auto';
        const adopted = document.importNode(svgElement, true);
        target.replaceChildren(adopted);
      } catch (err) {
        if (cancelled) return;
        setRenderError(
          err instanceof Error ? err.message : 'Impossibile renderizzare il diagramma Mermaid.',
        );
      } finally {
        if (!cancelled) {
          setRendering(false);
        }
      }
    };

    void renderSvg();

    return () => {
      cancelled = true;
    };
  }, [code, reactId, viewMode]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      data-testid={`mermaid-block-${diagramKind}`}
      className="my-6 overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
        <span className="font-mono text-xs font-semibold text-slate-700">
          {KIND_LABELS[diagramKind]}
        </span>
        <div className="flex items-center gap-2 shrink-0">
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
        <div className="overflow-x-auto bg-white p-4 sm:p-6">
          {renderError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Rendering grafico non disponibile in questo browser</p>
                <p className="mt-1 opacity-80">{renderError}</p>
              </div>
            </div>
          ) : (
            <>
              {rendering && (
                <p className="py-6 text-center text-xs text-slate-400">
                  Rendering diagramma C4 in corso...
                </p>
              )}
              <div
                ref={containerRef}
                data-testid={`mermaid-svg-${diagramKind}`}
                className="flex justify-center [&_svg]:mx-auto [&_svg]:max-w-full"
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
