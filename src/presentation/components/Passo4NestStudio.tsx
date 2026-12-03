import {type FormEvent, useMemo, useState} from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Play,
  ShieldAlert,
  Terminal,
  XCircle,
} from 'lucide-react';
import {
  DEFAULT_NEST_CLI_SPEC,
  DEFAULT_NEST_SIMULATION_PAYLOAD,
  type NestArtifactKind,
  type NestCliSpec,
  type NestDiAdapterMode,
  type NestRequestPayload,
  type Passo4Step,
  buildNestArtifactCode,
  buildNestCliCommand,
  simulateNestRequest,
} from '../../domain/nestjsStudio';
import {sanitizeNxScope} from '../../domain/nxArchitecture';
import {copyToClipboard, downloadTextFile} from '../../infrastructure/architectClient';

interface Passo4NestStudioProps {
  nxScope: string;
  repoSlug: string;
  steps: Passo4Step[];
  completedStepIds: string[];
  percentage: number;
  allDone: boolean;
  onToggleStep: (stepId: string) => void;
}

const NEST_ARTIFACT_TABS: Array<{kind: NestArtifactKind; label: string; shortDesc: string}> = [
  {kind: 'domain-port', label: 'Domain Port', shortDesc: 'Zero import @nestjs/*'},
  {kind: 'use-case', label: 'Use Case', shortDesc: 'Application Layer puro'},
  {kind: 'nest-controller', label: 'Nest Controller', shortDesc: 'DI Token + Pipe'},
  {kind: 'use-case-spec', label: 'Unit Test Spec', shortDesc: 'Vitest + InMemory'},
];

const SIM_PRESETS: Array<{label: string; payload: NestRequestPayload}> = [
  {
    label: 'Valida (201)',
    payload: DEFAULT_NEST_SIMULATION_PAYLOAD,
  },
  {
    label: 'URL non ufficiale (422)',
    payload: {
      title: 'Guida NestJS da blog esterno',
      officialUrl: 'https://random-blog.example.com/nestjs-tips',
      technology: 'NestJS',
    },
  },
  {
    label: 'DTO vuoto (400)',
    payload: {
      title: '',
      officialUrl: 'https://docs.nestjs.com/techniques/validation',
      technology: 'NestJS',
    },
  },
];

