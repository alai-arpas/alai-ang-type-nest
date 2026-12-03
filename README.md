# ArchStack Studio — Repository Base (`alai-arpas/alai-ang-type-nest`)

Repository base su GitHub ([`alai-arpas/alai-ang-type-nest`](https://github.com/alai-arpas/alai-ang-type-nest), branch `main`) per costruire passo dopo passo una piattaforma di apprendimento su **Angular**, **Angular Material**, **NestJS**, **Supabase (PostgreSQL)**, **Nx Monorepo**, **RxJS & Signals**, **TypeScript**, **GitHub** e **Vercel**, basata su **DDD & Clean Architecture**.

In questa **Fase 1** i file fondativi del repository sono:
- [`PROMPT.md`](./PROMPT.md) — Il prompt architetturale master per Google AI Studio e Antigravity.
- [`README.md`](./README.md) — Questo documento con i collegamenti verificati alla documentazione ufficiale e la roadmap incrementale.

---

## Documentazione Ufficiale (Fonti Primarie)

Tutte le scelte tecniche e i tutorial del progetto fanno riferimento esclusivamente ai siti ufficiali:

| Tecnologia | Scopo nel Progetto | Sito Ufficiale |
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
| **Google AI Studio / Gemini** | Prototipazione e strumenti AI integrati (`@google/genai`) | [https://ai.google.dev/gemini-api/docs](https://ai.google.dev/gemini-api/docs) |

---

## Sincronizzazione & Clone Locale (Repository Già Creato)

Il repository `alai-arpas/alai-ang-type-nest` è già collegato a Google AI Studio:

1. **Salva l'applet** in Google AI Studio e clicca **Push su GitHub** dal pannello *GitHub sync* (branch `main`).
2. **Clona il repository in locale** per prepararti al Passo 2 (Monorepo Nx):

```bash
git clone https://github.com/alai-arpas/alai-ang-type-nest.git
cd alai-ang-type-nest
git status
ls -la PROMPT.md README.md
```

---

## Passo 2 (Completato): Monorepo Nx & Confini DDD

```bash
cd alai-ang-type-nest
npx nx@latest init --integrated
npx nx add @nx/js
npx nx g @nx/js:lib libs/shared/domain --importPath=@alai/domain --tags=scope:shared,type:domain --unitTestRunner=vitest
npx nx g @nx/js:lib libs/learning/application --importPath=@alai/application --tags=scope:learning,type:application --unitTestRunner=vitest
npx nx g @nx/js:lib libs/learning/infrastructure --importPath=@alai/infrastructure --tags=scope:learning,type:infrastructure --unitTestRunner=vitest
npx nx g @nx/js:lib libs/ui/design-system --importPath=@alai/ui --tags=scope:ui,type:presentation --unitTestRunner=vitest
npx nx run-many -t lint test
```

---

## Passo 3 (Completato): Frontend Angular CLI, Angular Material M3 & Signals

```bash
cd alai-ang-type-nest
npx nx add @nx/angular
npx nx g @nx/angular:application apps/web --routing --style=scss --ssr --tags=scope:web,type:app --unitTestRunner=vitest
npx ng add @angular/material --project=web --theme=custom --typography=true
npx nx g @nx/angular:component apps/web/src/app/presentation/learning/learning-catalog --changeDetection=OnPush
npx nx run-many -t lint test build
```

---

## Passo 4 (Attuale): Backend NestJS & Librerie Condivise DDD

```bash
cd alai-ang-type-nest
npx nx add @nx/nest
npx nx g @nx/nest:application apps/api --frontendProject=web --tags=scope:api,type:app
npx nx g @nx/nest:module apps/api/src/app/learning/learning --flat
npx nx g @nx/nest:controller apps/api/src/app/learning/lesson --flat
npx nx run-many -t lint test build
```

---

## Roadmap Progressiva (Un Passo alla Volta)

1. **Passo 1 — Repository Base (`alai-arpas/alai-ang-type-nest`) [Completato]**: `PROMPT.md`, `README.md` e fonti ufficiali.
2. **Passo 2 — Monorepo Nx & TypeScript [Completato]**: workspace Nx, `tsconfig.base.json` strict e `@nx/enforce-module-boundaries`.
3. **Passo 3 — Frontend Angular & Material [Completato]**: app Angular standalone/Zoneless via CLI, Angular Material M3 e Angular Signals (RxJS solo per stream asincroni).
4. **Passo 4 — Backend NestJS [Attuale]**: creazione app API `apps/api` nel monorepo con porte condivise in `@alai/domain`, Custom Providers DI e unit test isolati.
5. **Passo 5 — Database Supabase (PostgreSQL)**: migrazioni SQL, relazioni normalizzate e Row Level Security.
6. **Passo 6 — Signals vs RxJS & Tutorial**: integrazione reattiva guidata con Signals di default e RxJS solo per stream asincroni.
7. **Passo 7 — Deployment su Vercel & AI Workflow**: deploy continuo da GitHub e flussi assistiti con Google AI Studio e Antigravity.
