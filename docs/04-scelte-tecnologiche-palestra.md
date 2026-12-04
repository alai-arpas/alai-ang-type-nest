# 04. Scelte Tecnologiche della Palestra (`ArchStack Studio`)

Questo documento registra le **decisioni architetturali (ADR)** dietro lo stack leggero usato per costruire la palestra interattiva **ArchStack Studio**, spiegando perché è stata mantenuta volutamente snella pur applicando **Clean Architecture**, **TypeScript strict** e **test automatizzati**.

---

## 1. Principio guida: massima snellezza, zero sovrastrutture

La palestra ha un obiettivo preciso: **caricarsi istantaneamente in Google AI Studio**, rendere chiara e navigabile la documentazione (inclusi i diagrammi C4) e offrire simulatori realistici senza richiedere container Docker, database remoti o toolchain pesanti per avviarsi.

Per questo abbiamo applicato tre regole di semplicità:
1. **Un solo linguaggio ovunque (`TypeScript strict`)**: frontend, dominio puro, test e micro-server condividono lo stesso ecosistema.
2. **Fonte unica di verità per la documentazione**: la sezione **Docs & C4** importa direttamente i file reali `docs/*.md` tramite Vite (`?raw`), quindi GitHub e anteprima mostrano sempre esattamente gli stessi contenuti.
3. **Logica pura separata dalla UI**: tutte le regole, i generatori di file e i simulatori vivono in `src/domain/` senza dipendere da React o Express, così restano leggibili e testabili in millisecondi.

```mermaid
flowchart LR
    DOCS[Cartella docs/*.md<br/>Fonte unica di verita] -->|Import ?raw Vite| UI[React 19 + Tailwind v4<br/>Anteprima Google AI Studio]
    DOCS -->|GitHub sync Push| GH[GitHub Rendering Nativo<br/>Markdown + Mermaid C4]
    DOMAIN[src/domain/*.ts<br/>Logica pura + Zod] --> UI
    DOMAIN -->|npx tsx --test| TESTS[node:test<br/>40+ unit e contract test]
    UI -->|POST /api/architect/refine| EXP[Express server.ts<br/>Proxy sicuro server-side]
    EXP -->|GEMINI_API_KEY| GEM[Google Gemini API<br/>@google/genai]
```

---

## 2. Stack tecnologico della palestra

