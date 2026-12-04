import {type FormEvent, useMemo, useState} from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  Plus,
  RotateCcw,
  Terminal,
  Trash2,
} from 'lucide-react';
import {sanitizeNxScope} from '../../domain/nxArchitecture';
import {
  DEFAULT_ZOD_MOCK_SPEC,
  type DatabaseDriverMode,
  type LessonEntity,
  type LessonLevel,
  type LessonStack,
  type Passo6Step,
  type ZodMockArtifactKind,
  type ZodMockSpec,
  type ZodValidationIssue,
  buildZodCliCommand,
  buildZodMockArtifactCode,
  createLessonCatalogUseCase,
} from '../../domain/zodMockStudio';
import {copyToClipboard, downloadTextFile} from '../../infrastructure/architectClient';

interface Passo6ZodMockStudioProps {
  nxScope: string;
  repoSlug: string;
  steps: Passo6Step[];
  completedStepIds: string[];
  percentage: number;
  allDone: boolean;
  onToggleStep: (stepId: string) => void;
}

const ZOD_ARTIFACT_TABS: Array<{
  kind: ZodMockArtifactKind;
  label: string;
  shortDesc: string;
}> = [
  {kind: 'zod-schema', label: 'Schema Zod', shortDesc: 'Single source of truth'},
  {kind: 'mock-repository', label: 'Mock Repository', shortDesc: 'Sostituisce Supabase'},
  {kind: 'di-module', label: 'Modulo DI NestJS', shortDesc: 'useFactory DB_DRIVER'},
  {kind: 'contract-test', label: 'Contract Test', shortDesc: 'Testa entrambi i DB'},
];

interface DraftLessonForm {
  title: string;
  slug: string;
  stack: LessonStack;
  level: LessonLevel;
  officialUrl: string;
}

const VALID_PRESET: DraftLessonForm = {
  title: 'Repository Pattern con Zod e Dependency Injection',
  slug: 'zod-repository-di',
  stack: 'zod',
  level: 'intermedio',
  officialUrl: 'https://zod.dev',
};

const INVALID_URL_PRESET: DraftLessonForm = {
  title: 'Guida non verificata da blog esterno',
  slug: 'guida-esterna-non-ufficiale',
  stack: 'supabase',
  level: 'base',
  officialUrl: 'https://medium.com/some-random-supabase-blog',
};

const INVALID_SLUG_PRESET: DraftLessonForm = {
  title: 'Test',
  slug: 'Slug Non Valido!',
  stack: 'nestjs',
  level: 'avanzato',
  officialUrl: 'https://docs.nestjs.com',
};

