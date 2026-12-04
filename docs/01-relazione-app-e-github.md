# 01. Relazione tra Google AI Studio, Repository GitHub e Monorepo Target

Questo documento risponde a una domanda fondamentale: **l'app su cui lavoriamo in Google AI Studio e il repository GitHub `alai-arpas/alai-ang-type-nest` sono la stessa cosa?**

La risposta breve è **sì sui file sincronizzati**, ma con **due distinzioni importanti** da tenere sempre presenti.

---

## 1. Sincronizzazione: stessa base di codice, ma solo dopo il tuo Push

- **Ambiente di lavoro (Google AI Studio)**: quando apportiamo modifiche, i file vengono aggiornati nella tua istanza di lavoro dentro Google AI Studio.
- **Repository remoto (GitHub `alai-arpas/alai-ang-type-nest`, branch `main`)**: riceve le modifiche **solo quando salvi l'applet e clicchi Push nel pannello GitHub sync** di Google AI Studio. L'assistente non possiede credenziali Git per fare commit o push autonomi.
- **Copia locale sul tuo computer**: riceve le novità solo quando esegui `git pull origin main`.

```mermaid
flowchart LR
    A[Workspace Google AI Studio<br/>Palestra React + Docs] -->|1. Salva + Push manuale<br/>GitHub sync| B[(Repo 1: Palestra<br/>alai-arpas/alai-ang-type-nest)]
    B -->|2. git clone / npm run dev| C[PC Locale<br/>Studio Codice & npm test]
    D[PC Locale<br/>create-nx-workspace] -->|3. Nuovo repo pulito<br/>Passi 2-8| E[(Repo 2: Monorepo Target<br/>alai-arpas/alai-monorepo-app)]
    E -->|4. Trigger CI| F[GitHub Actions CI<br/>DB_DRIVER=mock]
    E -->|5. Deploy Nx| G[Vercel<br/>Preview PR & Production]
```

---

## 2. Cosa contiene il repository della palestra oggi vs. il Monorepo Target

Per evitare confusione tra l'**app reale della palestra** che vedi in anteprima e il **secondo repository** dello stack obiettivo che stai imparando:

| Aspetto | Repo 1 — Palestra (`alai-arpas/alai-ang-type-nest`) | Repo 2 — Monorepo Target (`alai-arpas/alai-monorepo-app`) |
| :--- | :--- | :--- |
| **Ruolo** | App reale eseguibile di apprendimento, simulazione, diagrammi C4 e generazione file per i Passi 1–8. | Applicazione full-stack di produzione strutturata come monorepo Nx separato. |
| **Stack eseguibile** | TypeScript + React 19 + Vite 8 + Tailwind v4 + Express (`server.ts`) + Zod + React Flow + `@google/genai`. | Nx Monorepo + Angular (Standalone/Zoneless/Material M3/Signals/RxJS) + NestJS + Zod + Supabase PostgreSQL. |
| **Architettura** | Organizzata in layer Clean Architecture (`src/domain/`, `src/infrastructure/`, `src/presentation/`) con suite di unit/contract test (`npm test`). | Separata in `apps/web`, `apps/api` e 4 librerie Nx (`@alai/domain`, `@alai/application`, `@alai/infrastructure`, `@alai/ui`). |
| **Database** | Stato UI salvato in `localStorage` + simulatore live `ZodMockLessonRepository` in memoria. | Intercambiabile via DI (`DB_DRIVER=mock` con Zod in CI/Preview, `DB_DRIVER=supabase` su PostgreSQL Piano Free in Produzione). |
| **Come si avvia / costruisce** | Già attiva in anteprima su Google AI Studio; in locale si avvia con `npm install && npm run dev`. **Non eseguire mai `nx init` qui.** | Si crea da zero in una cartella separata con `npx create-nx-workspace@latest alai-monorepo-app --preset=apps --nxCloud=skip` seguendo i Passi 2–8. |

---

## 3. Perché teniamo due repository distinti (Opzione A)

Poiché la palestra `alai-arpas/alai-ang-type-nest` è un'**applicazione reale eseguibile** con il proprio `package.json`, `vite.config.ts`, `server.ts` e `src/`, inizializzare Nx al suo interno (`cd alai-ang-type-nest && npx nx init`) mescolerebbe due stack incompatibili e comprometterebbe l'anteprima su Google AI Studio.

| Strategia | Come funziona | Pro | Contro |
| :--- | :--- | :--- | :--- |
| **Opzione A (Scelta adottata): Due repository separati** | Tieni `alai-arpas/alai-ang-type-nest` come **palestra interattiva sempre attiva** (`ArchStack Studio`, `PROMPT.md`, `docs/`) e crei un secondo repository pulito (`alai-arpas/alai-monorepo-app`) con `create-nx-workspace` per il vero monorepo Nx (`apps/web`, `apps/api`, `libs/`). | Palestra e documentazione sempre consultabili in anteprima su Google AI Studio; progetto di produzione pulito, zero file mescolati, deploy Vercel e CI Nx immediati. | Gestisci due repository distinti su GitHub. |
| **Opzione B (Non adottata): Tutto nello stesso repository** | Aggiungi il monorepo Nx in una sottocartella dedicata (es. `workspace/`) dentro `alai-arpas/alai-ang-type-nest`, oppure sostituisci completamente la palestra con il monorepo. | Un unico repository da clonare e sincronizzare. | Con sottocartella devi configurare il Root Directory su Vercel; sostituendo la root perdi l'anteprima interattiva su Google AI Studio. |

---

## 4. Regola permanente della palestra (Fonte Unica di Verità)

1. **Anteprima interattiva sempre attiva**: `alai-arpas/alai-ang-type-nest` in Google AI Studio resta la tua palestra operativa e il punto di consultazione più rapido per documentazione, diagrammi C4 e simulatori.
2. **Aggiornamento sincronizzato (`docs/` ↔ Anteprima)**: la sezione **Docs & C4** legge direttamente i file reali di `docs/`, quindi ogni nuova guida o diagramma C4 aggiornato in `docs/` compare automaticamente sia nell'anteprima su Google AI Studio sia su GitHub appena premi **Push** dal pannello *GitHub sync*.
3. **Codice applicativo target sempre separato**: quando avvii il monorepo Nx reale (Angular + NestJS + Zod + Supabase Free), crea un workspace pulito fuori dalla palestra (`npx create-nx-workspace@latest alai-monorepo-app --preset=apps --nxCloud=skip`) e collegalo al secondo repository GitHub.
4. **Attivazione Supabase Free**: quando creerai il database Supabase Free, inserirai le 5 variabili di connessione nel `.env` locale del monorepo (ignorato da Git) e nei **Secrets di Vercel**, passando da `DB_DRIVER=mock` a `DB_DRIVER=supabase` senza toccare la logica di dominio.
