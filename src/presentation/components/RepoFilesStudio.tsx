import {useState} from 'react';
import {Check, Copy, Download, FileCode2, FileText, RotateCcw} from 'lucide-react';
import {
  type RepoConfig,
  sanitizeGithubHandle,
  sanitizeSlug,
} from '../../domain/repoBlueprint';
import {copyToClipboard, downloadTextFile} from '../../infrastructure/architectClient';

interface RepoFilesStudioProps {
  config: RepoConfig;
  promptMarkdown: string;
  readmeMarkdown: string;
  onConfigChange: (next: RepoConfig) => void;
  onReset: () => void;
}

type ActiveFile = 'prompt' | 'readme';

export function RepoFilesStudio({
  config,
  promptMarkdown,
  readmeMarkdown,
  onConfigChange,
  onReset,
}: RepoFilesStudioProps) {
  const [activeFile, setActiveFile] = useState<ActiveFile>('prompt');
  const [copiedTarget, setCopiedTarget] = useState<string | null>(null);

  const currentContent = activeFile === 'prompt' ? promptMarkdown : readmeMarkdown;
  const currentFilename = activeFile === 'prompt' ? 'PROMPT.md' : 'README.md';
  const lineCount = currentContent.split('\n').length;
  const normalizedSlug = sanitizeSlug(config.repoSlug);
  const normalizedHandle = sanitizeGithubHandle(config.githubUsername);

  const handleCopy = async (target: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedTarget(target);
      window.setTimeout(() => setCopiedTarget(null), 1800);
    }
  };

  return (
    <section id="file-repo" className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500">01. Generatore File Fondativi</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Personalizza e scarica PROMPT.md e README.md
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Imposta i parametri del <strong>nuovo repository dedicato al Monorepo Target</strong>{' '}
            (separato dalla palestra{' '}
            <code className="font-mono text-xs">alai-arpas/alai-ang-type-nest</code>): entrambi i
            file e i comandi Git si aggiornano in tempo reale.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ripristina predefiniti</span>
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Form di configurazione */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
          <h3 className="text-base font-semibold text-slate-950">Parametri Monorepo Target</h3>
          <p className="mt-1 text-xs text-slate-500">
            Nuovo repository:{' '}
            <span className="font-mono text-slate-700">
              github.com/{normalizedHandle}/{normalizedSlug}
            </span>
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="project-name-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Nome del progetto target
              </label>
              <input
                id="project-name-input"
                type="text"
                value={config.projectName}
                onChange={(e) => onConfigChange({...config, projectName: e.target.value})}
                placeholder="ArchStack Monorepo"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="repo-slug-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Nome nuovo repository Monorepo Target
              </label>
              <input
                id="repo-slug-input"
                type="text"
                value={config.repoSlug}
                onChange={(e) => onConfigChange({...config, repoSlug: e.target.value})}
                placeholder="alai-monorepo-app"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 transition-colors focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <label
                  htmlFor="github-user-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Username GitHub
                </label>
                <input
                  id="github-user-input"
                  type="text"
                  value={config.githubUsername}
                  onChange={(e) => onConfigChange({...config, githubUsername: e.target.value})}
                  placeholder="tuo-utente"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 transition-colors focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="default-branch-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Branch principale
                </label>
                <input
                  id="default-branch-input"
                  type="text"
                  value={config.defaultBranch}
                  onChange={(e) => onConfigChange({...config, defaultBranch: e.target.value})}
                  placeholder="main"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 transition-colors focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="stack-note-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Sintesi obiettivo stack
              </label>
              <textarea
                id="stack-note-input"
                rows={3}
                value={config.targetStackNote}
                onChange={(e) => onConfigChange({...config, targetStackNote: e.target.value})}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="text-xs font-semibold text-slate-700">Struttura del repository Passo 1</p>
            <pre className="mt-2 rounded-lg bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-200 overflow-x-auto">
{`${normalizedSlug}/
├── PROMPT.md
└── README.md`}
            </pre>
          </div>
        </div>

        {/* Anteprima file Markdown */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
            <div
              role="tablist"
              aria-label="Seleziona file del repository base"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeFile === 'prompt'}
                onClick={() => setActiveFile('prompt')}
                className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeFile === 'prompt'
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>PROMPT.md</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeFile === 'readme'}
                onClick={() => setActiveFile('readme')}
                className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeFile === 'readme'
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>README.md</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500 tabular-nums">{lineCount} righe</span>

              <button
                type="button"
                onClick={() => handleCopy(currentFilename, currentContent)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedTarget === currentFilename ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">Copiato</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copia {currentFilename}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => downloadTextFile(currentFilename, currentContent)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Scarica</span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-x-auto bg-slate-950 p-5 rounded-b-xl">
            <pre
              data-testid="file-preview-content"
              className="max-h-[480px] overflow-y-auto font-mono text-xs leading-6 text-slate-100 whitespace-pre-wrap"
            >
              {currentContent}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
