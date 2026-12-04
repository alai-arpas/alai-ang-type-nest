import {useMemo, useState} from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import {sanitizeNxScope} from '../../domain/nxArchitecture';
import {
  DEFAULT_RXJS_SPEC,
  SIMULATION_SCENARIOS,
  type FlatteningOperator,
  type Passo7Step,
  type ReactiveStrategyId,
  type RxjsArtifactKind,
  type RxjsStudioSpec,
  type SimulationScenarioId,
  type TimelineEventStatus,
  buildRxjsArtifactCode,
  buildRxjsCliCommand,
  simulateReactivePipeline,
} from '../../domain/rxjsInteropStudio';
import {copyToClipboard, downloadTextFile} from '../../infrastructure/architectClient';

interface Passo7RxjsStudioProps {
  nxScope: string;
  repoSlug: string;
  steps: Passo7Step[];
  completedStepIds: string[];
  percentage: number;
  allDone: boolean;
  onToggleStep: (stepId: string) => void;
}

const RXJS_ARTIFACT_TABS: Array<{
  kind: RxjsArtifactKind;
  label: string;
  shortDesc: string;
}> = [
  {kind: 'to-observable-search', label: 'toObservable + toSignal', shortDesc: 'Ricerca debounced'},
  {kind: 'rx-resource-interop', label: 'rxResource()', shortDesc: 'Async Signal loader'},
  {kind: 'signal-vs-rxjs-guard', label: 'Regole Signals vs RxJS', shortDesc: 'Contratto team'},
  {kind: 'marble-unit-test', label: 'Unit Test Marble', shortDesc: 'TestScheduler CI'},
];

const STRATEGY_OPTIONS: Array<{
  id: ReactiveStrategyId;
  label: string;
  subtitle: string;
}> = [
  {id: 'switchMap', label: 'switchMap', subtitle: 'Cancella richieste obsolete (ricerche)'},
  {id: 'exhaustMap', label: 'exhaustMap', subtitle: 'Blocca doppi click (submit form)'},
  {id: 'concatMap', label: 'concatMap', subtitle: 'Coda FIFO ordinata (salvataggi)'},
  {id: 'signal-naive', label: 'Naive (senza RxJS)', subtitle: 'fetch in parallelo senza cancellazione'},
];

const STATUS_STYLE: Record<TimelineEventStatus, {label: string; className: string}> = {
  completed: {label: 'COMPLETATA', className: 'text-emerald-700 font-semibold'},
  cancelled: {label: 'CANCELLATA', className: 'text-blue-700 font-semibold'},
  debounced: {label: 'DEBOUNCED', className: 'text-slate-500 font-semibold'},
  ignored: {label: 'IGNORATA', className: 'text-amber-700 font-semibold'},
  'stale-overwrite': {label: 'SOVRASCRITTA STALE', className: 'text-red-700 font-bold'},
};

