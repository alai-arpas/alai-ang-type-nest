import {Download} from 'lucide-react';

interface TopBarProps {
  onDownloadPrompt: () => void;
}

export function TopBar({onDownloadPrompt}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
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
            href="#file-repo"
            className="transition-colors duration-150 hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            File del Repo
          </a>
          <a
            href="#guida-git"
            className="transition-colors duration-150 hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Guida Git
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
            onClick={onDownloadPrompt}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Scarica PROMPT.md</span>
          </button>
        </div>
      </div>
    </header>
  );
}