| Tecnologia | Ruolo nella Palestra | Perché questa scelta | Riferimento Ufficiale |
| :--- | :--- | :--- | :--- |
| **TypeScript** | Tipizzazione strict su tutto il codice (`domain`, `infrastructure`, `presentation`, `server.ts`). | Riduce gli errori a runtime e mantiene la stessa disciplina strict del monorepo target. | [typescriptlang.org](https://www.typescriptlang.org/docs/) |
| **React 19 + Vite 8** | Interfaccia interattiva della palestra e build frontend. | Avvio e compilazione rapidissimi, import nativo `?raw` dei file `docs/*.md` e bundle minimale. | [react.dev](https://react.dev) · [vite.dev](https://vite.dev) |
| **Tailwind CSS v4** | Design system editoriale (`slate`, `white`, `blue-700`). | Layout responsive pulito senza fogli CSS frammentati né librerie di componenti sovradimensionate. | [tailwindcss.com](https://tailwindcss.com/docs) |
| **Express (`server.ts`)** | Micro-backend in un unico file TypeScript. | Serve la SPA e protegge `GEMINI_API_KEY` lato server dietro la rotta `/api/architect/refine`. | [expressjs.com](https://expressjs.com) |
| **Zod** | Validazione schemi runtime nel laboratorio Passo 6 e nei contract test. | Permette di testare dal vivo `ZodMockLessonRepository` con la stessa libreria del target NestJS/Domain. | [zod.dev](https://zod.dev) |
| **React Flow (`@xyflow/react`)** | Rendering interattivo (zoom, pan, fullscreen, click nodi) dei diagrammi C4 e di flusso nella sezione **Docs & C4**. | Risolve i limiti di leggibilità di Mermaid C4: legge direttamente i blocchi in `docs/*.md` tramite `src/domain/diagramGraph.ts`, mantenendo GitHub e anteprima sempre allineati da un'unica sorgente. | [reactflow.dev](https://reactflow.dev) |
| **Node `node:test` + `tsx`** | Esecuzione di unit test e contract test su `src/domain/*.test.ts`. | Zero configurazione extra: esegue l'intera suite in circa 1 secondo direttamente su TypeScript. | [nodejs.org](https://nodejs.org/api/test.html) |
| **Google GenAI SDK (`@google/genai`)** | Integrazione dell'AI Senior Architect ancorato a Google Search. | SDK ufficiale moderno eseguito solo lato server, senza mai esporre chiavi API al browser. | [ai.google.dev](https://ai.google.dev/gemini-api/docs) |

---

## 3. Cosa abbiamo scelto di NON inserire nella palestra

Mantenere snello un progetto significa soprattutto decidere cosa **evitare**:

- **Nessun database esterno obbligatorio nella palestra**: lo stato delle checklist usa `localStorage` e il simulatore dati usa `ZodMockLessonRepository` in memoria, così la palestra funziona subito anche prima di creare Supabase Free.
- **Nessuna libreria pesante di state management**: lo stato UI resta locale in React (`useState`, `useMemo`) mentre tutta la complessità è isolata in funzioni pure dentro `src/domain/`.
- **Nessun CMS o build parallela per la documentazione**: i file Markdown in `docs/` sono letti direttamente dall'app con un parser puro e testato (`src/domain/docsCatalog.ts`), evitando doppie manutenzioni.

---

## 4. Mappa del codice per lo studio (`src/` e `server.ts`)

Per studiare rapidamente come è costruita la palestra, parti da questi quattro punti in ordine:

```text
├── server.ts                       # Micro-backend Express (SPA + proxy sicuro /api/architect/refine)
├── docs/                           # Documentazione sorgente unica (letta live via Vite ?raw)
└── src/
    ├── main.tsx                    # Bootstrap React 19
    ├── App.tsx                     # Root Shell: coordina lo stato dei Passi 1-8 e monta le sezioni
    ├── domain/                     # CUORE PURO (zero import React/Express) + test *.test.ts
    │   ├── repoBlueprint.ts        # Passo 1: fonti ufficiali, PROMPT.md, README.md, checklist Git
    │   ├── nxArchitecture.ts       # Passo 2: Nx monorepo, boundary Clean Architecture
    │   ├── angularStudio.ts        # Passo 3: Angular CLI, Zoneless, Signals, Material M3
    │   ├── nestjsStudio.ts         # Passo 4: NestJS, ValidationPipe, Domain Port
    │   ├── supabaseStudio.ts       # Passo 5: Supabase Free, SQL, RLS, env sicure
    │   ├── zodMockStudio.ts        # Passo 6: Zod schema, DI driver mock|supabase, contract test
    │   ├── rxjsInteropStudio.ts    # Passo 7: RxJS + Signals interop, simulatore Race Condition
    │   ├── vercelAiStudio.ts       # Passo 8: Vercel monorepo, GitHub Actions CI, Gate Pre-Deploy
    │   ├── docsCatalog.ts          # Parser Markdown per la sezione Docs & C4
    │   └── diagramGraph.ts         # Parser C4/Flowchart -> grafo React Flow senza sovrapposizioni
    ├── infrastructure/             # Adapter browser (localStorage, fetch Express, download/clipboard)
    │   ├── storage.ts
    │   └── architectClient.ts
    └── presentation/components/    # Componenti React modulari (1 componente per Passo + Docs & C4)
```

### Comandi essenziali in locale

- `npm run dev` — avvia Express + Vite sulla porta `3000`.
- `npm test` — esegue tutta la suite di unit e contract test in `src/domain/*.test.ts`.
- `npm run lint` — verifica i tipi in modalità TypeScript strict (`tsc --noEmit` con controllo variabili inutilizzate).
- `npm run build` — genera il bundle di produzione in `dist/`.

