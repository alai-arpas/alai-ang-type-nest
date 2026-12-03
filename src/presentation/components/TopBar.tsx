import {Download} from 'lucide-react';
import type {ActiveStep} from '../../infrastructure/storage';

interface TopBarProps {
  activeStep: ActiveStep;
  onSelectStep: (step: ActiveStep) => void;
  onPrimaryDownload: () => void;
}

export function TopBar({activeStep, onSelectStep, onPrimaryDownload}: TopBarProps) {
  const primaryLabel =
    activeStep === 5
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
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 md:gap-8">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          ArchStack Studio
        </a>

        <nav
          aria-label="Navigazione principale"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#workspace-passo"
            onClick={() => onSelectStep(4)}
            className={`transition-colors duration-150 hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
              activeStep <= 4 ? 'font-semibold text-slate-950' : ''
            }`}
          >
            Passi 1–4: App &amp; API
          </a>
          <a
            href="#workspace-passo"
            onClick={() => onSelectStep(5)}
            className={`transition-colors duration-150 hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
              activeStep === 5 ? 'font-semibold text-slate-950' : ''
            }`}
          >
            Passo 5: Supabase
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
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{primaryLabel}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