export function Passo7RxjsStudio({
  nxScope,
  repoSlug,
  steps,
  completedStepIds,
  percentage,
  allDone,
  onToggleStep,
}: Passo7RxjsStudioProps) {
  const [spec, setSpec] = useState<RxjsStudioSpec>(DEFAULT_RXJS_SPEC);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive Race Condition & Operator Simulator state
  const [scenarioId, setScenarioId] = useState<SimulationScenarioId>('rapid-search');
  const [strategy, setStrategy] = useState<ReactiveStrategyId>('switchMap');
  const [simDebounceMs, setSimDebounceMs] = useState<number>(150);

  const normalizedScope = useMemo(() => sanitizeNxScope(nxScope), [nxScope]);
  const cliCommand = useMemo(
    () => buildRxjsCliCommand(spec, normalizedScope),
    [spec, normalizedScope],
  );
  const artifact = useMemo(
    () => buildRxjsArtifactCode(spec, normalizedScope),
    [spec, normalizedScope],
  );

  const activeScenario = useMemo(
    () => SIMULATION_SCENARIOS.find((s) => s.id === scenarioId) ?? SIMULATION_SCENARIOS[0],
    [scenarioId],
  );

  const simResult = useMemo(
    () => simulateReactivePipeline(strategy, simDebounceMs, activeScenario.events),
    [strategy, simDebounceMs, activeScenario],
  );

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    }
  };

  const downloadFilename = artifact.filename.split('/').pop() ?? 'catalog-search.store.ts';

  return (
    <div className="bg-slate-50">
      {/* 01. Generatore Pattern Signals + RxJS Interop */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">
              01. Angular Signals di Default + RxJS Mirato
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Stream Asincroni RxJS &amp; Interop con Angular Signals
            </h2>
          </div>
          <p className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
            @angular/core/rxjs-interop · Zero subscribe manuali
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Configuration Controls */}
          <div className="min-w-0 space-y-6 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Quando usare RxJS invece dei soli Signals
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Usa <strong className="text-slate-700">Angular Signals</strong> per stato locale e
                derivazioni (<code className="font-mono">signal</code>,{' '}
                <code className="font-mono">computed</code>). Introduci{' '}
                <strong className="text-slate-700">RxJS</strong> solo quando servono{' '}
                <code className="font-mono">debounceTime</code>, cancellazione HTTP (
                <code className="font-mono">switchMap</code>) o stream continui, rientrando subito
                in un Signal con <code className="font-mono">toSignal()</code>.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="rxjs-debounce-select"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Debounce ricerca
                </label>
                <select
                  id="rxjs-debounce-select"
                  value={spec.debounceMs}
                  onChange={(e) =>
                    setSpec((prev) => ({
                      ...prev,
                      debounceMs: Number(e.target.value) as 150 | 300 | 500,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value={150}>150 ms (reattivo)</option>
                  <option value={300}>300 ms (consigliato)</option>
                  <option value={500}>500 ms (rete mobile)</option>
                </select>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="rxjs-operator-select"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Operatore RxJS
                </label>
                <select
                  id="rxjs-operator-select"
                  value={spec.operator}
                  onChange={(e) =>
                    setSpec((prev) => ({
                      ...prev,
                      operator: e.target.value as FlatteningOperator,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="switchMap">switchMap (cancellazione)</option>
                  <option value="exhaustMap">exhaustMap (anti-doppio click)</option>
                  <option value="concatMap">concatMap (coda ordinata)</option>
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700">Artefatto da ispezionare</p>
              <div
                role="tablist"
                aria-label="Tipo di artefatto RxJS e Signals interop"
                className="mt-2 grid grid-cols-2 gap-2"
              >
                {RXJS_ARTIFACT_TABS.map((tab) => {
                  const active = spec.artifactKind === tab.kind;
                  return (
                    <button
                      key={tab.kind}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSpec((prev) => ({...prev, artifactKind: tab.kind}))}
                      className={`rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-blue-700 bg-blue-50/70 text-slate-950'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{tab.label}</span>
                      <span className="mt-0.5 block text-[11px] text-slate-500">
                        {tab.shortDesc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <label className="flex items-center justify-between gap-3 text-xs font-medium text-slate-700 cursor-pointer">
                <span>Includi retry con delay e catchError resiliente nello stream</span>
                <input
                  type="checkbox"
                  checked={spec.includeRetryAndCatch}
                  onChange={(e) =>
                    setSpec((prev) => ({...prev, includeRetryAndCatch: e.target.checked}))
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-blue-700 cursor-pointer"
                />
              </label>
            </div>

            <div className="rounded-lg bg-slate-900 p-4 text-slate-100">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Comando Nx / Angular CLI</span>
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('rxjs-cli-cmd', cliCommand)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'rxjs-cli-cmd' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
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
              <pre
                data-testid="rxjs-cli-command"
                className="mt-2 overflow-x-auto font-mono text-xs leading-relaxed text-emerald-300"
              >
                <code>{cliCommand}</code>
              </pre>
            </div>
          </div>

          {/* Right: Generated File Preview */}
          <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-950 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3">
              <span className="font-mono text-xs font-medium text-slate-200 break-all">
                {artifact.filename}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopy('rxjs-artifact', artifact.code)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                >
                  {copiedId === 'rxjs-artifact' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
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
                  onClick={() => downloadTextFile(downloadFilename, artifact.code)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-600 whitespace-nowrap cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Scarica</span>
                </button>
              </div>
            </div>

            <pre
              data-testid="rxjs-code-preview"
              className="flex-1 overflow-x-auto p-5 font-mono text-xs leading-relaxed text-slate-100"
            >
              <code>{artifact.code}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* 02. Simulatore Interattivo: Race Condition & Operatori RxJS */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-xs font-medium text-slate-500">
            02. Laboratorio Interattivo · Concorrenza Asincrona
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Simulatore Race Condition: switchMap vs exhaustMap vs concatMap
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Confronta cosa succede su richieste HTTP concorrenti quando usi un{' '}
            <code className="font-mono text-xs">fetch</code> senza cancellazione rispetto agli
            operatori ufficiali RxJS collegati a <code className="font-mono text-xs">toSignal()</code>.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Scenario & Strategy Selectors */}
            <div className="min-w-0 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold text-slate-700">1. Scenario asincrono</p>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  {SIMULATION_SCENARIOS.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setScenarioId(sc.id)}
                      className={`rounded-lg border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                        scenarioId === sc.id
                          ? 'border-blue-700 bg-white font-semibold text-slate-950'
                          : 'border-slate-200 bg-white/70 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="block">{sc.label}</span>
                      <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
                        {sc.summary}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">2. Strategia reattiva</p>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  {STRATEGY_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`strategy-${opt.id}`}
                      onClick={() => setStrategy(opt.id)}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                        strategy === opt.id
                          ? 'border-blue-700 bg-white font-semibold text-slate-950'
                          : 'border-slate-200 bg-white/70 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="font-mono">{opt.label}</span>
                      <span className="text-[11px] font-normal text-slate-500">{opt.subtitle}</span>
                    </button>
                  ))}
                </div>
              </div>

              {strategy === 'switchMap' && (
                <div>
                  <p className="text-xs font-semibold text-slate-700">3. debounceTime (ms)</p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {[0, 150, 300].map((ms) => (
                      <button
                        key={ms}
                        type="button"
                        onClick={() => setSimDebounceMs(ms)}
                        className={`rounded-lg border px-2 py-2 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                          simDebounceMs === ms
                            ? 'border-blue-700 bg-blue-700 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {ms} ms
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Simulation Verdict & Chronological Timeline */}
            <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
              <div
                data-testid="rxjs-sim-verdict"
                className={`rounded-xl border p-6 ${
                  simResult.severity === 'safe'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : simResult.severity === 'danger'
                      ? 'border-red-200 bg-red-50 text-red-950'
                      : 'border-amber-200 bg-amber-50 text-amber-950'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2">
                    {simResult.severity === 'safe' ? (
                      <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0" aria-hidden="true" />
                    ) : simResult.severity === 'danger' ? (
                      <ShieldAlert className="h-5 w-5 text-red-700 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0" aria-hidden="true" />
                    )}
                    <span className="text-sm font-bold">{simResult.verdictLabel}</span>
                  </div>

                  <a
                    href={simResult.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
                  >
                    <span>{simResult.officialLabel}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                <p className="mt-3 text-sm leading-relaxed opacity-90">{simResult.explanation}</p>

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-black/10 pt-4 text-xs">
                  <div className="min-w-0">
                    <p className="opacity-70">Chiamate HTTP</p>
                    <p
                      data-testid="sim-http-calls"
                      className="mt-0.5 font-mono text-base font-bold tabular-nums"
                    >
                      {simResult.httpCallsSent}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="opacity-70">Cancellate</p>
                    <p className="mt-0.5 font-mono text-base font-bold tabular-nums">
                      {simResult.cancelledCount}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="opacity-70">Valore finale UI</p>
                    <p
                      data-testid="sim-final-value"
                      className="mt-0.5 font-mono text-xs font-bold break-all sm:text-sm"
                    >
                      {simResult.finalDisplayedQuery}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-5 py-3.5">
                  <h3 className="text-sm font-semibold text-slate-950">
                    Cronologia emissioni sullo stream
                  </h3>
                </div>
                <ol data-testid="sim-timeline" className="divide-y divide-slate-200">
                  {simResult.timeline.map((ev) => {
                    const meta = STATUS_STYLE[ev.status];
                    return (
                      <li key={`${ev.emittedAtMs}-${ev.query}`} className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-semibold text-slate-900">
                            t={ev.emittedAtMs}ms · &ldquo;{ev.query}&rdquo;
                          </span>
                          <span className={`font-mono text-[11px] ${meta.className}`}>
                            {meta.label}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{ev.note}</p>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03. Checklist Operativa Passo 7 */}
      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">03. Esecuzione Passo 7</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Checklist RxJS Mirato &amp; Interop Signals
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Applica questi 4 passaggi nel repository{' '}
                <code className="font-mono text-xs">{repoSlug}</code> per un frontend Angular
                reattivo, testabile e privo di memory leak o race condition.
              </p>
            </div>

            <div className="min-w-[200px]">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Avanzamento Passo 7</span>
                <span className="font-mono font-semibold text-blue-700 tabular-nums">
                  {percentage}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-blue-700 transition-all duration-300"
                  style={{width: `${percentage}%`}}
                />
              </div>
            </div>
          </div>

          <ol className="mt-8 space-y-5">
            {steps.map((step) => {
              const checked = completedStepIds.includes(step.id);
              return (
                <li
                  key={step.id}
                  className={`rounded-xl border p-6 transition-colors ${
                    checked ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <input
                      id={`check-${step.id}`}
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleStep(step.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 accent-blue-700 cursor-pointer shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor={`check-${step.id}`}
                          className="cursor-pointer text-base font-semibold text-slate-950"
                        >
                          <span className="mr-2 font-mono text-xs text-slate-400">
                            {step.number}
                          </span>
                          {step.title}
                        </label>
                        <a
                          href={step.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                        >
                          <span>{step.officialLabel}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>

                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {step.description}
                      </p>

                      <div className="mt-4 rounded-lg bg-slate-900 p-4 text-slate-100">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-slate-400">Terminale</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(step.id, step.command)}
                            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {copiedId === step.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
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
                        <pre className="mt-2 overflow-x-auto font-mono text-xs leading-relaxed text-emerald-300">
                          <code>{step.command}</code>
                        </pre>
                      </div>

                      <p className="mt-3 text-xs text-slate-500">
                        <strong className="font-semibold text-slate-700">Verifica:</strong>{' '}
                        {step.verificationHint}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {allDone && (
            <div className="mt-8 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">
                  Passo 7 completato: pattern RxJS + Signals interop e marble test verificati.
                </p>
                <p className="mt-1 text-sm text-emerald-800">
                  Manca solo l&apos;ultimo passo: dimmi quando procedere con il{' '}
                  <strong>Passo 8 (Deployment Continuo Vercel &amp; Flusso AI)</strong> e
                  l&apos;attivazione finale delle tue variabili Supabase Free.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