export function Passo4NestStudio({
  nxScope,
  repoSlug,
  steps,
  completedStepIds,
  percentage,
  allDone,
  onToggleStep,
}: Passo4NestStudioProps) {
  const [spec, setSpec] = useState<NestCliSpec>(DEFAULT_NEST_CLI_SPEC);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive NestJS Request + DI Pipeline Simulator
  const [simPayload, setSimPayload] = useState<NestRequestPayload>(DEFAULT_NEST_SIMULATION_PAYLOAD);
  const [appliedPayload, setAppliedPayload] = useState<NestRequestPayload>(
    DEFAULT_NEST_SIMULATION_PAYLOAD,
  );
  const [adapterMode, setAdapterMode] = useState<NestDiAdapterMode>('in-memory');
  const simResult = useMemo(
    () => simulateNestRequest(appliedPayload, adapterMode),
    [appliedPayload, adapterMode],
  );

  const normalizedScope = useMemo(() => sanitizeNxScope(nxScope), [nxScope]);
  const cliCommand = useMemo(
    () => buildNestCliCommand(spec, normalizedScope),
    [spec, normalizedScope],
  );
  const artifact = useMemo(
    () => buildNestArtifactCode(spec, normalizedScope),
    [spec, normalizedScope],
  );

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    }
  };

  const handleRunSimulation = (e: FormEvent) => {
    e.preventDefault();
    setAppliedPayload(simPayload);
  };

  const handleApplyPreset = (payload: NestRequestPayload) => {
    setSimPayload(payload);
    setAppliedPayload(payload);
  };

  const handleAdapterChange = (next: NestDiAdapterMode) => {
    setAdapterMode(next);
  };

  const downloadFilename = artifact.filename.split('/').pop() ?? 'nestjs-artifact.ts';

  return (
    <div className="bg-slate-50">
      {/* 01. Generatore NestJS & Librerie Condivise DDD */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">01. Backend NestJS &amp; Contratti DDD</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Generatore NestJS, Porte Condivise e Unit Test
            </h2>
          </div>
          <p className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
            Scope monorepo: @{normalizedScope}/* · apps/api
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Aggregate Controls */}
          <div className="min-w-0 space-y-6 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Vertical slice Clean Architecture</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Condividi interfacce ed entità in <code className="font-mono">@{normalizedScope}/domain</code>{' '}
                tra Angular e NestJS, iniettando il repository tramite Symbol token.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="nest-aggregate-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Nome aggregato (kebab-case)
                </label>
                <input
                  id="nest-aggregate-name"
                  type="text"
                  value={spec.aggregateName}
                  onChange={(e) => setSpec((prev) => ({...prev, aggregateName: e.target.value}))}
                  placeholder="lesson"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="nest-bounded-context"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Bounded context DDD
                </label>
                <input
                  id="nest-bounded-context"
                  type="text"
                  value={spec.boundedContext}
                  onChange={(e) => setSpec((prev) => ({...prev, boundedContext: e.target.value}))}
                  placeholder="learning"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700">Layer / file da ispezionare</p>
              <div
                role="tablist"
                aria-label="Tipo di artefatto NestJS"
                className="mt-2 grid grid-cols-2 gap-2"
              >
                {NEST_ARTIFACT_TABS.map((tab) => {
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
                <span>Abilita ValidationPipe strict (whitelist + forbidNonWhitelisted)</span>
                <input
                  type="checkbox"
                  checked={spec.strictValidationPipe}
                  onChange={(e) =>
                    setSpec((prev) => ({...prev, strictValidationPipe: e.target.checked}))
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-blue-700 cursor-pointer"
                />
              </label>
            </div>

            <div className="rounded-lg bg-slate-900 p-4 text-slate-100">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Comando Nx / NestJS CLI</span>
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('nest-cli-cmd', cliCommand)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'nest-cli-cmd' ? (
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
                data-testid="nest-cli-command"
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
                  onClick={() => void handleCopy('nest-artifact', artifact.code)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                >
                  {copiedId === 'nest-artifact' ? (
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
              data-testid="nest-code-preview"
              className="flex-1 overflow-x-auto p-5 font-mono text-xs leading-relaxed text-slate-100"
            >
              <code>{artifact.code}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* 02. Simulatore Pipeline NestJS & Dependency Injection */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-xs font-medium text-slate-500">02. Flusso Richiesta &amp; Inversione delle Dipendenze</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Simulatore Pipeline NestJS: ValidationPipe, Dominio e Custom Providers
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Osserva come una chiamata <code className="font-mono text-xs">POST /api/v1/lessons</code>{' '}
            attraversa i 4 layer Clean Architecture e come puoi cambiare il repository DI da{' '}
            <strong>InMemory</strong> (Passo 4) a <strong>Supabase</strong> (Passo 5) senza toccare
            Domain o Use Case.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Request Form */}
            <form
              onSubmit={handleRunSimulation}
              className="min-w-0 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5"
            >
              <div>
                <p className="text-xs font-semibold text-slate-700">Scenari rapidi</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SIM_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handleApplyPreset(preset.payload)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="nest-sim-title" className="block text-xs font-semibold text-slate-700">
                    title (DTO)
                  </label>
                  <input
                    id="nest-sim-title"
                    type="text"
                    value={simPayload.title}
                    onChange={(e) => setSimPayload((prev) => ({...prev, title: e.target.value}))}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="nest-sim-url" className="block text-xs font-semibold text-slate-700">
                    officialUrl (verificato dal Domain Layer)
                  </label>
                  <input
                    id="nest-sim-url"
                    type="text"
                    value={simPayload.officialUrl}
                    onChange={(e) =>
                      setSimPayload((prev) => ({...prev, officialUrl: e.target.value}))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="nest-sim-tech" className="block text-xs font-semibold text-slate-700">
                    technology
                  </label>
                  <input
                    id="nest-sim-tech"
                    type="text"
                    value={simPayload.technology}
                    onChange={(e) =>
                      setSimPayload((prev) => ({...prev, technology: e.target.value}))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="text-xs font-semibold text-slate-700">
                  Adapter collegato a <code className="font-mono">LESSON_REPOSITORY_PORT</code>
                </p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleAdapterChange('in-memory')}
                    className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      adapterMode === 'in-memory'
                        ? 'border-blue-700 bg-white font-semibold text-slate-950'
                        : 'border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span className="block">InMemoryRepository</span>
                    <span className="text-[11px] font-normal text-slate-500">Passo 4 · Unit test</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdapterChange('supabase-preview')}
                    className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      adapterMode === 'supabase-preview'
                        ? 'border-blue-700 bg-white font-semibold text-slate-950'
                        : 'border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span className="block">SupabaseRepository</span>
                    <span className="text-[11px] font-normal text-slate-500">Passo 5 · PostgreSQL</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap cursor-pointer"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Simula POST /api/v1/lessons</span>
              </button>
            </form>

            {/* Right: Layer Execution Trace + HTTP Response */}
            <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
              <div
                data-testid="nest-sim-status"
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
                  simResult.accepted
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : 'border-red-200 bg-red-50 text-red-950'
                }`}
              >
                <div className="inline-flex items-center gap-2">
                  {simResult.accepted ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 text-red-700 shrink-0" aria-hidden="true" />
                  )}
                  <span className="font-mono text-sm font-bold">{simResult.httpLabel}</span>
                </div>
                <span className="font-mono text-xs opacity-85 break-words">
                  Provider DI: {simResult.adapterUsed}
                </span>
              </div>

              <ol className="space-y-3">
                {simResult.stages.map((stage) => (
                  <li
                    key={stage.stage}
                    className={`rounded-xl border p-4 ${
                      stage.status === 'passed'
                        ? 'border-slate-200 bg-white'
                        : stage.status === 'blocked'
                          ? 'border-red-200 bg-red-50/50'
                          : 'border-slate-200 bg-slate-50/70 opacity-75'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                        {stage.status === 'passed' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                        ) : stage.status === 'blocked' ? (
                          <XCircle className="h-4 w-4 text-red-700 shrink-0" aria-hidden="true" />
                        ) : (
                          <span className="h-2.5 w-2.5 rounded-full bg-slate-300 shrink-0" aria-hidden="true" />
                        )}
                        <span className="text-sm font-semibold text-slate-950">{stage.label}</span>
                        <span className="font-mono text-[11px] text-slate-500">
                          · {stage.layerTag}
                        </span>
                      </div>
                      <a
                        href={stage.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>{stage.officialLabel}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{stage.detail}</p>
                  </li>
                ))}
              </ol>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
                <div className="border-b border-slate-800 bg-slate-900 px-4 py-2 font-mono text-[11px] text-slate-400">
                  Risposta HTTP JSON · POST /api/v1/lessons
                </div>
                <pre
                  data-testid="nest-sim-response"
                  className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100"
                >
                  <code>{simResult.responseBody}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03. Checklist Operativa Passo 4 */}
      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">03. Esecuzione Passo 4</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Checklist NestJS API, Librerie DDD &amp; Push su GitHub
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Esegui questi 4 passaggi nel tuo workspace locale{' '}
                <code className="font-mono text-xs">{repoSlug}</code> prima di collegare il
                database relazionale Supabase nel Passo 5.
              </p>
            </div>

            <div className="min-w-[200px]">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Avanzamento Passo 4</span>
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
                  Passo 4 completato: backend NestJS e porte condivise DDD verificati.
                </p>
                <p className="mt-1 text-sm text-emerald-800">
                  Salva l&apos;applet ed esegui il push dal pannello <strong>GitHub sync</strong>,
                  poi avvisami per procedere al{' '}
                  <strong>Passo 5 (Database Relazionale Supabase PostgreSQL &amp; RLS)</strong>.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
