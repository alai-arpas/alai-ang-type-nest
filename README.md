# ArchStack Studio — Palestra Interattiva (`alai-arpas/alai-ang-type-nest`)

Repository della **palestra interattiva eseguibile** su GitHub ([`alai-arpas/alai-ang-type-nest`](https://github.com/alai-arpas/alai-ang-type-nest), branch `main`, collegata a Google AI Studio) per studiare passo dopo passo due stack tenuti **rigorosamente separati**:
- **Stack Leggero (questo repository — `alai-arpas/alai-ang-type-nest`)**: app reale eseguibile con **React 19, Vite 8, Tailwind CSS v4, Express, TypeScript strict, Zod, React Flow** e documentazione viva.
- **Stack Complesso Target (nuovo repository dedicato — es. `alai-arpas/alai-monorepo-app`)**: monorepo di produzione **Nx, Angular, Angular Material, NestJS, Zod, Supabase (PostgreSQL), RxJS & Signals, TypeScript, GitHub e Vercel**, basato su **DDD & Clean Architecture**.

> **Regola fondamentale (Due repository distinti)**: `alai-arpas/alai-ang-type-nest` resta sempre la palestra interattiva su Google AI Studio. **Non eseguire `nx init` dentro `alai-ang-type-nest`**: il vero monorepo Nx va creato in una cartella e in un repository GitHub separati (es. `alai-arpas/alai-monorepo-app`).

In questo repository trovi i file fondativi e la documentazione architetturale:
- [`PROMPT.md`](./PROMPT.md) — Il prompt architetturale master per Google AI Studio e Antigravity.
- [`README.md`](./README.md) — Fonti ufficiali separate per i due stack e comandi distinti per Palestra e Monorepo Target.
- [`docs/`](./docs/README.md) — Documentazione architetturale completa con **diagrammi C4 (Context, Container, Component)** e chiarimento sul rapporto tra **Google AI Studio**, **GitHub** e il **Monorepo Target Nx**:
  - [01. Relazione tra App AI Studio, GitHub e Monorepo Target](./docs/01-relazione-app-e-github.md)
  - [02. Architettura C4 — App Attuale (`ArchStack Studio`)](./docs/02-architettura-c4-attuale.md)
  - [03. Architettura C4 — Monorepo Target (Nx, Angular, NestJS, Zod, Supabase)](./docs/03-architettura-c4-target-monorepo.md)
  - [04. Scelte Tecnologiche della Palestra (`ArchStack Studio`)](./docs/04-scelte-tecnologiche-palestra.md)
  - [05. Guida & Fonti Ufficiali — Stack Leggero (React, Vite, Express, TypeScript)](./docs/05-guida-stack-leggero-react.md)

---

## Documentazione Ufficiale — Stack Complesso (Nx → Angular → NestJS → Supabase → Vercel)

Tutte le scelte tecniche del monorepo target fanno riferimento esclusivamente ai siti ufficiali:

| Tecnologia | Scopo nello Stack Complesso | Sito Ufficiale |
| :--- | :--- | :--- |
| **Angular** | Frontend modulare, CLI, Standalone, Signals, Zoneless | [https://angular.dev](https://angular.dev) |
| **Angular Material** | Libreria UI moderna e accessibile | [https://material.angular.dev](https://material.angular.dev) |
| **NestJS** | Backend TypeScript modulare e testabile | [https://docs.nestjs.com](https://docs.nestjs.com) |
| **Supabase** | Database relazionale PostgreSQL, Migrazioni e RLS | [https://supabase.com/docs](https://supabase.com/docs) |
| **Nx** | Monorepo, librerie condivise e Module Boundaries | [https://nx.dev/docs](https://nx.dev/docs) |
| **RxJS** | Gestione stream asincroni complessi e interop Signals | [https://rxjs.dev/guide/overview](https://rxjs.dev/guide/overview) |
| **TypeScript** | Linguaggio condiviso con strict type-checking | [https://www.typescriptlang.org/docs/](https://www.typescriptlang.org/docs/) |
| **Vercel** | Deployment continuo da monorepo GitHub | [https://vercel.com/docs](https://vercel.com/docs) |
| **GitHub** | Versionamento Git, Pull Request e CI/CD | [https://docs.github.com](https://docs.github.com) |
| **Zod** | Validazione schema runtime TypeScript-first e Mock Repository | [https://zod.dev](https://zod.dev) |
| **Google AI Studio / Gemini** | Prototipazione e strumenti AI integrati (`@google/genai`) | [https://ai.google.dev/gemini-api/docs](https://ai.google.dev/gemini-api/docs) |

---

## Documentazione Ufficiale — Stack Leggero (Palestra React → Vite → Express → Vercel)

Sezione separata e autonoma dedicata allo stack snello usato per costruire la palestra (guida completa in [`docs/05-guida-stack-leggero-react.md`](./docs/05-guida-stack-leggero-react.md)):

| Tecnologia | Scopo nello Stack Leggero | Sito Ufficiale |
| :--- | :--- | :--- |
| **React 19** | Interfaccia a componenti funzionali e Hook | [https://react.dev](https://react.dev) |
| **Vite 8** | Dev server, build frontend e import `?raw` di `docs/*.md` | [https://vite.dev/guide/](https://vite.dev/guide/) |
| **Tailwind CSS v4** | Stile utility-first via `@tailwindcss/vite` | [https://tailwindcss.com/docs](https://tailwindcss.com/docs) |
| **React Flow (`@xyflow/react`)** | Diagrammi C4 e di flusso interattivi nella sezione Docs & C4 | [https://reactflow.dev](https://reactflow.dev) |
| **Lucide Icons** | Icone SVG leggere per i controlli UI | [https://lucide.dev/guide/packages/lucide-react](https://lucide.dev/guide/packages/lucide-react) |
| **Express** | Micro-backend `server.ts` per SPA e proxy AI server-side | [https://expressjs.com](https://expressjs.com) |
| **Zod** | Validazione schemi runtime e contract test del dominio | [https://zod.dev](https://zod.dev) |
| **TypeScript** | Tipizzazione `strict` condivisa tra `src/` e `server.ts` | [https://www.typescriptlang.org/docs/](https://www.typescriptlang.org/docs/) |
| **Node.js `node:test`** | Unit test e contract test veloci via `npm test` | [https://nodejs.org/api/test.html](https://nodejs.org/api/test.html) |
| **GitHub** | Repository, sincronizzazione e CI | [https://docs.github.com](https://docs.github.com) |
| **Vercel** | Deploy continuo per app web React/Vite | [https://vercel.com/docs](https://vercel.com/docs) |
| **Google AI Studio / Gemini** | SDK `@google/genai` eseguito solo in `server.ts` | [https://ai.google.dev/gemini-api/docs](https://ai.google.dev/gemini-api/docs) |

---

## A. Avvio Locale della Palestra (`alai-arpas/alai-ang-type-nest`)

Il repository `alai-arpas/alai-ang-type-nest` contiene l'app reale **ArchStack Studio** collegata a Google AI Studio:

1. **Salva l'applet** in Google AI Studio e clicca **Push su GitHub** dal pannello *GitHub sync* (branch `main`).
2. Per studiare ed eseguire la palestra in locale:

```bash
git clone https://github.com/alai-arpas/alai-ang-type-nest.git
cd alai-ang-type-nest
npm install
npm test
npm run dev
```

---

## B. Creazione del Monorepo Target in un Repository Separato (`alai-arpas/alai-monorepo-app`)

Tutti i comandi dei **Passi 2–8** qui sotto vanno eseguiti in una **nuova cartella e in un nuovo repository GitHub dedicati** (es. `alai-arpas/alai-monorepo-app`), **fuori** dalla cartella della palestra `alai-ang-type-nest`.

### Passo 2: Nuovo Workspace Monorepo Nx & Confini DDD

```bash
# 1. Esegui nella tua cartella progetti (NON dentro alai-ang-type-nest)
npx create-nx-workspace@latest alai-monorepo-app --preset=apps --nxCloud=skip
cd alai-monorepo-app

# 2. Aggiungi @nx/js e genera le 4 librerie DDD condivise
npx nx add @nx/js
npx nx g @nx/js:lib libs/shared/domain --importPath=@alai/domain --tags=scope:shared,type:domain --unitTestRunner=vitest
npx nx g @nx/js:lib libs/learning/application --importPath=@alai/application --tags=scope:learning,type:application --unitTestRunner=vitest
npx nx g @nx/js:lib libs/learning/infrastructure --importPath=@alai/infrastructure --tags=scope:learning,type:infrastructure --unitTestRunner=vitest
npx nx g @nx/js:lib libs/ui/design-system --importPath=@alai/ui --tags=scope:ui,type:presentation --unitTestRunner=vitest
npx nx run-many -t lint test

# 3. Collega il nuovo repository GitHub vuoto creato per il monorepo target
git remote add origin https://github.com/alai-arpas/alai-monorepo-app.git
git push -u origin main
```

### Passo 3: Frontend Angular CLI, Angular Material M3 & Signals

```bash
cd alai-monorepo-app
npx nx add @nx/angular
npx nx g @nx/angular:application apps/web --routing --style=scss --ssr --tags=scope:web,type:app --unitTestRunner=vitest
npx ng add @angular/material --project=web --theme=custom --typography=true
npx nx g @nx/angular:component apps/web/src/app/presentation/learning/learning-catalog --changeDetection=OnPush
npx nx run-many -t lint test build
```

### Passo 4: Backend NestJS & Librerie Condivise DDD

```bash
cd alai-monorepo-app
npx nx add @nx/nest
npx nx g @nx/nest:application apps/api --frontendProject=web --tags=scope:api,type:app
npx nx g @nx/nest:module apps/api/src/app/learning/learning --flat
npx nx g @nx/nest:controller apps/api/src/app/learning/lesson --flat
npx nx run-many -t lint test build
```

### Passo 5: Database Relazionale Supabase (Piano Free, Migrazioni & RLS)

Le variabili di connessione sono predisposte come segnaposto in `.env.example` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_POOLER_URL`, `SUPABASE_DB_DIRECT_URL`). Quando creerai il progetto Supabase Free potrai compilare `.env` locale (ignorato da Git) o i Secrets di Vercel senza modificare il codice del dominio:

```bash
cd alai-monorepo-app
cp .env.example .env
npx supabase init
npx supabase migration new init_learning_schema
npx supabase migration new enable_rls_policies
# Quando il progetto Supabase Free sarà creato:
# npx supabase link --project-ref YOUR_PROJECT_REF && npx supabase db push
```

### Passo 6: Schema Zod, Mock Repository & Dependency Injection

Per rendere la base dati completamente sostituibile (sviluppo offline e test rapidi senza database esterno), il contratto dei dati è definito con **Zod** in `@alai/domain` e iniettato tramite **Dependency Injection** (`DB_DRIVER=mock|supabase`):

```bash
cd alai-monorepo-app
npm install zod
DB_DRIVER=mock npx nx run-many -t lint test build
# Quando il DB Supabase Free sarà attivo, basterà cambiare la variabile d'ambiente:
# DB_DRIVER=supabase npx nx serve api
```

### Passo 7: Stream Asincroni RxJS & Interop Angular Signals

Angular Signals resta il default per stato sincrono e derivazioni (`signal`, `computed`); **RxJS** interviene solo per coordinazione asincrona (`debounceTime`, `switchMap`, `exhaustMap`, `concatMap`) rientrando nei Signals con `toSignal()` e `rxResource()`:

```bash
cd alai-monorepo-app
npx nx g @nx/angular:service apps/web/src/app/presentation/catalog/catalog-search.store
npx nx test web --watch=false
npx nx run-many -t lint test build
```

### Passo 8: Deployment Continuo Vercel, CI GitHub Actions & Flusso AI

Ogni Pull Request sul repository del monorepo esegue la CI su GitHub Actions usando `DB_DRIVER=mock` (`ZodMockLessonRepository`) e genera una Preview su Vercel con `npx nx-ignore web`. Quando creerai il database **Supabase Free**, ti basterà configurare i Secrets su Vercel e impostare `DB_DRIVER=supabase` senza modificare il codice del dominio:

```bash
cd alai-monorepo-app
DB_DRIVER=mock npx nx affected -t lint test build --base=origin/main
npx vercel link
npx vercel --prod
```

---

## Roadmap Progressiva (Monorepo Target — Un Passo alla Volta)

1. **Passo 1 — Repository Dedicato (`alai-arpas/alai-monorepo-app`)**: preparazione di `PROMPT.md`, `README.md` e nuovo repository vuoto su GitHub (distinto dalla palestra `alai-arpas/alai-ang-type-nest`).
2. **Passo 2 — Monorepo Nx & TypeScript**: creazione con `create-nx-workspace`, `tsconfig.base.json` strict e `@nx/enforce-module-boundaries`.
3. **Passo 3 — Frontend Angular & Material**: app Angular standalone/Zoneless via CLI, Angular Material M3 e Angular Signals (RxJS solo per stream asincroni).
4. **Passo 4 — Backend NestJS**: creazione app API `apps/api` nel monorepo con porte condivise in `@alai/domain`, Custom Providers DI e unit test isolati.
5. **Passo 5 — Database Supabase (PostgreSQL Free)**: variabili di connessione predisposte in `.env.example`, migrazioni SQL normalizzate, Row Level Security e adapter Repository.
6. **Passo 6 — Schema Zod, Mock Repository & DI**: validazione runtime con Zod, `ZodMockLessonRepository` sostituibile a Supabase tramite `DB_DRIVER=mock|supabase` e contract test condivisi.
7. **Passo 7 — Signals vs RxJS & Interop**: `toObservable()`, `switchMap`/`exhaustMap`/`concatMap`, `toSignal()`, `rxResource()` e marble test con `TestScheduler`.
8. **Passo 8 — Deployment su Vercel, CI GitHub & AI Workflow**: `vercel.json`, `nx-ignore`, GitHub Actions CI con `DB_DRIVER=mock`, switch Supabase Free via Secrets e flusso quotidiano Google AI Studio / Antigravity.
