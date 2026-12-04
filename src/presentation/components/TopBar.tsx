import {Download} from 'lucide-react';
import type {ActiveStep} from '../../infrastructure/storage';

interface TopBarProps {
  activeStep: ActiveStep;
  onSelectStep: (step: ActiveStep) => void;
  onPrimaryDownload: () => void;
}

export function TopBar({activeStep, onSelectStep, onPrimaryDownload}: TopBarProps) {
  const primaryLabel =
    activeStep === 8
      ? 'Scarica vercel.json'
      : activeStep === 7
        ? 'Scarica store RxJS'
        : activeStep === 6
          ? 'Scarica schema Zod'
          : activeStep === 5
            ? 'Scarica .env.example'
            : activeStep === 4
              ? 'Scarica lesson.port.ts'
              : activeStep === 3
                ? 'Scarica app.config.ts'
                : activeStep === 2
                  ? 'Scarica tsconfig'
                  : 'Scarica PROMPT.md';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6 md:gap-8">
        <a
          href="#top"
          className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-lg"
        >
          ArchStack Studio
        </a>

        <nav
          aria-label="Navigazione principale"
          className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-600"
        >
          <a
            href="#workspace-passo"
            onClick={() => onSelectStep(7)}
            className={`transition-colors duration-150 hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
              activeStep <= 7 ? 'font-semibold text-slate-950' : ''
            }`}
          >
            Passi 1–7
          </a>
          <a
            href="#workspace-passo"
            onClick={() => onSelectStep(8)}
            className={`transition-colors duration-150 hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
              activeStep === 8 ? 'font-semibold text-slate-950' : ''
            }`}
          >
            Passo 8: Vercel
          </a>
          <a
            href="#docs-architettura"
            className="transition-colors duration-150 hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Docs &amp; C4
          </a>
          <a
            href="#fonti-ufficiali"
            className="transition-colors duration-150 hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Fonti Ufficiali
          </a>
          <a
            href="#assistente-ai"
            className="transition-colors duration-150 hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            AI Architect
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer sm:gap-2 sm:px-4 sm:text-sm"
          >
            <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>{primaryLabel}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
