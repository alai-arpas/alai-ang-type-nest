import {useMemo, useState} from 'react';
import {BookOpen, Check, Code2, Copy, Download, ExternalLink, Eye} from 'lucide-react';
import doc01Raw from '../../../docs/01-relazione-app-e-github.md?raw';
import doc02Raw from '../../../docs/02-architettura-c4-attuale.md?raw';
import doc03Raw from '../../../docs/03-architettura-c4-target-monorepo.md?raw';
import doc04Raw from '../../../docs/04-scelte-tecnologiche-palestra.md?raw';
import doc05Raw from '../../../docs/05-guida-stack-leggero-react.md?raw';
import docIndexRaw from '../../../docs/README.md?raw';
import {
  DOCS_MANIFEST,
  type DocId,
  parseDocMarkdown,
  parseInlineTokens,
  resolveRelativeDocLink,
} from '../../domain/docsCatalog';
import {copyToClipboard, downloadTextFile} from '../../infrastructure/architectClient';
import {ArchitectureFlowDiagram} from './ArchitectureFlowDiagram';

const RAW_DOCS_MAP: Record<DocId, string> = {
  'relazione-github': doc01Raw,
  'c4-attuale': doc02Raw,
  'c4-target': doc03Raw,
  'scelte-palestra': doc04Raw,
  'guida-stack-react': doc05Raw,
  'docs-index': docIndexRaw,
};

interface InlineRichTextProps {
  text: string;
  onSelectDoc: (id: DocId) => void;
}

function InlineRichText({text, onSelectDoc}: InlineRichTextProps) {
  const tokens = useMemo(() => parseInlineTokens(text), [text]);

  return (
    <>
      {tokens.map((tok, idx) => {
        if (tok.type === 'strong') {
          return (
            <strong key={idx} className="font-semibold text-slate-900">
              {tok.value}
            </strong>
          );
        }
        if (tok.type === 'em') {
          return (
            <em key={idx} className="italic text-slate-800">
              {tok.value}
            </em>
          );
        }
        if (tok.type === 'code') {
          return (
            <code
              key={idx}
              className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-slate-800"
            >
              {tok.value}
            </code>
          );
        }
        if (tok.type === 'link') {
          const internalDocId = !tok.external ? resolveRelativeDocLink(tok.href) : null;
          if (internalDocId) {
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectDoc(internalDocId)}
                className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-800 cursor-pointer"
              >
                {tok.label}
              </button>
            );
          }
          return (
            <a
              key={idx}
              href={tok.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-blue-700 underline underline-offset-2 hover:text-blue-800"
            >
              <span>{tok.label}</span>
              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          );
        }
        return <span key={idx}>{tok.value}</span>;
      })}
    </>
  );
}

