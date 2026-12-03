# ArchStack Studio — Repository Base (Passo 1)

Repository iniziale della piattaforma dedicata all'apprendimento progressivo di **Angular**, **NestJS**, **Supabase (PostgreSQL)**, **Nx Monorepo**, **RxJS & Signals**, **TypeScript**, **Angular Material**, **GitHub** e **Vercel**, progettata con **DDD & Clean Architecture**.

In questa **Fase 1** il repository contiene intenzionalmente solo i due file fondativi:
- [`PROMPT.md`](./PROMPT.md) — Il prompt architetturale master per Google AI Studio e Antigravity.
- [`README.md`](./README.md) — Questo documento con i collegamenti verificati alla documentazione ufficiale e la roadmap a passi.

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

## Comandi per Creare Questo Repository Base (Passo 1)

```bash
mkdir archstack-studio && cd archstack-studio
git init -b main
# Copia qui PROMPT.md e README.md
git add PROMPT.md README.md
git commit -m "docs: initial base repository with PROMPT.md and README.md"
git remote add origin https://github.com/<tuo-utente>/archstack-studio.git
git push -u origin main
```

---

## Roadmap Progressiva (Un Passo alla Volta)

1. **Passo 1 — Repository Base (Attuale)**: creazione repo GitHub con soli `PROMPT.md` e `README.md` + fonti ufficiali.
2. **Passo 2 — Monorepo Nx & TypeScript**: inizializzazione workspace Nx e regole `@nx/enforce-module-boundaries` per DDD.
3. **Passo 3 — Frontend Angular & Material**: setup app Angular via CLI, Angular Material e struttura `domain / application / infrastructure / presentation`.
4. **Passo 4 — Backend NestJS**: creazione app API nel monorepo con casi d'uso Clean Architecture e test unitari.
5. **Passo 5 — Database Supabase (PostgreSQL)**: migrazioni SQL, relazioni normalizzate e Row Level Security.
6. **Passo 6 — Signals vs RxJS & Tutorial**: integrazione reattiva guidata con Signals di default e RxJS solo per stream asincroni.
7. **Passo 7 — Deployment su Vercel & AI Workflow**: deploy continuo da GitHub e flussi assistiti con Google AI Studio e Antigravity.
