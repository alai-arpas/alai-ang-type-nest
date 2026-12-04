import {useMemo, useState} from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  ARCHITECTURE_LAYERS,
  type ArchitectureLayer,
  type Passo2Step,
  buildEslintBoundariesConfig,
  buildNxJson,
  buildTsConfigBase,
  sanitizeNxScope,
  validateDependencyBoundary,
} from '../../domain/nxArchitecture';
import {copyToClipboard, downloadTextFile} from '../../infrastructure/architectClient';

interface Passo2NxStudioProps {
  nxScope: string;
  repoSlug: string;
  steps: Passo2Step[];
  completedStepIds: string[];
  percentage: number;
  allDone: boolean;
  onNxScopeChange: (scope: string) => void;
  onToggleStep: (stepId: string) => void;
}

type ConfigTab = 'nx' | 'tsconfig' | 'eslint';

export function Passo2NxStudio({
  nxScope,
  repoSlug,
  steps,
  completedStepIds,
  percentage,
  allDone,
  onNxScopeChange,
  onToggleStep,
}: Passo2NxStudioProps) {
  const [sourceLayer, setSourceLayer] = useState<ArchitectureLayer>('domain');
  const [targetLayer, setTargetLayer] = useState<ArchitectureLayer>('infrastructure');
  const [activeConfigTab, setActiveConfigTab] = useState<ConfigTab>('tsconfig');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const normalizedScope = sanitizeNxScope(nxScope);

  const boundaryCheck = useMemo(
    () => validateDependencyBoundary(sourceLayer, targetLayer),
    [sourceLayer, targetLayer],
  );

  const configFiles = useMemo(
    () => ({
      nx: {filename: 'nx.json', content: buildNxJson()},
      tsconfig: {filename: 'tsconfig.base.json', content: buildTsConfigBase(normalizedScope)},
      eslint: {filename: 'eslint.config.mjs', content: buildEslintBoundariesConfig()},
    }),
    [normalizedScope],
  );

  const activeFile = configFiles[activeConfigTab];

  const handleCopy = async (key: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  return (
    <div id="passo-2-nx" className="scroll-mt-20">
      {/* Sezione 1: Validatore Interattivo Module Boundaries + Mappa Librerie */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-xs font-medium text-slate-500">
          01. Clean Architecture &amp; Nx Module Boundaries
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Verifica le dipendenze DDD prima di scrivere codice
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Nel monorepo Nx i layer di Clean Architecture sono protetti da tag ESLint ufficiali (
          <code className="font-mono text-xs">@nx/enforce-module-boundaries</code>). Testa qualsiasi
          coppia sorgente → destinazione per capire cosa è permesso e come applicare Dependency
          Inversion.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Mappa 4 librerie Nx */}
          <div className="min-w-0 lg:col-span-6">
            <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {ARCHITECTURE_LAYERS.map((layer) => (
                <li key={layer.id} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-blue-700">
                      @{normalizedScope}/{layer.importSuffix}
                    </span>
                    <span className="font-mono">{layer.nxTag}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-950">{layer.label}</p>
                  <p className="mt-1 font-mono text-xs text-slate-500">{layer.folder}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {layer.responsibility}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Simulatore regole dipendenza */}
          <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
            <h3 className="text-base font-semibold text-slate-950">
              Simulatore @nx/enforce-module-boundaries
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Seleziona quale libreria sta provando a importare un&apos;altra libreria.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="source-layer-select"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Libreria sorgente (importa da)
                </label>
                <select
                  id="source-layer-select"
                  value={sourceLayer}
                  onChange={(e) => setSourceLayer(e.target.value as ArchitectureLayer)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {ARCHITECTURE_LAYERS.map((layer) => (
                    <option key={layer.id} value={layer.id}>
                      {layer.label} ({layer.nxTag})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="target-layer-select"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Libreria destinazione (importata)
                </label>
                <select
                  id="target-layer-select"
                  value={targetLayer}
                  onChange={(e) => setTargetLayer(e.target.value as ArchitectureLayer)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {ARCHITECTURE_LAYERS.map((layer) => (
                    <option key={layer.id} value={layer.id}>
                      {layer.label} ({layer.nxTag})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div
              data-testid="boundary-verdict"
              role="status"
              className={`mt-6 rounded-xl border p-5 ${
                boundaryCheck.allowed
                  ? 'border-emerald-200 bg-emerald-50'
                  : 'border-red-200 bg-red-50'
              }`}
            >
              <div className="flex items-start gap-3">
                {boundaryCheck.allowed ? (
                  <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-5 w-5 text-red-700 shrink-0" aria-hidden="true" />
                )}

                <div className="min-w-0">
                  <p
                    className={`font-mono text-xs font-semibold ${
                      boundaryCheck.allowed ? 'text-emerald-900' : 'text-red-900'
                    }`}
                  >
                    {boundaryCheck.allowed ? 'CONSENTITO' : 'BLOCCATO DA ESLINT'} ·{' '}
                    {boundaryCheck.ruleSummary}
                  </p>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      boundaryCheck.allowed ? 'text-emerald-950' : 'text-red-950'
                    }`}
                  >
                    {boundaryCheck.explanation}
                  </p>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      boundaryCheck.allowed ? 'text-emerald-800' : 'text-red-800'
                    }`}
                  >
                    <strong className="font-semibold">Azione architetturale:</strong>{' '}
                    {boundaryCheck.remediation}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <p className="text-xs font-semibold text-slate-700">
                Albero target del monorepo ({repoSlug})
              </p>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-200">
{`${repoSlug}/
├── PROMPT.md
├── README.md
├── nx.json
├── tsconfig.base.json
├── eslint.config.mjs
└── libs/
    ├── shared/domain/           # @${normalizedScope}/domain (type:domain)
    ├── learning/application/    # @${normalizedScope}/application (type:application)
    ├── learning/infrastructure/ # @${normalizedScope}/infrastructure (type:infrastructure)
    └── ui/design-system/        # @${normalizedScope}/ui (type:presentation)`}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Sezione 2: Generatore file di configurazione Nx + TS Strict + ESLint */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-slate-500">
                02. File di Configurazione Monorepo
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                nx.json, tsconfig.base.json ed eslint.config.mjs
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Personalizza lo scope degli import TypeScript (es.{' '}
                <code className="font-mono text-xs">@{normalizedScope}/domain</code>) e scarica i
                tre file pronti per il tuo workspace Nx.
              </p>
            </div>

            <div className="w-full sm:w-56">
              <label htmlFor="nx-scope-input" className="block text-xs font-semibold text-slate-700">
                Scope librerie Nx
              </label>
              <input
                id="nx-scope-input"
                type="text"
                value={nxScope}
                onChange={(e) => onNxScopeChange(e.target.value)}
                placeholder="alai"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
              <div
                role="tablist"
                aria-label="File configurazione Nx"
                className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeConfigTab === 'tsconfig'}
                  onClick={() => setActiveConfigTab('tsconfig')}
                  className={`rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeConfigTab === 'tsconfig'
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  tsconfig.base.json
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeConfigTab === 'nx'}
                  onClick={() => setActiveConfigTab('nx')}
                  className={`rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeConfigTab === 'nx'
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  nx.json
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeConfigTab === 'eslint'}
                  onClick={() => setActiveConfigTab('eslint')}
                  className={`rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeConfigTab === 'eslint'
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  eslint.config.mjs
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleCopy(activeFile.filename, activeFile.content)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === activeFile.filename ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">Copiato</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copia {activeFile.filename}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => downloadTextFile(activeFile.filename, activeFile.content)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Scarica</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-b-xl bg-slate-950 p-5">
              <pre
                data-testid="nx-config-preview"
                className="max-h-[420px] overflow-auto font-mono text-xs leading-6 text-slate-100 whitespace-pre"
              >
                {activeFile.content}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Sezione 3: Checklist Operativa Passo 2 */}
      <section id="guida-passo-2" className="scroll-mt-20 border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-slate-500">03. Comandi CLI Passo 2</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Crea il Monorepo Nx dedicato in 4 passaggi verificati
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Crea la nuova cartella <code className="font-mono text-xs">{repoSlug}</code>{' '}
                <strong>fuori</strong> dalla palestra{' '}
                <code className="font-mono text-xs">alai-ang-type-nest</code>, verifica i test e
                poi pubblica sul repository dedicato su{' '}
                <code className="font-mono text-xs">main</code>.
              </p>
            </div>

            <div className="w-full sm:w-56">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Progresso Passo 2</span>
                <span className="font-mono tabular-nums text-slate-900">{percentage}%</span>
              </div>
              <div
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-valuenow={percentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Avanzamento configurazione Monorepo Nx"
              >
                <div
                  className="h-full rounded-full bg-blue-700 transition-all duration-200"
                  style={{width: `${percentage}%`}}
                />
              </div>
            </div>
          </div>

          <ol className="mt-8 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {steps.map((step) => {
              const isDone = completedStepIds.includes(step.id);
              return (
                <li key={step.id} className="p-6">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex min-w-0 items-start gap-4 lg:max-w-xl">
                      <div className="pt-0.5 shrink-0">
                        <input
                          id={`check-${step.id}`}
                          type="checkbox"
                          checked={isDone}
                          onChange={() => onToggleStep(step.id)}
                          aria-label={`Segna come completato: ${step.title}`}
                          className="h-5 w-5 rounded border-slate-300 text-blue-700 focus:ring-blue-600 cursor-pointer"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-slate-700 tabular-nums">
                            Passaggio {step.number}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{isDone ? 'Completato' : 'Da eseguire'}</span>
                        </div>

                        <label
                          htmlFor={`check-${step.id}`}
                          className={`mt-1 block text-base font-semibold cursor-pointer ${
                            isDone ? 'text-slate-500 line-through' : 'text-slate-950'
                          }`}
                        >
                          {step.title}
                        </label>

                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                          {step.description}
                        </p>

                        <p className="mt-2 break-words text-xs text-slate-600">
                          <strong className="font-semibold text-slate-800">Verifica:</strong>{' '}
                          {step.verificationHint}
                        </p>

                        <a
                          href={step.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                        >
                          <span>{step.officialLabel}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                    </div>

                    <div className="w-full lg:w-[460px] shrink-0">
                      <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                        <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2">
                          <span className="font-mono text-[11px] text-slate-400">Terminale Nx</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(step.id, step.command)}
                            aria-label={`Copia comando Nx passaggio ${step.number}`}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 transition-colors hover:text-white cursor-pointer"
                          >
                            {copiedKey === step.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                                <span className="text-emerald-300">Copiato</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Copia</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                          {step.command}
                        </pre>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {allDone && (
            <div
              role="status"
              className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-emerald-950">
                  Passo 2 completato: Monorepo Nx e confini DDD verificati
                </p>
                <p className="mt-0.5 text-xs text-emerald-800">
                  Ora siamo pronti per il Passo 3: generazione dell&apos;app frontend Angular con
                  Angular CLI, Angular Material e primi Angular Signals.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
