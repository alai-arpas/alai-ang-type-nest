import {useState} from 'react';
import {Check, CheckCircle2, Copy, ExternalLink} from 'lucide-react';
import {type GitStep} from '../../domain/repoBlueprint';
import {copyToClipboard} from '../../infrastructure/architectClient';

interface GitStepChecklistProps {
  steps: GitStep[];
  completedStepIds: string[];
  percentage: number;
  allDone: boolean;
  onToggleStep: (stepId: string) => void;
}

export function GitStepChecklist({
  steps,
  completedStepIds,
  percentage,
  allDone,
  onToggleStep,
}: GitStepChecklistProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyCommand = async (id: string, command: string) => {
    const ok = await copyToClipboard(command);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  return (
    <section id="guida-git" className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-slate-500">02. Sync &amp; Verifica Senza Errori</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Sincronizza e verifica il repository in 4 passaggi
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Il repository su GitHub è già creato: salva l&apos;applet, esegui il push dal pannello
              GitHub sync e verifica il clone locale prima del Passo 2.
            </p>
          </div>

          <div className="w-full sm:w-56">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Progresso Passo 1</span>
              <span className="font-mono tabular-nums text-slate-900">{percentage}%</span>
            </div>
            <div
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              aria-valuenow={percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Avanzamento creazione repository base"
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
                  <div className="flex items-start gap-4 lg:max-w-xl">
                    <div className="pt-0.5">
                      <input
                        id={`check-${step.id}`}
                        type="checkbox"
                        checked={isDone}
                        onChange={() => onToggleStep(step.id)}
                        aria-label={`Segna come completato: ${step.title}`}
                        className="h-5 w-5 rounded border-slate-300 text-blue-700 focus:ring-blue-600 cursor-pointer"
                      />
                    </div>

                    <div>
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

                      <p className="mt-2 text-xs text-slate-600">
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

                  <div className="w-full lg:w-[440px] shrink-0">
                    <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                      <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2">
                        <span className="font-mono text-[11px] text-slate-400">Terminale</span>
                        <button
                          type="button"
                          onClick={() => handleCopyCommand(step.id, step.command)}
                          aria-label={`Copia comando passaggio ${step.number}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 transition-colors hover:text-white cursor-pointer"
                        >
                          {copiedId === step.id ? (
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
            className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-emerald-950">
                  Passo 1 completato: repository base pronto su GitHub
                </p>
                <p className="mt-0.5 text-xs text-emerald-800">
                  Quando sei pronto per il Passo 2, chiedimi di inizializzare il Monorepo Nx con
                  TypeScript strict e regole Module Boundaries.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
