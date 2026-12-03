import {useEffect, useMemo, useRef, useState} from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  RotateCcw,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  type AngularArtifactKind,
  type AngularCliSpec,
  DEFAULT_ANGULAR_CLI_SPEC,
  type Passo3Step,
  REACTIVE_SCENARIOS,
  buildAngularArtifactCode,
  buildAngularCliCommand,
} from '../../domain/angularStudio';
import {sanitizeNxScope} from '../../domain/nxArchitecture';
import {copyToClipboard, downloadTextFile} from '../../infrastructure/architectClient';

interface Passo3AngularStudioProps {
  nxScope: string;
  repoSlug: string;
  steps: Passo3Step[];
  completedStepIds: string[];
  percentage: number;
  allDone: boolean;
  onToggleStep: (stepId: string) => void;
}

const ARTIFACT_TABS: Array<{kind: AngularArtifactKind; label: string; shortDesc: string}> = [
  {kind: 'component', label: 'Component OnPush', shortDesc: 'Standalone + Material'},
  {kind: 'facade', label: 'Application Facade', shortDesc: 'Signals .asReadonly()'},
  {kind: 'zoneless-config', label: 'app.config.ts', shortDesc: 'Zoneless + Fetch'},
  {kind: 'material-theme', label: 'styles.scss', shortDesc: 'Material Design 3'},
];