export function Passo6ZodMockStudio({
  nxScope,
  repoSlug,
  steps,
  completedStepIds,
  percentage,
  allDone,
  onToggleStep,
}: Passo6ZodMockStudioProps) {
  const [spec, setSpec] = useState<ZodMockSpec>(DEFAULT_ZOD_MOCK_SPEC);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive Clean Architecture DI Lab (real Zod runtime validation + swappable adapters)
  const [driver, setDriver] = useState<DatabaseDriverMode>('mock');
  const [useCase, setUseCase] = useState(() => createLessonCatalogUseCase('mock'));
  const [records, setRecords] = useState<LessonEntity[]>(() => useCase.listLessons());
  const [draft, setDraft] = useState<DraftLessonForm>(VALID_PRESET);
  const [validationIssues, setValidationIssues] = useState<ZodValidationIssue[]>([]);
  const [lastCreated, setLastCreated] = useState<LessonEntity | null>(null);

  const normalizedScope = useMemo(() => sanitizeNxScope(nxScope), [nxScope]);
  const cliCommand = useMemo(
    () => buildZodCliCommand(spec, normalizedScope),
    [spec, normalizedScope],
  );
  const artifact = useMemo(
    () => buildZodMockArtifactCode(spec, normalizedScope),
    [spec, normalizedScope],
  );
  const adapterInfo = useCase.getAdapterInfo();

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    }
  };

  const handleSwitchDriver = (nextDriver: DatabaseDriverMode) => {
    if (nextDriver === driver) return;
    const nextUseCase = createLessonCatalogUseCase(nextDriver);
    setDriver(nextDriver);
    setUseCase(nextUseCase);
    setRecords(nextUseCase.listLessons());
    setValidationIssues([]);
    setLastCreated(null);
  };

  const handleCreateLesson = (e: FormEvent) => {
    e.preventDefault();
    const result = useCase.registerLesson({
      ...draft,
      published: true,
    });
    if (!result.ok) {
      setValidationIssues(result.issues);
      setLastCreated(null);
      return;
    }
    setValidationIssues([]);
    setLastCreated(result.data);
    setRecords(useCase.listLessons());
  };

  const handleDeleteLesson = (id: string) => {
    useCase.deleteLesson(id);
    setRecords(useCase.listLessons());
    if (lastCreated?.id === id) {
      setLastCreated(null);
    }
  };

  const handleResetStore = () => {
    useCase.resetCatalog();
    setRecords(useCase.listLessons());
    setValidationIssues([]);
    setLastCreated(null);
  };

  const downloadFilename = artifact.filename.split('/').pop() ?? 'lesson.schema.ts';

  return (
    <div className="bg-slate-50">
      {/* 01. Generatore Schema Zod, Mock Repository & DI NestJS */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">
              01. Clean Architecture, Zod &amp; Dependency Injection
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Schema Zod e Mock Sostituibile a Supabase
            </h2>
          </div>
          <p className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
            DB_DRIVER=mock | supabase · Zero modifiche al Domain
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Configuration Controls */}
          <div className="min-w-0 space-y-6 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Database intercambiabile per sviluppo e test
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Con <strong className="text-slate-700">Zod</strong> definisci una sola volta lo
                schema e i tipi TypeScript in <code className="font-mono">@{normalizedScope}/domain</code>.
                Tramite <strong className="text-slate-700">Dependency Injection</strong>, il
                repository mock validato da Zod sostituisce Supabase in locale e nei test.
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700">Driver DI predefinito (.env)</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSpec((prev) => ({...prev, defaultDriver: 'mock'}))}
                  className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    spec.defaultDriver === 'mock'
                      ? 'border-blue-700 bg-blue-50/70 font-semibold text-slate-950'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="block font-mono">DB_DRIVER=mock</span>
                  <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
                    ZodMockLessonRepository
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSpec((prev) => ({...prev, defaultDriver: 'supabase'}))}
                  className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    spec.defaultDriver === 'supabase'
                      ? 'border-blue-700 bg-blue-50/70 font-semibold text-slate-950'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="block font-mono">DB_DRIVER=supabase</span>
                  <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
                    SupabaseLessonRepository
                  </span>
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700">Artefatto da ispezionare</p>
              <div
                role="tablist"
                aria-label="Tipo di artefatto Zod e Dependency Injection"
                className="mt-2 grid grid-cols-2 gap-2"
              >
                {ZOD_ARTIFACT_TABS.map((tab) => {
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
                <span>Imponi solo URL di documentazione ufficiale nello schema Zod</span>
                <input
                  type="checkbox"
                  checked={spec.enforceOfficialUrls}
                  onChange={(e) =>
                    setSpec((prev) => ({...prev, enforceOfficialUrls: e.target.checked}))
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-blue-700 cursor-pointer"
                />
              </label>
            </div>

            <div className="rounded-lg bg-slate-900 p-4 text-slate-100">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Comando Nx / Test</span>
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('zod-cli-cmd', cliCommand)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'zod-cli-cmd' ? (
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
                data-testid="zod-cli-command"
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
                  onClick={() => void handleCopy('zod-artifact', artifact.code)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                >
                  {copiedId === 'zod-artifact' ? (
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
              data-testid="zod-code-preview"
              className="flex-1 overflow-x-auto p-5 font-mono text-xs leading-relaxed text-slate-100"
            >
              <code>{artifact.code}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* 02. Laboratorio Live: Validazione Zod & Sostituzione Adapter via DI */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                02. Laboratorio Live con Zod Reale &amp; Inversione delle Dipendenze
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Scambia il Database via DI e valida i payload con Zod
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Questo laboratorio esegue realmente{' '}
                <code className="font-mono text-xs">CreateLessonInputSchema.safeParse()</code> di{' '}
                <strong className="text-slate-800">Zod</strong> dentro{' '}
                <code className="font-mono text-xs">LessonCatalogUseCase</code>. Cambia il driver
                iniettato e verifica che la logica applicativa resti identica.
              </p>
            </div>
          </div>

          {/* DI Driver Switcher Bar */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Composition Root (Token DI: <code className="font-mono">LESSON_REPOSITORY_PORT</code>)
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Adapter attivo:{' '}
                  <strong data-testid="active-di-adapter" className="font-mono text-slate-950">
                    {adapterInfo.adapterLabel}
                  </strong>{' '}
                  — {adapterInfo.persistenceNote}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-testid="live-driver-mock"
                  aria-label="Inietta DB_DRIVER=mock nel laboratorio live"
                  onClick={() => handleSwitchDriver('mock')}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    driver === 'mock'
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Database className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>DB_DRIVER=mock</span>
                </button>
                <button
                  type="button"
                  data-testid="live-driver-supabase"
                  aria-label="Inietta DB_DRIVER=supabase nel laboratorio live"
                  onClick={() => handleSwitchDriver('supabase')}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    driver === 'supabase'
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Database className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>DB_DRIVER=supabase</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Interactive Zod Form */}
            <form
              onSubmit={handleCreateLesson}
              noValidate
              className="min-w-0 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5"
            >
              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Preset rapidi di test (Zod safeParse)
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(VALID_PRESET);
                      setValidationIssues([]);
                    }}
                    className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Valido (Zod + DI)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(INVALID_URL_PRESET);
                      setValidationIssues([]);
                    }}
                    className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Errore: URL non ufficiale
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(INVALID_SLUG_PRESET);
                      setValidationIssues([]);
                    }}
                    className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Errore: Slug non valido
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="zod-lesson-title" className="block text-xs font-semibold text-slate-700">
                  Titolo lezione (min 5 caratteri)
                </label>
                <input
                  id="zod-lesson-title"
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft((prev) => ({...prev, title: e.target.value}))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="zod-lesson-slug" className="block text-xs font-semibold text-slate-700">
                    Slug univoco (kebab-case)
                  </label>
                  <input
                    id="zod-lesson-slug"
                    type="text"
                    value={draft.slug}
                    onChange={(e) => setDraft((prev) => ({...prev, slug: e.target.value}))}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="zod-lesson-stack" className="block text-xs font-semibold text-slate-700">
                    Tecnologia
                  </label>
                  <select
                    id="zod-lesson-stack"
                    value={draft.stack}
                    onChange={(e) =>
                      setDraft((prev) => ({...prev, stack: e.target.value as LessonStack}))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="zod">zod</option>
                    <option value="angular">angular</option>
                    <option value="nestjs">nestjs</option>
                    <option value="supabase">supabase</option>
                    <option value="nx">nx</option>
                    <option value="rxjs">rxjs</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="zod-lesson-level" className="block text-xs font-semibold text-slate-700">
                    Livello
                  </label>
                  <select
                    id="zod-lesson-level"
                    value={draft.level}
                    onChange={(e) =>
                      setDraft((prev) => ({...prev, level: e.target.value as LessonLevel}))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="base">base</option>
                    <option value="intermedio">intermedio</option>
                    <option value="avanzato">avanzato</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="zod-lesson-url" className="block text-xs font-semibold text-slate-700">
                    URL fonte ufficiale
                  </label>
                  <input
                    id="zod-lesson-url"
                    type="url"
                    value={draft.officialUrl}
                    onChange={(e) => setDraft((prev) => ({...prev, officialUrl: e.target.value}))}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Valida con Zod e salva nel Repository</span>
              </button>

              {validationIssues.length > 0 && (
                <div
                  role="alert"
                  data-testid="zod-validation-errors"
                  className="rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-900"
                >
                  <div className="flex items-center gap-1.5 font-semibold text-red-800">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Validazione Zod fallita ({validationIssues.length})</span>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {validationIssues.map((issue) => (
                      <li key={`${issue.field}-${issue.message}`}>
                        <code className="font-mono font-semibold">{issue.field}</code>:{' '}
                        {issue.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {lastCreated && (
                <div
                  data-testid="zod-validation-success"
                  className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950"
                >
                  <div className="flex items-center gap-1.5 font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Salvato tramite {adapterInfo.adapterLabel} (ID:{' '}
                      <code className="font-mono">{lastCreated.id}</code>)
                    </span>
                  </div>
                </div>
              )}
            </form>

            {/* Right: Live Repository Records */}
            <div className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    Record nel Repository ({records.length})
                  </p>
                  <p className="text-xs text-slate-500">
                    Ogni riga è garantita conforme a <code className="font-mono">LessonEntitySchema</code>.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleResetStore}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ripristina seed</span>
                </button>
              </div>

              {records.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    Repository vuoto — aggiungi una lezione valida o ripristina i seed di test.
                  </p>
                </div>
              ) : (
                <ul data-testid="zod-repository-list" className="divide-y divide-slate-200">
                  {records.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-slate-700">{item.id}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{item.stack}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.level}</span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-slate-950">{item.title}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
                          <span className="font-mono text-slate-500">{item.slug}</span>
                          <a
                            href={item.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                          >
                            <span>Fonte ufficiale</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteLesson(item.id)}
                        aria-label={`Elimina "${item.title}"`}
                        className="inline-flex items-center gap-1 self-start rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 whitespace-nowrap shrink-0 sm:self-center cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Elimina</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 03. Checklist Operativa Passo 6 */}
      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">03. Esecuzione Passo 6</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Checklist Zod, Mock Repository &amp; Dependency Injection
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Configura nel repository <code className="font-mono text-xs">{repoSlug}</code> un
                database completamente sostituibile per accelerare sviluppo offline e suite di test.
              </p>
            </div>

            <div className="min-w-[200px]">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Avanzamento Passo 6</span>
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
                  Passo 6 completato: schema Zod, Mock Repository sostituibile e DI verificati.
                </p>
                <p className="mt-1 text-sm text-emerald-800">
                  Ora il database è completamente intercambiabile per test e sviluppo locale; dimmi
                  pure quando vuoi passare al{' '}
                  <strong>Passo 7 (Stream Asincroni RxJS &amp; Interop Signals)</strong>.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
