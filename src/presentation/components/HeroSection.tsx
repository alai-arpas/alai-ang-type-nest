import {useState} from 'react';
import {ArrowDown, Download, Layers} from 'lucide-react';

interface HeroSectionProps {
  activeStep: 1 | 2;
  onSelectStep: (step: 1 | 2) => void;
  completedCount: number;
  totalCount: number;
  percentage: number;
  onSecondaryDownload: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_clean_architecture_1796322087783.jpg';

export function HeroSection({
  activeStep,
  onSelectStep,
  completedCount,
  totalCount,
  percentage,
  onSecondaryDownload,
}: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="top" className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>Passo {activeStep} di 7</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-700">alai-arpas/alai-ang-type-nest</span>
                <span aria-hidden="true">·</span>
                <span>Branch main</span>
              </div>

              <h1 className="headline-balance mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
                {activeStep === 2
                  ? 'Monorepo Nx, TypeScript strict e confini Clean Architecture'
                  : 'Repository collegato: sincronizza PROMPT.md e README.md'}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
                {activeStep === 2
                  ? 'Ora che il repository base è pronto su GitHub, configuriamo il monorepo Nx con le 4 librerie DDD (domain, application, infrastructure, ui), strict type-checking e controllo automatico delle dipendenze.'
                  : 'Il repository alai-arpas/alai-ang-type-nest è creato e connesso a Google AI Studio. Verifica PROMPT.md e README.md con tutte le fonti ufficiali ed esegui il push dal pannello GitHub sync.'}
              </p>

              {/* Step Switcher nel workspace (mai nella Top Bar) */}
              <div
                role="tablist"
                aria-label="Seleziona il passo del percorso"
                className="mt-6 inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeStep === 1}
                  onClick={() => onSelectStep(1)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeStep === 1
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  Passo 1 · Repo Base
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeStep === 2}
                  onClick={() => onSelectStep(2)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeStep === 2
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  Passo 2 · Monorepo Nx &amp; DDD
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <a
                  href="#workspace-passo"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800 whitespace-nowrap shrink-0"
                >
                  <span>{activeStep === 2 ? 'Apri laboratorio Nx' : 'Configura i due file'}</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onSecondaryDownload}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {activeStep === 2
                      ? 'Scarica file Nx (3 file)'
                      : 'Scarica PROMPT.md e README.md'}
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-slate-200 pt-6">
              <div>
                <p className="text-xs text-slate-500">
                  {activeStep === 2 ? 'Librerie DDD' : 'File iniziali'}
                </p>
                <p className="mt-1 font-mono text-xl font-semibold text-slate-950 tabular-nums">
                  {activeStep === 2 ? '4 libs' : '2 file'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Fonti ufficiali</p>
                <p className="mt-1 font-mono text-xl font-semibold text-slate-950 tabular-nums">
                  10 siti
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Avanzamento Passo {activeStep}</p>
                <p className="mt-1 font-mono text-xl font-semibold text-blue-700 tabular-nums">
                  {completedCount}/{totalCount} ({percentage}%)
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Rappresentazione isometrica a strati concentrici di Clean Architecture e Domain-Driven Design"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 p-8 text-center">
                  <Layers className="h-12 w-12 text-blue-700" aria-hidden="true" />
                  <p className="mt-3 font-display text-lg font-semibold text-slate-900">
                    Clean Architecture &amp; DDD
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Domain · Application · Infrastructure · Presentation
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
