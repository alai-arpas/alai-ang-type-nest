import {type FormEvent, useState} from 'react';
import {AlertCircle, ExternalLink, Loader2, Send} from 'lucide-react';
import {
  type ArchitectRefineResponse,
  askArchitect,
} from '../../infrastructure/architectClient';

interface AiArchitectAssistantProps {
  promptMarkdown: string;
}

const STARTER_QUESTIONS = [
  'Come configuro vercel.json e npx nx-ignore per un monorepo Nx con Angular e NestJS?',
  'Come passo su Vercel da DB_DRIVER=mock al mio database Supabase Free usando solo i Secrets senza toccare il codice?',
  'Come strutturo una pipeline GitHub Actions con nx affected e il flusso quotidiano Google AI Studio + Antigravity?',
];

export function AiArchitectAssistant({promptMarkdown}: AiArchitectAssistantProps) {
  const [question, setQuestion] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ArchitectRefineResponse | null>(null);

  const submitQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (trimmed.length < 4) {
      setValidationError('Scrivi una domanda tecnica di almeno 4 caratteri prima di inviare.');
      return;
    }

    setValidationError(null);
    setApiError(null);
    setLoading(true);
    try {
      const response = await askArchitect(trimmed, promptMarkdown);
      setResult(response);
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'Errore di comunicazione con il server AI Architect.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuestion(question);
  };

  return (
    <section id="assistente-ai" className="scroll-mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-xs font-medium text-slate-500">04. Strumento AI Integrato</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          AI Senior Architect su fonti ufficiali
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Chiedi supporto su deploy monorepo Nx su <strong className="text-slate-800">Vercel</strong> (
          <code className="font-mono text-xs">vercel.json</code>,{' '}
          <code className="font-mono text-xs">nx-ignore</code>), pipeline{' '}
          <strong className="text-slate-800">GitHub Actions</strong>, passaggio a{' '}
          <strong className="text-slate-800">Supabase Free</strong> o flusso{' '}
          <strong className="text-slate-800">Google AI Studio / Antigravity</strong>. Il backend
          interroga Gemini ancorato alla documentazione ufficiale.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {STARTER_QUESTIONS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setQuestion(sample);
                setValidationError(null);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5">
          <label htmlFor="architect-question" className="block text-xs font-semibold text-slate-700">
            Domanda per il Senior Architect
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              id="architect-question"
              type="text"
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Es. Come gestisco Preview Environments Vercel con DB_DRIVER=mock e Produzione con Supabase Free?"
              className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analisi in corso...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Chiedi all&apos;Architect</span>
                </>
              )}
            </button>
          </div>

          {validationError && (
            <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-700">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </p>
          )}
        </form>

        {apiError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 text-red-700 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Richiesta non completata</p>
              <p className="mt-0.5 text-xs text-red-800">{apiError}</p>
            </div>
          </div>
        )}

        {result && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6">
            <p className="text-xs font-semibold text-slate-500">Risposta AI Senior Architect</p>
            <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
              {result.reply}
            </div>

            {result.sources.length > 0 && (
              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="text-xs font-semibold text-slate-600">Fonti consultate</p>
                <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                  {result.sources.map((src) => (
                    <li key={src.uri}>
                      <a
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                      >
                        <span>{src.title}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
