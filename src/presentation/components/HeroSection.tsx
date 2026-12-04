import {useState} from 'react';
import {ArrowDown, Download, Layers} from 'lucide-react';
import {OFFICIAL_SOURCES} from '../../domain/repoBlueprint';
import type {ActiveStep} from '../../infrastructure/storage';

interface HeroSectionProps {
  activeStep: ActiveStep;
  targetRepoLabel: string;
  onSelectStep: (step: ActiveStep) => void;
  completedCount: number;
  totalCount: number;
  percentage: number;
  onSecondaryDownload: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_clean_architecture_1796322087783.jpg';

const HERO_COPY: Record<
  ActiveStep,
  {
    headline: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    metricLabel: string;
    metricValue: string;
  }
> = {
  1: {
    headline: 'Nuovo repository Target: separa il Monorepo dalla Palestra',
    description:
      'La palestra reale resta su alai-arpas/alai-ang-type-nest (Google AI Studio). Qui prepari PROMPT.md e README.md per il nuovo repository dedicato al Monorepo Target (es. alai-arpas/alai-monorepo-app).',
    primaryCta: 'Configura i due file',
    secondaryCta: 'Scarica PROMPT.md e README.md',
    metricLabel: 'File iniziali',
    metricValue: '2 file',
  },
  2: {
    headline: 'Monorepo Nx dedicato, TypeScript strict e confini DDD',
    description:
      'Creiamo il workspace Nx con create-nx-workspace in una cartella e in un repository separati dalla palestra, con le 4 librerie DDD (domain, application, infrastructure, ui) e controllo automatico delle dipendenze.',
    primaryCta: 'Apri laboratorio Nx',
    secondaryCta: 'Scarica file Nx (3 file)',
    metricLabel: 'Librerie DDD',
    metricValue: '4 libs',
  },
  3: {
    headline: 'Frontend Angular CLI, Material M3, Signals e RxJS interop',
    description:
      'Dopo aver creato il monorepo Nx dedicato, generiamo apps/web con componenti standalone OnPush, Angular Material Design 3 e una regola chiara per scegliere tra Angular Signals e RxJS.',
    primaryCta: 'Apri studio Angular',
    secondaryCta: 'Scarica app.config & M3',
    metricLabel: 'Architettura UI',
    metricValue: 'OnPush + M3',
  },
  4: {
    headline: 'Backend NestJS modulare, porte DDD e unit test isolati',
    description:
      'Costruiamo apps/api nel monorepo Nx condividendo entità e Repository Port in @alai/domain, con ValidationPipe strict, Custom Providers DI e test veloci prima di collegare Supabase.',
    primaryCta: 'Apri studio NestJS',
    secondaryCta: 'Scarica Port & Controller',
    metricLabel: 'Architettura API',
    metricValue: 'NestJS + DI',
  },
  5: {
    headline: 'Supabase Free, migrazioni SQL, RLS e variabili predisposte',
    description:
      'Predisponiamo .env.example, lo schema PostgreSQL normalizzato, le policy Row Level Security e SupabaseLessonRepository con fallback InMemory: potrai inserire le chiavi del DB Free alla fine.',
    primaryCta: 'Apri studio Supabase',
    secondaryCta: 'Scarica .env & SQL',
    metricLabel: 'Database & Policy',
    metricValue: 'SQL + RLS',
  },
  6: {
    headline: 'Schema Zod, Mock sostitutivo di Supabase e Dependency Injection',
    description:
      'Definiamo gli schemi runtime con Zod in @alai/domain e creiamo ZodMockLessonRepository intercambiabile con Supabase tramite Dependency Injection (DB_DRIVER=mock|supabase), per test rapidi e zero dipendenze esterne.',
    primaryCta: 'Apri studio Zod & DI',
    secondaryCta: 'Scarica Schema & Mock',
    metricLabel: 'Contratti & Test',
    metricValue: 'Zod + DI',
  },
  7: {
    headline: 'Stream asincroni RxJS mirati e interop con Angular Signals',
    description:
      'Usiamo Angular Signals come default per lo stato sincrono e integriamo RxJS solo dove eccelle (debounceTime, cancellazione HTTP con switchMap, rxResource e marble test) rientrando subito via toSignal().',
    primaryCta: 'Apri studio RxJS & Signals',
    secondaryCta: 'Scarica Store & Marble Test',
    metricLabel: 'Reattività Async',
    metricValue: 'RxJS + Sig',
  },
  8: {
    headline: 'Deployment continuo Vercel, CI GitHub Actions e flusso AI',
    description:
      'Configuriamo vercel.json con nx-ignore, la CI GitHub Actions su DB_DRIVER=mock, il Gate di sicurezza pre-rilascio (pronto per lo switch a Supabase Free via Secrets) e il ciclo quotidiano con Google AI Studio e Antigravity.',
    primaryCta: 'Apri studio Vercel & AI',
    secondaryCta: 'Scarica vercel.json & CI',
    metricLabel: 'Deploy & Flusso AI',
    metricValue: 'CI/CD + AI',
  },
};

export function HeroSection({
  activeStep,
  targetRepoLabel,
  onSelectStep,
  completedCount,
  totalCount,
  percentage,
  onSecondaryDownload,
}: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);
  const copy = HERO_COPY[activeStep];

  return (
    <section id="top" className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>Passo {activeStep} di 8</span>
                <span aria-hidden="true">·</span>
                <span>
                  Target:{' '}
                  <span className="font-mono text-slate-800">{targetRepoLabel}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Palestra:{' '}
                  <span className="font-mono text-slate-600">alai-arpas/alai-ang-type-nest</span>
                </span>
              </div>

              <h1 className="headline-balance mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
                {copy.headline}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
                {copy.description}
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
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeStep === 1
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  1 · Repo
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeStep === 2}
                  onClick={() => onSelectStep(2)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeStep === 2
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  2 · Nx
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeStep === 3}
                  onClick={() => onSelectStep(3)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeStep === 3
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  3 · Angular
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeStep === 4}
                  onClick={() => onSelectStep(4)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeStep === 4
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  4 · NestJS
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeStep === 5}
                  onClick={() => onSelectStep(5)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeStep === 5
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  5 · Supabase
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeStep === 6}
                  onClick={() => onSelectStep(6)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeStep === 6
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  6 · Zod Mock
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeStep === 7}
                  onClick={() => onSelectStep(7)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeStep === 7
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  7 · RxJS
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeStep === 8}
                  onClick={() => onSelectStep(8)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeStep === 8
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  8 · Vercel
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <a
                  href="#workspace-passo"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800 whitespace-nowrap shrink-0"
                >
                  <span>{copy.primaryCta}</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onSecondaryDownload}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.secondaryCta}</span>
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-3 border-t border-slate-200 pt-6 sm:gap-6">
              <div className="min-w-0">
                <p className="text-xs text-slate-500">{copy.metricLabel}</p>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-950 tabular-nums whitespace-nowrap sm:text-xl">
                  {copy.metricValue}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Fonti ufficiali</p>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-950 tabular-nums whitespace-nowrap sm:text-xl">
                  {OFFICIAL_SOURCES.length} siti
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Avanzamento Passo {activeStep}</p>
                <p className="mt-1 font-mono text-sm font-semibold text-blue-700 tabular-nums whitespace-nowrap sm:text-xl">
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
