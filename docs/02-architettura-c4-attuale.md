# 02. Architettura C4 — Applicazione Attuale (`ArchStack Studio`)

Questi tre diagrammi descrivono **il codice realmente presente ed eseguito oggi** nel repository `alai-arpas/alai-ang-type-nest`, secondo il [modello C4](https://c4model.com).

---

## Livello 1 — System Context (Contesto di Sistema)

Mostra chi usa **ArchStack Studio** e con quali sistemi esterni interagisce.

```mermaid
C4Context
  title System Context — ArchStack Studio (App Attuale)

  Person(dev, "Sviluppatore", "Apprende lo stack passo dopo passo, testa i simulatori e scarica gli artefatti.")

  System(archstack, "ArchStack Studio", "Applicazione web didattica interattiva per i Passi 1-8 con generatori di codice, simulatori e assistente AI.")

  System_Ext(github, "GitHub", "Repository alai-arpas/alai-ang-type-nest sincronizzato manualmente da Google AI Studio.")
  System_Ext(gemini, "Google Gemini API", "Servizio AI interrogato server-side tramite SDK @google/genai con Google Search grounding.")
  System_Ext(docs, "11 Fonti Ufficiali", "angular.dev, material.angular.dev, docs.nestjs.com, supabase.com, zod.dev, nx.dev, rxjs.dev, typescriptlang.org, vercel.com, docs.github.com, ai.google.dev.")

  Rel(dev, archstack, "Usa laboratori, simulatori e checklist", "HTTPS / Browser")
  Rel(dev, github, "Salva e sincronizza il codice", "GitHub sync / Git")
  Rel(archstack, gemini, "Invia domande architetturali con contesto PROMPT.md", "HTTPS / @google/genai")
  Rel(dev, docs, "Consulta documentazione primaria verificata", "HTTPS")

  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

---

## Livello 2 — Container Diagram (Contenitori Eseguibili)

Mostra i processi e gli archivi dati che compongono l'applicazione attualmente in esecuzione.

```mermaid
C4Container
  title Container Diagram — ArchStack Studio (App Attuale)

  Person(dev, "Sviluppatore", "Interagisce con l'interfaccia web su desktop e mobile.")

  System_Boundary(app, "ArchStack Studio Runtime") {
    Container(spa, "Web SPA", "React 19, TypeScript, Vite, Tailwind v4", "Interfaccia per i Passi 1-8, generatori di file, simulatori interattivi e directory fonti ufficiali.")
    Container(server, "Backend Express", "Node.js, Express, @google/genai", "Serve la SPA e gestisce l'endpoint POST /api/architect/refine proteggendo GEMINI_API_KEY lato server.")
    ContainerDb(storage, "Browser LocalStorage", "Web Storage API", "Salva configurazione repository, scope Nx, passo attivo e checklist completate (archstack_workspace_state_v9).")
    Container(tests, "Suite Test Dominio", "node:test, tsx, Zod", "38 unit test e contract test Clean Architecture eseguiti in locale e in verifica.")
  }

  System_Ext(gemini, "Google Gemini API", "Modello AI con grounding su documentazione ufficiale.")

  Rel(dev, spa, "Naviga i Passi 1-8 e scarica artefatti", "HTTPS")
  Rel(spa, storage, "Legge e salva lo stato del workspace", "JSON / LocalStorage")
  Rel(spa, server, "Invia richieste all'AI Senior Architect", "POST /api/architect/refine")
  Rel(server, gemini, "Chiama generateContent con GEMINI_API_KEY server-side", "HTTPS")
  Rel(tests, spa, "Valida la logica pura in src/domain/*.ts", "CLI npx tsx --test")

  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

---

## Livello 3 — Component Diagram (Layer Clean Architecture in `src/`)

Mostra come la SPA rispetta la separazione in layer **Presentation → Domain ← Infrastructure**.

```mermaid
C4Component
  title Component Diagram — Struttura Clean Architecture in src/

  Container_Boundary(presentation, "Presentation Layer (src/presentation/components/)") {
    Component(shell, "App, TopBar, HeroSection", "React TSX", "Navigazione 8 passi, KPI avanzamento e download rapidi.")
    Component(studios, "Studi Passi 1-8", "React TSX", "RepoFilesStudio, Passo2NxStudio, Passo3Angular, Passo4Nest, Passo5Supabase, Passo6ZodMock, Passo7Rxjs, Passo8VercelAi.")
    Component(sourcesAi, "OfficialSourcesDirectory & AiArchitectAssistant", "React TSX", "Directory 11 siti ufficiali, roadmap e form domande AI.")
  }

  Container_Boundary(domain, "Domain Layer (src/domain/) — Logica Pura") {
    Component(blueprint, "repoBlueprint & nxArchitecture", "TypeScript puro", "Generazione PROMPT.md, README.md, validazione URL ufficiali e confini DDD Nx.")
    Component(stackSim, "angularStudio, nestjsStudio, supabaseStudio", "TypeScript puro", "Generatori CLI/SQL/RLS e simulatori di pipeline NestJS e RLS PostgreSQL.")
    Component(zodRxVercel, "zodMockStudio, rxjsInteropStudio, vercelAiStudio", "TypeScript + Zod", "Schema Zod, ZodMockLessonRepository via DI, simulatore race condition RxJS e Pre-Deploy Gate Vercel.")
  }

  Container_Boundary(infra, "Infrastructure Layer (src/infrastructure/)") {
    Component(localStore, "LocalWorkspaceStorage", "TypeScript", "Implementazione WorkspaceStoragePort su localStorage.")
    Component(client, "architectClient", "TypeScript", "Chiamata HTTP a /api/architect/refine, clipboard e download file.")
  }

  Rel(shell, studios, "Mostra il passo attivo (1..8)")
  Rel(studios, blueprint, "Invoca funzioni pure di generazione e validazione")
  Rel(studios, stackSim, "Esegue simulazioni e genera artefatti")
  Rel(studios, zodRxVercel, "Esegue validazione Zod, simulatore RxJS e Pre-Deploy Gate")
  Rel(shell, localStore, "Persiste stato checklist e passo attivo")
  Rel(sourcesAi, client, "Inoltra domande al proxy Express")
  Rel(studios, client, "Scarica e copia file generati")

  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```
