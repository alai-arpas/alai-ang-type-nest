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
    A[Workspace Google AI Studio<br/>File modificati in sessione] -->|1. Salva applet + Push manuale<br/>pannello GitHub sync| B[(GitHub<br/>alai-arpas/alai-ang-type-nest<br/>branch main)]
    B -->|2. git clone / git pull| C[PC Locale Sviluppatore<br/>Terminale Nx / Angular / NestJS]
    B -->|3. Deploy automatico| D[Vercel<br/>Preview PR & Production]
    B -->|4. Trigger automatico| E[GitHub Actions CI<br/>DB_DRIVER=mock]
```

---

## 2. Cosa contiene il repository oggi vs. il Monorepo Target

Per evitare confusione tra l'**applicazione didattica** che vedi in anteprima e lo **stack obiettivo** che stai imparando:

| Aspetto | App Attuale nel Repository (`ArchStack Studio`) | Monorepo Target dei Passi 1–8 |
| :--- | :--- | :--- |
| **Ruolo** | Piattaforma interattiva di apprendimento, simulazione e generazione codice per i Passi 1–8. | Applicazione full-stack di produzione strutturata come monorepo Nx. |
| **Stack eseguibile** | TypeScript + React 19 + Vite + Tailwind v4 + Express (`server.ts`) + Zod + `@google/genai`. | Nx Monorepo + Angular (Standalone/Zoneless/Material M3/Signals/RxJS) + NestJS + Zod + Supabase PostgreSQL. |
| **Architettura** | Già organizzata in layer Clean Architecture (`src/domain/`, `src/infrastructure/`, `src/presentation/`) con 41 unit/contract test. | Separata in `apps/web`, `apps/api` e 4 librerie Nx (`@alai/domain`, `@alai/application`, `@alai/infrastructure`, `@alai/ui`). |
| **Database** | Stato UI salvato in `localStorage` + simulatore live `ZodMockLessonRepository` in memoria. | Intercambiabile via DI (`DB_DRIVER=mock` con Zod in CI/Preview, `DB_DRIVER=supabase` su PostgreSQL Piano Free in Produzione). |
| **Come si ottiene il codice target** | L'app ti fa configurare, testare nei simulatori e scaricare/copiare ogni file (`nx.json`, `tsconfig.base.json`, `app.config.ts`, `lesson.port.ts`, `.env.example`, migrazioni SQL, `lesson.schema.ts`, `vercel.json`, `ci.yml`). | Eseguendo in locale i comandi CLI ufficiali guidati dai Passi 2–8 oppure convertendo/affiancando il workspace target sul tuo PC. |

---

## 3. Serve un secondo repository per il codice reale?

**No, non è obbligatorio**, ma esistono due strategie possibili a seconda di come preferisci organizzare il lavoro:

| Strategia | Come funziona | Pro | Contro |
| :--- | :--- | :--- | :--- |
| **Opzione A (Scelta adottata): Due repository separati** | Tieni `alai-arpas/alai-ang-type-nest` come **palestra interattiva sempre attiva** (`ArchStack Studio`, `PROMPT.md`, `docs/`) e crei un secondo repository pulito (es. `alai-monorepo-app`) per il vero monorepo Nx (`apps/web`, `apps/api`, `libs/`). | Palestra e documentazione sempre consultabili in anteprima su Google AI Studio; progetto di produzione pulito, zero file mescolati, deploy Vercel e CI Nx immediati. | Gestisci due repository distinti su GitHub. |
| **Opzione B (Non adottata): Tutto nello stesso repository** | Aggiungi il monorepo Nx in una sottocartella dedicata (es. `workspace/`) dentro `alai-arpas/alai-ang-type-nest`, oppure sostituisci completamente la palestra con il monorepo. | Un unico repository da clonare e sincronizzare. | Con sottocartella devi configurare il Root Directory su Vercel; sostituendo la root perdi l'anteprima interattiva su Google AI Studio. |

---

## 4. Regola permanente della palestra (Fonte Unica di Verità)

1. **Anteprima interattiva sempre attiva**: questa app in Google AI Studio resta la tua palestra operativa e il punto di consultazione più rapido per documentazione, diagrammi C4 e simulatori.
2. **Aggiornamento sincronizzato (`docs/` ↔ Anteprima)**: la sezione **Docs & C4** legge direttamente i file reali di `docs/`, quindi ogni nuova guida o diagramma C4 aggiornato in `docs/` compare automaticamente sia nell'anteprima su Google AI Studio sia su GitHub appena premi **Push** dal pannello *GitHub sync*.
3. **Codice applicativo reale separato**: quando avvii il monorepo Nx reale (Angular + NestJS + Zod + Supabase Free), lavorerai in un repository dedicato seguendo i Passi 2–8 della palestra.
4. **Attivazione Supabase Free**: quando creerai il database Supabase Free, inserirai le 5 variabili di connessione nel `.env` locale (ignorato da Git) e nei **Secrets di Vercel**, passando da `DB_DRIVER=mock` a `DB_DRIVER=supabase` senza toccare la logica di dominio.
