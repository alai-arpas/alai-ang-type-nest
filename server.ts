/**
 * Micro-backend Express della palestra ArchStack Studio.
 *
 * Responsabilità uniche:
 * 1. Esporre `POST /api/architect/refine` proteggendo `GEMINI_API_KEY` solo lato server.
 * 2. Servire la SPA React: tramite middleware Vite in sviluppo, oppure file statici da `dist/` in produzione.
 */
import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY non configurata sul server. Configura la chiave nel pannello Settings > Secrets.',
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ARCHITECT_SYSTEM_INSTRUCTION = `Sei un Senior Software Engineer e Software Architect esperto in Angular (Standalone, Zoneless, Angular Signals, Angular CLI, Angular Material), NestJS, Zod (validazione schema runtime TypeScript-first), database relazionali PostgreSQL con Supabase, Monorepo Nx, RxJS, TypeScript strict, GitHub e deployment su Vercel.

Regole obbligatorie:
1. Rispondi sempre in italiano chiaro, pragmatico e progressivo (un passo alla volta).
2. Usa ESCLUSIVAMENTE documentazione ufficiale come fonte primaria: angular.dev, material.angular.dev, docs.nestjs.com, supabase.com/docs, zod.dev, nx.dev/docs, rxjs.dev, typescriptlang.org, vercel.com/docs, docs.github.com, ai.google.dev.
3. Applica rigorosamente DDD e Clean Architecture (domain puro e testabile, application, infrastructure, presentation).
4. Per Angular privilegia sempre Angular Signals (signal, computed, input, output) per stato sincrono e derivato; consiglia RxJS solo per stream asincroni complessi (debounce, cancellation con switchMap, WebSocket/SSE) con toSignal().
5. Siamo attualmente al Passo 8 (Deployment continuo monorepo Nx su Vercel con vercel.json e nx-ignore, pipeline GitHub Actions CI con DB_DRIVER=mock, passaggio sicuro a Supabase Free via Secrets Vercel e flusso quotidiano Google AI Studio / Antigravity) nel monorepo alai-arpas/alai-ang-type-nest: mantieni i consigli concreti e allineati a vercel.com/docs/monorepos/nx, docs.github.com/en/actions e ai.google.dev/gemini-api/docs.`;

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.post('/api/architect/refine', async (req, res) => {
    try {
      const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
      const promptMarkdown =
        typeof req.body?.promptMarkdown === 'string' ? req.body.promptMarkdown.slice(0, 8000) : '';

      if (!question || question.length < 4) {
        res.status(400).json({
          error: 'Inserisci una domanda tecnica di almeno 4 caratteri.',
        });
        return;
      }

      const ai = getGeminiClient();
      const contents = promptMarkdown
        ? `Contesto attuale di PROMPT.md del repository base:\n\n${promptMarkdown}\n\n---\nDomanda dello sviluppatore:\n${question}`
        : question;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: ARCHITECT_SYSTEM_INSTRUCTION,
          tools: [{googleSearch: {}}],
        },
      });

      const reply = response.text?.trim() || '';
      if (!reply) {
        res.status(502).json({
          error: 'Nessuna risposta generata dal modello. Riprova tra qualche secondo.',
        });
        return;
      }

      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const seenUris = new Set<string>();
      const sources: {title: string; uri: string}[] = [];

      for (const chunk of rawChunks) {
        const uri = chunk.web?.uri;
        const title = chunk.web?.title;
        if (uri && !seenUris.has(uri)) {
          seenUris.add(uri);
          sources.push({
            title: title || uri,
            uri,
          });
        }
      }

      res.json({reply, sources: sources.slice(0, 6)});
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Errore imprevisto durante la richiesta all’AI Architect.';
      console.error('[api/architect/refine] error:', err);
      res.status(500).json({error: message});
    }
  });

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ArchStack Studio listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
