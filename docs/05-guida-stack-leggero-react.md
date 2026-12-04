# 05. Guida & Fonti Ufficiali — Stack Leggero (React, Vite, Express, TypeScript)

Questo documento è la **documentazione completa e indipendente dello Stack Leggero** usato per costruire la palestra **ArchStack Studio**.

È mantenuto **completamente separato** dallo stack complesso (Nx, Angular, NestJS, Supabase, Vercel): anche le tecnologie in comune (**TypeScript**, **Zod**, **GitHub**, **Vercel**, **Google AI Studio / Gemini API**) sono elencate e collegate qui in modo autonomo, così puoi studiare o replicare lo stack leggero senza mescolarlo con il monorepo Nx.

---

## 1. Documentazione Ufficiale — Stack Leggero (12 Fonti Primarie)

Ogni tecnologia realmente presente in `package.json` e nel ciclo di sviluppo di questo stack punta esclusivamente alla documentazione ufficiale dei maintainer:

| Tecnologia | Categoria | Ruolo nello Stack Leggero | Sito Ufficiale |
| :--- | :--- | :--- | :--- |
| **React 19** | Frontend | Libreria UI dichiarativa a componenti funzionali e Hook (`useState`, `useMemo`, `useEffect`). | [react.dev](https://react.dev) |
| **Vite 8** | Frontend & Build | Dev server istantaneo, bundling produzione e import nativi `?raw` dei file `docs/*.md`. | [vite.dev](https://vite.dev/guide/) |
| **Tailwind CSS v4** | Frontend & Stile | Design system utility-first integrato tramite plugin `@tailwindcss/vite` senza config PostCSS extra. | [tailwindcss.com](https://tailwindcss.com/docs) |
| **React Flow (`@xyflow/react`)** | Frontend & Diagrammi | Visualizzazione interattiva (zoom, pan, fullscreen, click nodi) dei diagrammi C4 e di flusso. | [reactflow.dev](https://reactflow.dev) |
| **Lucide Icons (`lucide-react`)** | Frontend & UI | Set di icone SVG leggere e tree-shakable per affordance e controlli UI. | [lucide.dev](https://lucide.dev/guide/packages/lucide-react) |
| **Express** | Backend | Micro-server HTTP in `server.ts`: serve la SPA e protegge le chiamate API lato server. | [expressjs.com](https://expressjs.com) |
| **Zod** | Dominio & Validazione | Validazione schemi runtime TypeScript-first (`z.infer`) e contratti condivisi per i mock testabili. | [zod.dev](https://zod.dev) |
| **TypeScript** | Linguaggio & Tooling | Tipizzazione `strict` (`noUnusedLocals`, `noUnusedParameters`) condivisa tra frontend, dominio puro e `server.ts`. | [typescriptlang.org](https://www.typescriptlang.org/docs/) |
| **Node.js `node:test`** | Testing | Runner integrato in Node per eseguire unit test e contract test veloci senza framework pesanti. | [nodejs.org](https://nodejs.org/api/test.html) |
| **GitHub** | Versioning & CI | Repository Git, sincronizzazione codice, Pull Request e workflow automatici GitHub Actions. | [docs.github.com](https://docs.github.com) |
| **Vercel** | Deployment | Hosting e deploy continuo da GitHub per app web React/Vite e ambienti di Preview. | [vercel.com/docs](https://vercel.com/docs) |
| **Google AI Studio / Gemini API** | AI Server-Side | SDK ufficiale `@google/genai` invocato solo in `server.ts` per proteggere `GEMINI_API_KEY`. | [ai.google.dev](https://ai.google.dev/gemini-api/docs) |

---

## 2. Ciclo completo dello Stack Leggero (da React/Vite al Deploy)

```mermaid
flowchart LR
    DEV[1. Setup Snello<br/>Vite 8 + React 19 + TS Strict] -->|Logica isolata| DOM[2. Dominio Puro<br/>src/domain + Zod]
    DOM -->|Verifica istantanea| TST[3. Suite Test<br/>node:test + tsx]
    DOM -->|UI modulare| UI[4. Presentation & Docs<br/>Tailwind v4 + React Flow]
    UI -->|Proxy API sicuro| EXP[5. Micro-Backend<br/>Express server.ts + Gemini]
    EXP -->|GitHub sync + CI| DEP[6. Rilascio Continuo<br/>GitHub + Vercel]
```

---

## 3. Percorso progressivo in 6 passi (Stack Leggero)

Se vuoi costruire da zero un progetto snello con questa stessa architettura pulita, segui questi 6 passi in ordine:

1. **Passo 1 — Bootstrap Vite, React 19 e TypeScript Strict**: inizializza il progetto con Vite, attiva `strict: true`, `noUnusedLocals: true` e `noUnusedParameters: true` in `tsconfig.json` e aggiungi Tailwind CSS v4 via `@tailwindcss/vite`.
2. **Passo 2 — Clean Architecture snella in `src/domain/`**: separa subito la logica pura (`src/domain/`) dai componenti React (`src/presentation/`) e dagli adapter browser (`src/infrastructure/`). Zero import di React o Express dentro `src/domain/`.
3. **Passo 3 — Validazione runtime con Zod e Test con `node:test`**: definisci i contratti dati con Zod e scrivi unit test e contract test `*.test.ts` eseguibili in circa 1 secondo con `npm test` (`tsx --test src/domain/*.test.ts`).
4. **Passo 4 — Interfaccia editoriale e Diagrammi interattivi**: costruisci componenti modulari con Tailwind CSS v4, Lucide Icons e **React Flow (`@xyflow/react`)** leggendo direttamente i file Markdown in `docs/` tramite import `?raw` di Vite.
5. **Passo 5 — Micro-backend Express (`server.ts`) e AI sicura**: aggiungi un unico file `server.ts` che in sviluppo usa il middleware Vite, in produzione serve `dist/`, e confina `GEMINI_API_KEY` e `@google/genai` esclusivamente lato server.
6. **Passo 6 — Versioning GitHub e Deploy continuo**: verifica localmente `npm test`, `npm run lint` e `npm run build`, sincronizza su GitHub e attiva il deploy automatico (es. Vercel o container Node con `npm start`).

---

## 4. Comandi essenziali per studiare e verificare questo stack

```bash
# 1. Installa le dipendenze snelle
npm install

# 2. Avvia Express + Vite in sviluppo su http://localhost:3000
npm run dev

# 3. Esegui tutti gli unit test e contract test del dominio
npm test

# 4. Controllo statico TypeScript strict (inclusi simboli inutilizzati)
npm run lint

# 5. Compila il bundle di produzione
npm run build
```

---

## 5. Quando scegliere lo Stack Leggero vs. lo Stack Complesso

| Scenario | Stack Consigliato | Motivo |
| :--- | :--- | :--- |
| **Palestra didattica, prototipo veloce, tool interno o dashboard snella** | **Stack Leggero (React + Vite + Express)** | Zero configurazione monorepo, avvio in pochi secondi, un solo `package.json`, bundle minimale e Clean Architecture comunque rispettata. |
| **Prodotto enterprise multi-app, team strutturato, backend REST articolato e DB PostgreSQL relazionale** | **Stack Complesso (Nx + Angular + NestJS + Supabase)** | Confini applicati via ESLint Nx (`@nx/enforce-module-boundaries`), DI strutturata NestJS, migrazioni SQL + RLS su Supabase e deploy selettivo `nx-ignore`. |