export function DocsArchitectureHub() {
  const [activeDocId, setActiveDocId] = useState<DocId>('relazione-github');
  const [viewMode, setViewMode] = useState<'rendered' | 'markdown'>('rendered');
  const [copied, setCopied] = useState<boolean>(false);

  const activeMeta = useMemo(
    () => DOCS_MANIFEST.find((d) => d.id === activeDocId) ?? DOCS_MANIFEST[0],
    [activeDocId],
  );

  const rawMarkdown = RAW_DOCS_MAP[activeDocId];
  const parsedBlocks = useMemo(() => parseDocMarkdown(rawMarkdown), [rawMarkdown]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(rawMarkdown);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const downloadFilename = activeMeta.filename.split('/').pop() ?? 'README.md';

  return (
    <section
      id="docs-architettura"
      className="scroll-mt-20 border-t border-slate-200 bg-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Documentazione Architetturale · Cartella docs/ &amp; Diagrammi C4
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Mappa Repository &amp; Diagrammi C4 interattivi
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Consulta direttamente in questa palestra i documenti salvati nella cartella{' '}
              <code className="font-mono text-xs">docs/</code> del repository, con rendering grafico
              live di tutti i diagrammi <strong>C4 (Context, Container, Component)</strong>.
            </p>
          </div>
          <p className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
            6 documenti · 9 diagrammi interattivi
          </p>
        </div>

        {/* Document Switcher */}
        <div
          role="tablist"
          aria-label="Documenti architetturali in docs/"
          className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {DOCS_MANIFEST.map((doc) => {
            const active = doc.id === activeDocId;
            return (
              <button
                key={doc.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`doc-tab-${doc.id}`}
                onClick={() => {
                  setActiveDocId(doc.id);
                  setViewMode('rendered');
                }}
                className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-blue-700 bg-blue-50/70 text-slate-950'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-blue-700">Doc {doc.code}</span>
                  <span className="font-mono text-[11px] text-slate-500">{doc.diagramSummary}</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-950">{doc.shortTitle}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{doc.summary}</p>
              </button>
            );
          })}
        </div>

        {/* Document Viewer Container */}
        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-5 sm:py-3.5">
            <div className="inline-flex items-center gap-2 min-w-0">
              <BookOpen className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
              <span
                data-testid="docs-active-filename"
                className="font-mono text-xs font-semibold text-slate-800 break-all"
              >
                {activeMeta.filename}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="docs-toggle-mode"
                onClick={() =>
                  setViewMode((prev) => (prev === 'rendered' ? 'markdown' : 'rendered'))
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap cursor-pointer sm:px-3"
              >
                {viewMode === 'rendered' ? (
                  <>
                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Markdown</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Vista C4</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap cursor-pointer sm:px-3"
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

              <button
                type="button"
                onClick={() => downloadTextFile(downloadFilename, rawMarkdown)}
                className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap cursor-pointer sm:px-3"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Scarica .md</span>
              </button>
            </div>
          </div>

          {viewMode === 'markdown' ? (
            <pre
              data-testid="docs-raw-markdown"
              className="overflow-x-auto bg-slate-950 p-6 font-mono text-xs leading-relaxed text-slate-100"
            >
              <code>{rawMarkdown}</code>
            </pre>
          ) : (
            <article
              data-testid="docs-rendered-content"
              className="space-y-4 p-6 text-sm leading-relaxed text-slate-700 sm:p-8"
            >
              {parsedBlocks.map((block, index) => {
                if (block.type === 'heading') {
                  if (block.level === 1) {
                    return (
                      <h3
                        key={index}
                        className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl"
                      >
                        <InlineRichText text={block.text} onSelectDoc={setActiveDocId} />
                      </h3>
                    );
                  }
                  if (block.level === 2) {
                    return (
                      <h4
                        key={index}
                        className="pt-3 text-lg font-bold tracking-tight text-slate-950"
                      >
                        <InlineRichText text={block.text} onSelectDoc={setActiveDocId} />
                      </h4>
                    );
                  }
                  return (
                    <h5 key={index} className="pt-2 text-base font-semibold text-slate-900">
                      <InlineRichText text={block.text} onSelectDoc={setActiveDocId} />
                    </h5>
                  );
                }

                if (block.type === 'paragraph') {
                  return (
                    <p key={index} className="max-w-4xl leading-relaxed text-slate-700">
                      <InlineRichText text={block.text} onSelectDoc={setActiveDocId} />
                    </p>
                  );
                }

                if (block.type === 'divider') {
                  return <hr key={index} className="my-4 border-slate-200" />;
                }

                if (block.type === 'list') {
                  if (block.ordered) {
                    return (
                      <ol
                        key={index}
                        className="list-decimal space-y-2 pl-5 text-slate-700 marker:font-mono marker:text-slate-400"
                      >
                        {block.items.map((item, itemIdx) => (
                          <li key={itemIdx}>
                            <InlineRichText text={item} onSelectDoc={setActiveDocId} />
                          </li>
                        ))}
                      </ol>
                    );
                  }
                  return (
                    <ul
                      key={index}
                      className="list-disc space-y-2 pl-5 text-slate-700 marker:text-slate-400"
                    >
                      {block.items.map((item, itemIdx) => (
                        <li key={itemIdx}>
                          <InlineRichText text={item} onSelectDoc={setActiveDocId} />
                        </li>
                      ))}
                    </ul>
                  );
                }

                if (block.type === 'table') {
                  return (
                    <div
                      key={index}
                      className="my-4 overflow-x-auto rounded-lg border border-slate-200"
                    >
                      <table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-slate-900">
                            {block.headers.map((header, hIdx) => (
                              <th key={hIdx} className="px-4 py-3 font-semibold">
                                <InlineRichText text={header} onSelectDoc={setActiveDocId} />
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {block.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="align-top hover:bg-slate-50/70">
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="px-4 py-3 text-slate-700">
                                  <InlineRichText text={cell} onSelectDoc={setActiveDocId} />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                }

                if (block.type === 'mermaid') {
                  return (
                    <ArchitectureFlowDiagram
                      key={`${activeDocId}-${index}`}
                      code={block.code}
                      diagramKind={block.diagramKind}
                    />
                  );
                }

                return (
                  <pre
                    key={index}
                    className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-emerald-300"
                  >
                    <code>{block.code}</code>
                  </pre>
                );
              })}
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
