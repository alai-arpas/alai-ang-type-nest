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
  XCircle,
} from 'lucide-react';
import {sanitizeNxScope} from '../../domain/nxArchitecture';
import {
  DEFAULT_VERCEL_SPEC,
  type DeployTargetEnv,
  type Passo8Step,
  type VercelArtifactKind,
  type VercelStudioSpec,
  buildVercelArtifactCode,
  buildVercelCliCommand,
  evaluateDeployReadiness,
} from '../../domain/vercelAiStudio';
import type {DatabaseDriverMode} from '../../domain/zodMockStudio';
import {copyToClipboard, downloadTextFile} from '../../infrastructure/architectClient';

interface Passo8VercelAiStudioProps {
  nxScope: string;
  repoSlug: string;
  steps: Passo8Step[];
  completedStepIds: string[];
  percentage: number;
  allDone: boolean;
  onToggleStep: (stepId: string) => void;
}

const VERCEL_ARTIFACT_TABS: Array<{
  kind: VercelArtifactKind;
  label: string;
  shortDesc: string;
}> = [
  {kind: 'vercel-json', label: 'vercel.json', shortDesc: 'Build Nx + nx-ignore'},
  {kind: 'github-ci', label: 'GitHub Actions CI', shortDesc: 'nx affected + Mock'},
  {kind: 'vercel-env-matrix', label: 'Matrice Env Vercel', shortDesc: 'Mock -> Supabase Free'},
  {kind: 'ai-workflow', label: 'Flusso AI & Antigravity', shortDesc: 'Ciclo quotidiano 5 passi'},
];