export function Passo3AngularStudio({
  nxScope,
  repoSlug,
  steps,
  completedStepIds,
  percentage,
  allDone,
  onToggleStep,
}: Passo3AngularStudioProps) {
  const [spec, setSpec] = useState<AngularCliSpec>(DEFAULT_ANGULAR_CLI_SPEC);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(REACTIVE_SCENARIOS[0].id);

  // Live Signals vs RxJS interactive sandbox state
  const [sandboxInput, setSandboxInput] = useState('');
  const [signalEvalCount, setSignalEvalCount] = useState(0);
  const [rxjsEmitCount, setRxjsEmitCount] = useState(0);
  const [rxjsLastQuery, setRxjsLastQuery] = useState<string>('');
  const [rxjsLog, setRxjsLog] = useState<string[]>([]);
  const lastEmittedRef = useRef<string>('');

  const normalizedScope = useMemo(() => sanitizeNxScope(nxScope), [nxScope]);
  const cliCommand = useMemo(
    () => buildAngularCliCommand(spec, normalizedScope),
    [spec, normalizedScope],
  );
  const artifact = useMemo(
    () => buildAngularArtifactCode(spec, normalizedScope),
    [spec, normalizedScope],
  );
  const activeScenario = useMemo(
    () => REACTIVE_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? REACTIVE_SCENARIOS[0],
    [selectedScenarioId],
  );

  // Simulate RxJS debounceTime(350) + distinctUntilChanged()
  useEffect(() => {
    const trimmed = sandboxInput.trim();
    if (!trimmed) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (trimmed !== lastEmittedRef.current) {
        lastEmittedRef.current = trimmed;
        setRxjsEmitCount((prev) => prev + 1);
        setRxjsLastQuery(trimmed);
        setRxjsLog((prev) => [trimmed, ...prev].slice(0, 4));
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [sandboxInput]);

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    }
  };

  const handleSandboxChange = (value: string) => {
    setSandboxInput(value);
    setSignalEvalCount((prev) => prev + 1);
  };

  const handleSandboxReset = () => {
    setSandboxInput('');
    setSignalEvalCount(0);
    setRxjsEmitCount(0);
    setRxjsLastQuery('');
    setRxjsLog([]);
    lastEmittedRef.current = '';
  };

  const downloadFilename = artifact.filename.split('/').pop() ?? 'angular-artifact.ts';

  return (
    <div className="bg-slate-50">
      {/* 01. Generatore Angular CLI & Codice Standalone / Material M3 */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">01. Frontend Angular &amp; Material M3</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Generatore Angular CLI, Standalone e Material M3
            </h2>
          </div>
          <p className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
            Scope monorepo: @{normalizedScope}/* · apps/web
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: CLI Form & Controls */}
          <div className="min-w-0 space-y-6 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Parametri della feature</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Configura nome della feature e bounded context DDD: il comando CLI e il codice
                TypeScript strict si aggiornano in tempo reale.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="angular-feature-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Nome feature (kebab-case)
                </label>
                <input
                  id="angular-feature-name"
                  type="text"
                  value={spec.featureName}
                  onChange={(e) => setSpec((prev) => ({...prev, featureName: e.target.value}))}
                  placeholder="learning-catalog"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="angular-bounded-context"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Bounded context DDD
                </label>
                <input
                  id="angular-bounded-context"
                  type="text"
                  value={spec.boundedContext}
                  onChange={(e) => setSpec((prev) => ({...prev, boundedContext: e.target.value}))}
                  placeholder="learning"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700">Artefatto da ispezionare</p>
              <div
                role="tablist"
                aria-label="Tipo di artefatto Angular"
                className="mt-2 grid grid-cols-2 gap-2"
              >
                {ARTIFACT_TABS.map((tab) => {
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

            <div className="space-y-2.5 border-t border-slate-200 pt-4">
              <label className="flex items-center justify-between gap-3 text-xs font-medium text-slate-700 cursor-pointer">
                <span>Includi componenti Angular Material (M3)</span>
                <input
                  type="checkbox"
                  checked={spec.useMaterial}
                  onChange={(e) => setSpec((prev) => ({...prev, useMaterial: e.target.checked}))}
                  className="h-4 w-4 rounded border-slate-300 accent-blue-700 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-xs font-medium text-slate-700 cursor-pointer">
                <span>Usa Angular Signals nella Facade (invece di BehaviorSubject)</span>
                <input
                  type="checkbox"
                  checked={spec.useSignals}
                  onChange={(e) => setSpec((prev) => ({...prev, useSignals: e.target.checked}))}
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
                  onClick={() => void handleCopy('angular-cli-cmd', cliCommand)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'angular-cli-cmd' ? (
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
                data-testid="angular-cli-command"
                className="mt-2 overflow-x-auto font-mono text-xs leading-relaxed text-emerald-300"
              >
                <code>{cliCommand}</code>
              </pre>
            </div>
          </div>

          {/* Right: Generated Code Preview */}
          <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-950 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3">
              <span className="font-mono text-xs font-medium text-slate-200 break-all">
                {artifact.filename}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopy('angular-artifact', artifact.code)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                >
                  {copiedId === 'angular-artifact' ? (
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
              data-testid="angular-code-preview"
              className="flex-1 overflow-x-auto p-5 font-mono text-xs leading-relaxed text-slate-100"
            >
              <code>{artifact.code}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* 02. Laboratorio Interattivo Signals vs RxJS */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-xs font-medium text-slate-500">02. Reattività &amp; Manutenibilità</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Quando usare Angular Signals e quando integrare RxJS
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Regola del progetto: usa i <strong>Signals</strong> come default per stato sincrono e
            derivato; usa <strong>RxJS + toSignal()</strong> solo per stream asincroni complessi
            (debounce, cancellazione HTTP, WebSocket, retry).
          </p>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Scenario Selector */}
            <div className="min-w-0 space-y-2 lg:col-span-5">
              {REACTIVE_SCENARIOS.map((scenario) => {
                const selected = scenario.id === activeScenario.id;
                const isSignals = scenario.recommendation === 'signals';
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => setSelectedScenarioId(scenario.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-blue-700 bg-blue-50/60'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                      <span className={isSignals ? 'text-blue-700' : 'text-emerald-700'}>
                        {isSignals ? 'Angular Signals' : 'RxJS + toSignal()'}
                      </span>
                      <span className="font-mono text-slate-400">
                        {isSignals ? 'Sincrono' : 'Stream async'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{scenario.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {scenario.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Verdict + Code Example */}
            <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
              <div
                data-testid="reactive-verdict"
                className="rounded-xl border border-slate-200 bg-slate-50 p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2">
                    <Zap
                      className={`h-4 w-4 ${
                        activeScenario.recommendation === 'signals'
                          ? 'text-blue-700'
                          : 'text-emerald-700'
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`text-sm font-bold ${
                        activeScenario.recommendation === 'signals'
                          ? 'text-blue-800'
                          : 'text-emerald-800'
                      }`}
                    >
                      {activeScenario.verdictLabel}
                    </span>
                  </div>

                  <a
                    href={activeScenario.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
                  >
                    <span>{activeScenario.officialLabel}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {activeScenario.rationale}
                </p>

                <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                  <code>{activeScenario.codeExample}</code>
                </pre>
              </div>

              {/* Interactive Debounce vs Synchronous Signal Sandbox */}
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-slate-950">
                      Simulatore dal vivo: Signal (0ms) vs RxJS debounceTime(350ms)
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Digita rapidamente una ricerca: osserva come il Signal reagisce a ogni tasto
                      mentre la pipeline RxJS emette solo dopo 350ms di pausa.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSandboxReset}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Azzera</span>
                  </button>
                </div>

                <div className="mt-4">
                  <label htmlFor="reactive-sandbox-input" className="sr-only">
                    Testo di ricerca per confrontare Signals e RxJS debounce
                  </label>
                  <input
                    id="reactive-sandbox-input"
                    type="text"
                    value={sandboxInput}
                    onChange={(e) => handleSandboxChange(e.target.value)}
                    placeholder="Digita velocemente es. angular material signals..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-blue-700">
                      Angular Signal · sincrono (0ms)
                    </p>
                    <p className="mt-1 font-mono text-2xl font-bold text-slate-950 tabular-nums">
                      <span data-testid="signal-eval-count">{signalEvalCount}</span>{' '}
                      <span className="text-xs font-normal text-slate-500">aggiornamenti UI</span>
                    </p>
                    <p className="mt-1.5 text-xs text-slate-600 break-words">
                      <code className="font-mono">query()</code>:{' '}
                      <span className="font-mono text-slate-900">
                        {sandboxInput ? `"${sandboxInput}"` : '""'}
                      </span>{' '}
                      · <span className="tabular-nums">{sandboxInput.length}</span> car.
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-emerald-700">
                      RxJS debounceTime(350) + distinctUntilChanged
                    </p>
                    <p className="mt-1 font-mono text-2xl font-bold text-slate-950 tabular-nums">
                      <span data-testid="rxjs-emit-count">{rxjsEmitCount}</span>{' '}
                      <span className="text-xs font-normal text-slate-500">chiamate HTTP</span>
                    </p>
                    <p className="mt-1.5 text-xs text-slate-600 break-words">
                      Ultima emissione:{' '}
                      <span
                        data-testid="rxjs-last-query"
                        className="font-mono font-medium text-slate-900"
                      >
                        {rxjsLastQuery ? `"${rxjsLastQuery}"` : 'in attesa...'}
                      </span>
                    </p>
                    {rxjsLog.length > 0 && (
                      <p className="mt-1 font-mono text-[11px] text-slate-500 break-words">
                        Storico: {rxjsLog.join(' ← ')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03. Checklist Operativa Passo 3 */}
      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">03. Esecuzione Passo 3</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Checklist Angular CLI, Material M3 &amp; Push su GitHub
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Esegui questi 4 passaggi nel tuo workspace locale{' '}
                <code className="font-mono text-xs">{repoSlug}</code> e verifica la build AOT e i
                test prima di passare al Passo 4 (Backend NestJS).
              </p>
            </div>

            <div className="min-w-[200px]">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Avanzamento Passo 3</span>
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
                  Passo 3 completato: frontend Angular standalone e Material M3 verificati.
                </p>
                <p className="mt-1 text-sm text-emerald-800">
                  Salva l&apos;applet ed esegui il push dal pannello <strong>GitHub sync</strong>,
                  poi avvisami per procedere al <strong>Passo 4 (Backend NestJS &amp; API DDD)</strong>.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
