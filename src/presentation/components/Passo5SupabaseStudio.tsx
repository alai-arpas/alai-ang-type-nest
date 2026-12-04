import {useMemo, useState} from 'react';
import {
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
  DEFAULT_SUPABASE_SPEC,
  type Passo5Step,
  type RlsActorRole,
  type RlsOperation,
  type RlsTableName,
  type SupabaseArtifactKind,
  type SupabaseSpec,
  buildSupabaseArtifactCode,
  buildSupabaseCliCommand,
  simulateRlsAccess,
} from '../../domain/supabaseStudio';
import {copyToClipboard, downloadTextFile} from '../../infrastructure/architectClient';

interface Passo5SupabaseStudioProps {
  nxScope: string;
  repoSlug: string;
  steps: Passo5Step[];
  completedStepIds: string[];
  percentage: number;
  allDone: boolean;
  onToggleStep: (stepId: string) => void;
}

const SUPABASE_ARTIFACT_TABS: Array<{
  kind: SupabaseArtifactKind;
  label: string;
  shortDesc: string;
}> = [
  {kind: 'env-template', label: '.env.example', shortDesc: 'Variabili Piano Free'},
  {kind: 'sql-migration', label: 'Migrazione SQL', shortDesc: '3 tabelle normalizzate'},
  {kind: 'rls-policies', label: 'Policy RLS', shortDesc: 'Row Level Security'},
  {kind: 'repository-adapter', label: 'Adapter NestJS', shortDesc: 'Fallback InMemory'},
];

const RLS_ACTORS: Array<{id: RlsActorRole; label: string; detail: string}> = [
  {id: 'anon', label: 'anon · Visitatore', detail: 'auth.uid() = NULL'},
  {id: 'auth-owner', label: 'authenticated · Andrea', detail: 'Proprietario della riga'},
  {id: 'auth-other', label: 'authenticated · Marco', detail: 'Altro utente autenticato'},
  {id: 'service-role', label: 'service_role · NestJS', detail: 'Solo server (BYPASSRLS)'},
];

const RLS_TABLES: Array<{id: RlsTableName; label: string; detail: string}> = [
  {id: 'lessons', label: 'lessons', detail: 'Catalogo pubblico (published = true)'},
  {id: 'user_lesson_progress', label: 'user_lesson_progress', detail: 'Riga di user-andrea'},
];

const RLS_OPS: RlsOperation[] = ['SELECT', 'INSERT', 'UPDATE', 'DELETE'];