export function Passo8VercelAiStudio({
  nxScope,
  repoSlug,
  steps,
  completedStepIds,
  percentage,
  allDone,
  onToggleStep,
}: Passo8VercelAiStudioProps) {
  const [spec, setSpec] = useState<VercelStudioSpec>(DEFAULT_VERCEL_SPEC);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive Pre-Deploy Readiness Gate state
  const [gateTarget, setGateTarget] = useState<DeployTargetEnv>('preview');
  const [gateDriver, setGateDriver] = useState<DatabaseDriverMode>('mock');
  const [ciPassing, setCiPassing] = useState<boolean>(true);
  const [geminiKeyServerOnly, setGeminiKeyServerOnly] = useState<boolean>(true);
  const [supabaseFreeConfigured, setSupabaseFreeConfigured] = useState<boolean>(false);
  const [rlsEnabled, setRlsEnabled] = useState<boolean>(false);

  const normalizedScope = useMemo(() => sanitizeNxScope(nxScope), [nxScope]);

  const cliCommand = useMemo(
    () => buildVercelCliCommand(spec, repoSlug),
    [spec, repoSlug],
  );

  const artifact = useMemo(
    () => buildVercelArtifactCode(spec, normalizedScope, repoSlug),
    [spec, normalizedScope, repoSlug],
  );

  const readiness = useMemo(
    () =>
      evaluateDeployReadiness({
        target: gateTarget,
        dbDriver: gateDriver,
        ciPassing,
        geminiKeyServerOnly,
        supabaseFreeConfigured,
        rlsEnabled,
      }),
    [
      gateTarget,
      gateDriver,
      ciPassing,
      geminiKeyServerOnly,
      supabaseFreeConfigured,
      rlsEnabled,
    ],
  );

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    }
  };

  const downloadFilename = artifact.filename.split('/').pop() ?? 'vercel.json';

  return (
    <div className="bg-slate-50">
      {/* 01. Generatore Configurazione Monorepo Vercel, CI & Flusso AI */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">
              01. Deployment Continuo Monorepo Nx, GitHub Actions &amp; AI Workflow
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Vercel Monorepo, CI Automatizzata &amp; Google AI Studio / Antigravity
            </h2>
          </div>
          <p className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
            vercel.json · GitHub Actions · DB_DRIVER switch
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Configuration Controls */}
          <div className="min-w-0 space-y-6 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Rilascio continuo senza attrito (prima Mock, poi Supabase Free)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Con <code className="font-mono">vercel.json</code> e{' '}
                <code className="font-mono">GitHub Actions</code> ogni Pull Request esegue i test su{' '}
                <strong className="text-slate-700">ZodMockLessonRepository</strong> (
                <code className="font-mono">DB_DRIVER=mock</code>) e genera una Preview su Vercel.
                Quando creerai il tuo database <strong className="text-slate-700">Supabase Free</strong>,
                basterà inserire le variabili nei Secrets Vercel e impostare{' '}
                <code className="font-mono">DB_DRIVER=supabase</code>.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="vercel-env-select"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Ambiente Vercel
                </label>
                <select
                  id="vercel-env-select"
                  value={spec.targetEnv}
                  onChange={(e) =>
                    setSpec((prev) => ({
                      ...prev,
                      targetEnv: e.target.value as DeployTargetEnv,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="preview">preview (ogni PR)</option>
                  <option value="production">production (branch main)</option>
                </select>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="vercel-driver-select"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Driver DB in Production
                </label>
                <select
                  id="vercel-driver-select"
                  value={spec.dbDriver}
                  onChange={(e) =>
                    setSpec((prev) => ({
                      ...prev,
                      dbDriver: e.target.value as DatabaseDriverMode,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="mock">mock (subito online)</option>
                  <option value="supabase">supabase (con DB Free)</option>
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700">Artefatto da ispezionare</p>
              <div
                role="tablist"
                aria-label="Tipo di artefatto Vercel, CI e flusso AI"
                className="mt-2 grid grid-cols-2 gap-2"
              >
                {VERCEL_ARTIFACT_TABS.map((tab) => {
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
                <span>Abilita ignoreCommand (npx nx-ignore web) per saltare build invariate</span>
                <input
                  type="checkbox"
                  checked={spec.enableNxIgnore}
                  onChange={(e) =>
                    setSpec((prev) => ({...prev, enableNxIgnore: e.target.checked}))
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-blue-700 cursor-pointer shrink-0"
                />
              </label>
            </div>

            <div className="rounded-lg bg-slate-900 p-4 text-slate-100">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Comando Vercel / Nx CLI</span>
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('vercel-cli-cmd', cliCommand)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'vercel-cli-cmd' ? (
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
                data-testid="vercel-cli-command"
                className="mt-2 overflow-x-auto font-mono text-xs leading-relaxed text-emerald-300"
              >
                <code>{cliCommand}</code>
              </pre>
            </div>
          </div>

          {/* Right: Generated File Preview */}
          <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-950 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3">
              <span
                data-testid="vercel-artifact-filename"
                className="font-mono text-xs font-medium text-slate-200 break-all"
              >
                {artifact.filename}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopy('vercel-artifact', artifact.code)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                >
                  {copiedId === 'vercel-artifact' ? (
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
              data-testid="vercel-code-preview"
              className="flex-1 overflow-x-auto p-5 font-mono text-xs leading-relaxed text-slate-100"
            >
              <code>{artifact.code}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* 02. Simulatore Pre-Deploy Gate (Vercel Preview / Produzione + Switch Supabase Free) */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-xs font-medium text-slate-500">
            02. Laboratorio Interattivo · Gate di Sicurezza Pre-Deploy
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Simulatore Pre-Deploy Gate: Preview, Produzione &amp; Switch Supabase Free
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Verifica in tempo reale se il rilascio su Vercel può procedere in modalità{' '}
            <code className="font-mono text-xs">DB_DRIVER=mock</code> (subito online senza DB) o con
            il tuo database <strong className="text-slate-800">Supabase Free</strong> (Transaction
            Pooler 6543 + RLS).
          </p>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Interactive Gate Controls */}
            <div className="min-w-0 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold text-slate-700">1. Ambiente di destinazione</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="deploy-target-preview"
                    onClick={() => setGateTarget('preview')}
                    className={`rounded-lg border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                      gateTarget === 'preview'
                        ? 'border-blue-700 bg-white font-semibold text-slate-950'
                        : 'border-slate-200 bg-white/70 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="block">Preview (PR)</span>
                    <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
                      Anteprima isolata
                    </span>
                  </button>
                  <button
                    type="button"
                    data-testid="deploy-target-production"
                    onClick={() => setGateTarget('production')}
                    className={`rounded-lg border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                      gateTarget === 'production'
                        ? 'border-blue-700 bg-white font-semibold text-slate-950'
                        : 'border-slate-200 bg-white/70 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="block">Production (main)</span>
                    <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
                      Rilascio pubblico
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">2. Driver database via DI</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="deploy-driver-mock"
                    onClick={() => setGateDriver('mock')}
                    className={`rounded-lg border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                      gateDriver === 'mock'
                        ? 'border-blue-700 bg-white font-semibold text-slate-950'
                        : 'border-slate-200 bg-white/70 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="block font-mono">DB_DRIVER=mock</span>
                    <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
                      ZodMockLessonRepository
                    </span>
                  </button>
                  <button
                    type="button"
                    data-testid="deploy-driver-supabase"
                    onClick={() => setGateDriver('supabase')}
                    className={`rounded-lg border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                      gateDriver === 'supabase'
                        ? 'border-blue-700 bg-white font-semibold text-slate-950'
                        : 'border-slate-200 bg-white/70 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="block font-mono">DB_DRIVER=supabase</span>
                    <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
                      PostgreSQL Piano Free
                    </span>
                  </button>
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-200 pt-4">
                <p className="text-xs font-semibold text-slate-700">
                  3. Requisiti di qualità e sicurezza
                </p>

                <label
                  htmlFor="gate-ci-passing"
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 cursor-pointer"
                >
                  <span>
                    <strong className="block font-semibold">CI GitHub Actions verde</strong>
                    <span className="text-[11px] text-slate-500">
                      nx affected -t lint test build superati
                    </span>
                  </span>
                  <input
                    id="gate-ci-passing"
                    type="checkbox"
                    checked={ciPassing}
                    onChange={(e) => setCiPassing(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-700 cursor-pointer shrink-0"
                  />
                </label>

                <label
                  htmlFor="gate-secrets-server"
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 cursor-pointer"
                >
                  <span>
                    <strong className="block font-semibold">
                      Segreti AI e DB confinati lato server
                    </strong>
                    <span className="text-[11px] text-slate-500">
                      GEMINI_API_KEY e SERVICE_ROLE solo nei Secrets Vercel
                    </span>
                  </span>
                  <input
                    id="gate-secrets-server"
                    type="checkbox"
                    checked={geminiKeyServerOnly}
                    onChange={(e) => setGeminiKeyServerOnly(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-700 cursor-pointer shrink-0"
                  />
                </label>

                <label
                  htmlFor="gate-supabase-env"
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 cursor-pointer"
                >
                  <span>
                    <strong className="block font-semibold">
                      Variabili Supabase Free inserite
                    </strong>
                    <span className="text-[11px] text-slate-500">
                      URL, Anon Key, Service Role e Pooler porta 6543
                    </span>
                  </span>
                  <input
                    id="gate-supabase-env"
                    type="checkbox"
                    checked={supabaseFreeConfigured}
                    onChange={(e) => setSupabaseFreeConfigured(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-700 cursor-pointer shrink-0"
                  />
                </label>

                <label
                  htmlFor="gate-rls-enabled"
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 cursor-pointer"
                >
                  <span>
                    <strong className="block font-semibold">Row Level Security (RLS) attiva</strong>
                    <span className="text-[11px] text-slate-500">
                      Migrazioni SQL applicate e zero tabelle pubbliche esposte
                    </span>
                  </span>
                  <input
                    id="gate-rls-enabled"
                    type="checkbox"
                    checked={rlsEnabled}
                    onChange={(e) => setRlsEnabled(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-700 cursor-pointer shrink-0"
                  />
                </label>
              </div>
            </div>

            {/* Right: Gate Verdict & 4 Check Items */}
            <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
              <div
                data-testid="deploy-verdict"
                data-status={readiness.status}
                className={`rounded-xl border p-6 ${
                  readiness.status === 'ready'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : readiness.status === 'blocked'
                      ? 'border-red-200 bg-red-50 text-red-950'
                      : 'border-amber-200 bg-amber-50 text-amber-950'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2">
                    {readiness.status === 'ready' ? (
                      <ShieldCheck
                        className="h-5 w-5 text-emerald-700 shrink-0"
                        aria-hidden="true"
                      />
                    ) : readiness.status === 'blocked' ? (
                      <ShieldAlert className="h-5 w-5 text-red-700 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertTriangle
                        className="h-5 w-5 text-amber-700 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span className="text-sm font-bold">{readiness.headline}</span>
                  </div>

                  <a
                    href={readiness.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
                  >
                    <span>{readiness.officialLabel}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                <p className="mt-3 text-sm leading-relaxed opacity-90">{readiness.summary}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-5 py-3.5">
                  <h3 className="text-sm font-semibold text-slate-950">
                    Esito dei 4 controlli automatici pre-rilascio
                  </h3>
                </div>
                <ul data-testid="deploy-checks-list" className="divide-y divide-slate-200">
                  {readiness.checks.map((check) => (
                    <li key={check.id} className="flex items-start gap-3 px-5 py-3.5">
                      {check.passed ? (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 text-emerald-700 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="mt-0.5 h-4 w-4 text-red-700 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900">{check.label}</span>
                          <span
                            className={`font-mono text-[11px] font-semibold ${
                              check.passed ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {check.passed ? 'SUPERATO' : 'RICHIESTO'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {check.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03. Checklist Operativa Passo 8 */}
      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">03. Esecuzione Passo 8 (Finale)</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Checklist Deployment Continuo Vercel &amp; Flusso AI
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Completa questi 4 passaggi nel repository{' '}
                <code className="font-mono text-xs">{repoSlug}</code> per chiudere il percorso in 8
                passi con CI automatizzata, deploy su Vercel e passaggio pronto per il DB Supabase
                Free.
              </p>
            </div>

            <div className="min-w-[200px]">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Avanzamento Passo 8</span>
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
            <div
              data-testid="passo8-complete-banner"
              className="mt-8 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold">
                  Percorso in 8 passi completato: ArchStack Studio è pronto per la produzione.
                </p>
                <p className="mt-1 text-sm text-emerald-800">
                  Hai configurato monorepo Nx, Angular Material M3, NestJS DDD, migrazioni Supabase,
                  Mock Zod sostituibile via DI, interop RxJS + Signals, CI GitHub Actions e deploy
                  su Vercel. Quando vorrai attivare il database <strong>Supabase Free</strong>, ti
                  basterà fornire le variabili di connessione e impostare{' '}
                  <code className="font-mono text-xs">DB_DRIVER=supabase</code>.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
