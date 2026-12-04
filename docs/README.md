# Documentazione Architetturale (`docs/`) — ArchStack Studio

Questa cartella documenta in modo chiaro come funziona il repository [`alai-arpas/alai-ang-type-nest`](https://github.com/alai-arpas/alai-ang-type-nest), il rapporto tra **Google AI Studio** e **GitHub**, e l'architettura completa descritta con **diagrammi C4** (Context, Container, Component).

## Indice dei documenti

| Documento | Contenuto principale |
| :--- | :--- |
| [01. Relazione tra App AI Studio, GitHub e Monorepo Target](./01-relazione-app-e-github.md) | Chiarisce la sincronizzazione manuale con GitHub e la differenza tra l'app didattica eseguibile oggi nel repo e il monorepo target Angular + NestJS generato nei Passi 1–8. |
| [02. Architettura C4 — App Attuale (`ArchStack Studio`)](./02-architettura-c4-attuale.md) | Diagrammi **C4 (Livelli 1, 2 e 3)** del codice attualmente presente ed eseguito in questo repository (`src/domain`, `src/infrastructure`, `src/presentation`, `server.ts`). |
| [03. Architettura C4 — Monorepo Target (Nx, Angular, NestJS, Zod, Supabase)](./03-architettura-c4-target-monorepo.md) | Diagrammi **C4 (Livelli 1, 2 e 3)** dell'architettura full-stack obiettivo progettata nei Passi 1–8, incluso lo switch tramite Dependency Injection tra `DB_DRIVER=mock` e `DB_DRIVER=supabase`. |
| [04. Scelte Tecnologiche della Palestra (`ArchStack Studio`)](./04-scelte-tecnologiche-palestra.md) | Spiega perché la palestra usa uno stack snello (React 19, Vite, Express, TypeScript strict, Zod, Mermaid, `node:test`) e quali sovrastrutture abbiamo evitato di proposito. |

## Come leggere i diagrammi C4

I diagrammi seguono il [modello C4](https://c4model.com) e sono scritti in **Mermaid** (`C4Context`, `C4Container`, `C4Component`), quindi vengono renderizzati automaticamente da GitHub e dagli editor Markdown compatibili:

1. **Livello 1 — System Context**: visione d'insieme (persone, sistema principale e sistemi esterni).
2. **Livello 2 — Container**: applicazioni eseguibili, server, database e librerie principali.
3. **Livello 3 — Component**: moduli interni e flussi di dipendenza secondo **DDD & Clean Architecture**.