export function Passo5SupabaseStudio({
  nxScope,
  repoSlug,
  steps,
  completedStepIds,
  percentage,
  allDone,
  onToggleStep,
}: Passo5SupabaseStudioProps) {
  const [spec, setSpec] = useState<SupabaseSpec>(DEFAULT_SUPABASE_SPEC);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive RLS Policy Simulator state
  const [actor, setActor] = useState<RlsActorRole>('auth-other');
  const [table, setTable] = useState<RlsTableName>('user_lesson_progress');
  const [operation, setOperation] = useState<RlsOperation>('SELECT');

  const normalizedScope = useMemo(() => sanitizeNxScope(nxScope), [nxScope]);
  const cliCommand = useMemo(() => buildSupabaseCliCommand(spec), [spec]);
  const artifact = useMemo(
    () => buildSupabaseArtifactCode(spec, normalizedScope),
    [spec, normalizedScope],
  );
  const rlsResult = useMemo(
    () => simulateRlsAccess(actor, table, operation),
    [actor, table, operation],
  );

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    }
  };

  const downloadFilename = artifact.filename.split('/').pop() ?? 'supabase-artifact.sql';

  return (
    <div className="bg-slate-50">
      {/* 01. Variabili Connessione Free-Tier, Migrazioni SQL & Adapter */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">
              01. Database Relazionale Supabase (Piano Free)
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Variabili di Connessione, Migrazioni SQL e Adapter DDD
            </h2>
          </div>
          <p className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
            .env.example pronto · DB attivabile alla fine
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Configuration Controls */}
          <div className="min-w-0 space-y-6 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Predisposizione zero-credenziali per Supabase Free
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Le variabili sono già predisposte in <code className="font-mono">.env.example</code>{' '}
                (Transaction Pooler porta 6543 per Vercel + connessione diretta 5432 per CLI).
                Quando creerai il database, basterà inserirle senza toccare il codice.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="supabase-schema-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Schema PostgreSQL
                </label>
                <input
                  id="supabase-schema-name"
                  type="text"
                  value={spec.schemaName}
                  onChange={(e) => setSpec((prev) => ({...prev, schemaName: e.target.value}))}
                  placeholder="public"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="supabase-region-hint"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Regione Piano Free
                </label>
                <select
                  id="supabase-region-hint"
                  value={spec.regionHint}
                  onChange={(e) => setSpec((prev) => ({...prev, regionHint: e.target.value}))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="eu-central-1">eu-central-1 (Francoforte)</option>
                  <option value="eu-west-1">eu-west-1 (Irlanda)</option>
                  <option value="eu-west-2">eu-west-2 (Londra)</option>
                  <option value="us-east-1">us-east-1 (Virginia)</option>
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700">Artefatto da ispezionare</p>
              <div
                role="tablist"
                aria-label="Tipo di artefatto Supabase"
                className="mt-2 grid grid-cols-2 gap-2"
              >
                {SUPABASE_ARTIFACT_TABS.map((tab) => {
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
                <span>Fallback automatico su InMemoryRepository finché le env non sono reali</span>
                <input
                  type="checkbox"
                  checked={spec.enableFallbackInMemory}
                  onChange={(e) =>
                    setSpec((prev) => ({...prev, enableFallbackInMemory: e.target.checked}))
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-blue-700 cursor-pointer"
                />
              </label>
            </div>

            <div className="rounded-lg bg-slate-900 p-4 text-slate-100">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Comando Supabase CLI</span>
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('supabase-cli-cmd', cliCommand)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'supabase-cli-cmd' ? (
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
                data-testid="supabase-cli-command"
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
                  onClick={() => void handleCopy('supabase-artifact', artifact.code)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                >
                  {copiedId === 'supabase-artifact' ? (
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
              data-testid="supabase-code-preview"
              className="flex-1 overflow-x-auto p-5 font-mono text-xs leading-relaxed text-slate-100"
            >
              <code>{artifact.code}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* 02. Simulatore Interattivo Row Level Security (RLS) */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-xs font-medium text-slate-500">02. Sicurezza Database PostgreSQL</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Simulatore Row Level Security (RLS) su Supabase
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Prima di creare il progetto Supabase Free, verifica come PostgreSQL applica le policy
            RLS in base al ruolo (<code className="font-mono text-xs">anon</code>,{' '}
            <code className="font-mono text-xs">authenticated</code>,{' '}
            <code className="font-mono text-xs">service_role</code>), alla tabella e all&apos;operazione
            SQL.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Actor, Table, Operation Selectors */}
            <div className="min-w-0 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold text-slate-700">1. Ruolo / Sessione chiamante</p>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  {RLS_ACTORS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActor(item.id)}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                        actor === item.id
                          ? 'border-blue-700 bg-white font-semibold text-slate-950'
                          : 'border-slate-200 bg-white/70 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-[11px] font-normal text-slate-500">
                        {item.detail}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">2. Tabella PostgreSQL</p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {RLS_TABLES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTable(item.id)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                        table === item.id
                          ? 'border-blue-700 bg-white font-semibold text-slate-950'
                          : 'border-slate-200 bg-white/70 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="block font-mono">{item.label}</span>
                      <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
                        {item.detail}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">3. Operazione SQL</p>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {RLS_OPS.map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => setOperation(op)}
                      className={`rounded-lg border px-2 py-2 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                        operation === op
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {op}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: RLS Evaluation Panel */}
            <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
              <div
                data-testid="rls-verdict"
                className={`rounded-xl border p-6 ${
                  rlsResult.allowed
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : 'border-red-200 bg-red-50 text-red-950'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2">
                    {rlsResult.allowed ? (
                      <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="h-5 w-5 text-red-700 shrink-0" aria-hidden="true" />
                    )}
                    <span className="text-sm font-bold">{rlsResult.verdictLabel}</span>
                  </div>

                  <a
                    href={rlsResult.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
                  >
                    <span>{rlsResult.officialLabel}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                <p className="mt-3 text-sm leading-relaxed opacity-90">{rlsResult.explanation}</p>

                <div className="mt-4 space-y-2 border-t border-black/10 pt-4 text-xs">
                  <p>
                    <strong className="font-semibold">Policy valutata:</strong>{' '}
                    <span className="font-mono">{rlsResult.policyEvaluated}</span>
                  </p>
                  <p>
                    <strong className="font-semibold">Clausola PostgreSQL:</strong>{' '}
                    <code className="font-mono">{rlsResult.sqlCondition}</code>
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="text-sm font-semibold text-slate-950">
                  Regola d&apos;oro per il Piano Free di Supabase
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600">
                  <li>
                    · <strong className="text-slate-800">500 MB DB &amp; pausa dopo 7 giorni</strong>:
                    mantieni lo schema snello con chiavi esterne pulite e senza blob binari in tabella.
                  </li>
                  <li>
                    · <strong className="text-slate-800">Transaction Pooler (porta 6543)</strong>:
                    usa <code className="font-mono">SUPABASE_DB_POOLER_URL</code> su Vercel/NestJS
                    per evitare l&apos;esaurimento delle connessioni PostgreSQL.
                  </li>
                  <li>
                    · <strong className="text-slate-800">Segreti solo server-side</strong>:{' '}
                    <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> non deve mai
                    entrare nei bundle frontend Angular.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03. Checklist Operativa Passo 5 */}
      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">03. Esecuzione Passo 5</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Checklist Supabase Free, Migrazioni SQL &amp; RLS
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Puoi completare tutta la preparazione nel repository{' '}
                <code className="font-mono text-xs">{repoSlug}</code> già ora e inserire le
                credenziali reali di Supabase Free alla fine del percorso.
              </p>
            </div>

            <div className="min-w-[200px]">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Avanzamento Passo 5</span>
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
                  Passo 5 completato: migrazioni SQL, RLS e variabili Supabase Free predisposte.
                </p>
                <p className="mt-1 text-sm text-emerald-800">
                  Quando vorrai attivare il database reale ti basterà fornirmi le variabili finali;
                  intanto dimmi pure quando passare al{' '}
                  <strong>Passo 6 (Schema Zod, Mock Repository &amp; Dependency Injection)</strong>.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
