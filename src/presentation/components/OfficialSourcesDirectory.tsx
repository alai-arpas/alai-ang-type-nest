import {useMemo, useState} from 'react';
import {ExternalLink, Search} from 'lucide-react';
import {
  LONG_TERM_ROADMAP,
  OFFICIAL_SOURCES,
  type OfficialSource,
} from '../../domain/repoBlueprint';

type CategoryFilter = 'all' | OfficialSource['category'];

const CATEGORY_TABS: {id: CategoryFilter; label: string}[] = [
  {id: 'all', label: 'Tutte'},
  {id: 'frontend', label: 'Frontend'},
  {id: 'backend', label: 'Backend'},
  {id: 'database', label: 'Database'},
  {id: 'tooling', label: 'Monorepo & Deploy'},
  {id: 'ai', label: 'AI'},
];

const CATEGORY_LABELS: Record<OfficialSource['category'], string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  database: 'Database',
  tooling: 'Monorepo & Deploy',
  ai: 'AI & Prototipazione',
};

export function OfficialSourcesDirectory() {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');

  const filteredSources = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OFFICIAL_SOURCES.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.technology.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q) ||
        item.host.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <section id="fonti-ufficiali" className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-slate-500">03. Solo Fonti Primarie Verificate</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Documentazione ufficiale inclusa nel README
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Ogni collegamento punta direttamente alla documentazione ufficiale dei maintainer.
              Nessun blog di terze parti o guida obsoleta.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca tecnologia o dominio..."
              aria-label="Cerca nella documentazione ufficiale"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 w-fit">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === tab.id
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {filteredSources.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                Nessuna documentazione ufficiale trovata per &ldquo;{query}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setQuery('');
                }}
                className="mt-3 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                Mostra tutte le fonti
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {filteredSources.map((source) => (
                <li
                  key={source.id}
                  className="flex flex-col justify-between gap-3 px-6 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{CATEGORY_LABELS[source.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{source.host}</span>
                    </div>
                    <p className="mt-0.5 text-sm font-semibold text-slate-950">
                      {source.technology}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">{source.role}</p>
                  </div>

                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 transition-colors hover:border-blue-300 hover:bg-blue-50 whitespace-nowrap shrink-0 sm:self-center"
                  >
                    <span>Apri docs</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Roadmap a lungo termine */}
        <div className="mt-12">
          <p className="text-xs font-medium text-slate-500">Visione a Lungo Termine</p>
          <h3 className="mt-1 text-xl font-bold tracking-tight text-slate-950">
            Roadmap incrementale salvata in PROMPT.md
          </h3>

          <ol className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {LONG_TERM_ROADMAP.map((phase) => (
              <li
                key={phase.step}
                className={`rounded-xl border p-5 ${
                  phase.status === 'active'
                    ? 'border-blue-600 bg-white'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-800 tabular-nums">
                    Passo 0{phase.step}
                  </span>
                  <span
                    className={
                      phase.status === 'completed'
                        ? 'font-semibold text-emerald-700'
                        : phase.status === 'active'
                          ? 'font-semibold text-blue-700'
                          : 'text-slate-500'
                    }
                  >
                    {phase.status === 'completed'
                      ? 'Completato'
                      : phase.status === 'active'
                        ? 'In corso ora'
                        : 'Prossima fase'}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-950">{phase.title}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{phase.summary}</p>
                <p className="mt-3 text-xs text-slate-500">{phase.technologies.join(' · ')}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
