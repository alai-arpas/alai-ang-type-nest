import {useState} from 'react';
import {ArrowDown, Download, Layers} from 'lucide-react';

interface HeroSectionProps {
  completedCount: number;
  totalCount: number;
  percentage: number;
  onDownloadBoth: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_clean_architecture_1796322087783.jpg';

export function HeroSection({
  completedCount,
  totalCount,
  percentage,
  onDownloadBoth,
}: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="top" className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>Passo 1 di 7</span>
                <span aria-hidden="true">·</span>
                <span>Repository Base</span>
                <span aria-hidden="true">·</span>
                <span>Solo Documentazione Ufficiale</span>
              </div>

              <h1 className="headline-balance mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
                Parti dal repository base con PROMPT.md e README.md
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
                Costruiamo lo stack completo un passo alla volta, senza errori di configurazione.
                Prima di inizializzare Nx, Angular, NestJS e Supabase, creiamo su GitHub un
                repository pulito contenente il contratto architetturale di lungo periodo e tutti i
                collegamenti ufficiali.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#file-repo"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800 whitespace-nowrap shrink-0"
                >
                  <span>Configura i due file</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onDownloadBoth}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Scarica PROMPT.md e README.md</span>
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-slate-200 pt-6">
              <div>
                <p className="text-xs text-slate-500">File iniziali</p>
                <p className="mt-1 font-mono text-xl font-semibold text-slate-950 tabular-nums">
                  2 file
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Fonti ufficiali</p>
                <p className="mt-1 font-mono text-xl font-semibold text-slate-950 tabular-nums">
                  10 siti
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Avanzamento Passo 1</p>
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
