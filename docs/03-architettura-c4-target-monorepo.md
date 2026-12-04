# 03. Architettura C4 — Monorepo Target (Nx, Angular, NestJS, Zod, Supabase)

Questi diagrammi descrivono l'**architettura target di produzione** progettata e generata nei Passi 1–8 di **ArchStack Studio**, applicando **DDD**, **Clean Architecture** e **Dependency Injection** per rendere la base dati completamente sostituibile tra **Mock Zod** e **Supabase PostgreSQL (Piano Free)**.

---

## Livello 1 — System Context (Contesto di Sistema Target)

```mermaid
C4Context
  title System Context — Piattaforma Monorepo Target

  Person(learner, "Utente / Sviluppatore", "Usa l'applicazione web Angular Material per seguire i percorsi e consultare le lezioni.")

  System(monorepo, "Piattaforma Monorepo Nx", "Frontend Angular Standalone/Zoneless + Backend NestJS modulare con dominio condiviso Zod.")

  System_Ext(supabase, "Supabase PostgreSQL (Piano Free)", "Database relazionale gestito con migrazioni SQL, Transaction Pooler 6543 e Row Level Security.")
  System_Ext(vercel, "Vercel", "Hosting e deployment continuo da GitHub con Preview Environments per ogni PR.")
  System_Ext(ghActions, "GitHub Actions CI", "Pipeline automatica che esegue nx affected -t lint test build con DB_DRIVER=mock.")
  System_Ext(gemini, "Google Gemini API", "Integrazione AI server-side tramite @google/genai.")

  Rel(learner, monorepo, "Naviga UI Angular Material M3", "HTTPS")
  Rel(monorepo, supabase, "Legge e scrive dati in Produzione (DB_DRIVER=supabase)", "PostgreSQL / TLS 6543")
  Rel(monorepo, gemini, "Chiama modelli AI dal backend NestJS", "HTTPS")
  Rel(ghActions, monorepo, "Verifica confini DDD, unit test, marble test e contract test", "CI Runner")
  Rel(vercel, monorepo, "Compila e pubblica con vercel.json e npx nx-ignore", "CD Pipeline")

  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

---

## Livello 2 — Container Diagram (Monorepo Nx & Database Intercambiabile)

Mostra le due applicazioni indipendenti (`apps/web`, `apps/api`), le 4 librerie Nx condivise protette da `@nx/enforce-module-boundaries` e il doppio driver database.

```mermaid
C4Container
  title Container Diagram — Monorepo Nx (Angular + NestJS + Librerie DDD)

  Person(learner, "Utente", "Usa il browser su desktop o mobile.")

  System_Boundary(nx, "Monorepo Nx (@alai/*)") {
    Container(web, "apps/web (Angular)", "Angular Standalone, Zoneless, Material M3, Signals, RxJS", "UI accessibile. Signals per stato sincrono; RxJS solo per debounce/switchMap con toSignal e rxResource.")
    Container(api, "apps/api (NestJS)", "NestJS, TypeScript Strict, DI", "Espone API REST validate, orchestra i casi d'uso e sceglie il repository tramite DB_DRIVER.")
    Container(libDomain, "libs/shared/domain (@alai/domain)", "TypeScript puro + Zod", "Entita, schemi Zod (fonte di verita) e interfacce Port. Zero import di Angular o NestJS.")
    Container(libApp, "libs/learning/application (@alai/application)", "TypeScript puro", "Use Case applicativi dipendenti solo dalle interfacce Port di @alai/domain.")
    Container(libInfra, "libs/learning/infrastructure (@alai/infrastructure)", "TypeScript + Supabase SDK", "Adapter concreti: ZodMockLessonRepository e SupabaseLessonRepository.")
    Container(libUi, "libs/ui/design-system (@alai/ui)", "Angular Material M3", "Componenti UI riutilizzabili OnPush.")
  }

  ContainerDb(mockDb, "Mock In-Memory (Zod)", "DB_DRIVER=mock", "Usato in locale, in CI GitHub Actions e nelle Vercel Preview senza consumare quota Supabase.")
  ContainerDb(pgDb, "Supabase PostgreSQL (Free)", "DB_DRIVER=supabase", "Database relazionale in Produzione con migrazioni SQL, Transaction Pooler 6543 e policy RLS.")

  Rel(learner, web, "Interagisce con la SPA Angular", "HTTPS")
  Rel(web, api, "Invia richieste HTTP tipizzate", "JSON / REST")
  Rel(web, libUi, "Importa componenti Material M3")
  Rel(web, libDomain, "Importa tipi derivati da Zod (z.infer)")
  Rel(api, libApp, "Esegue i casi d'uso")
  Rel(api, libInfra, "Inietta il repository via DI Token")
  Rel(libApp, libDomain, "Dipende solo da entita e Port")
  Rel(libInfra, libDomain, "Implementa LessonRepositoryPort e valida con Zod")
  Rel(libInfra, mockDb, "Usa in locale / CI / Preview", "In-Memory")
  Rel(libInfra, pgDb, "Usa in Produzione", "PostgreSQL Pooler 6543")

  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

---

## Livello 3 — Component Diagram (Dependency Injection & Sostituibilità DB)

Dettaglia il cuore della **Clean Architecture** nel backend NestJS: la logica applicativa non conosce mai Supabase né il Mock, ma parla solo con il **Port** definito con **Zod**.

```mermaid
C4Component
  title Component Diagram — Dependency Injection & Switch Mock / Supabase Free

  Container_Boundary(apiBoundary, "apps/api + Librerie DDD Condivise") {
    Component(controller, "LessonController", "NestJS Controller", "Espone endpoint REST e applica ValidationPipe / validazione payload.")
    Component(useCase, "LessonCatalogUseCase", "@alai/application", "Orchestrazione business: lista, ricerca, creazione e controllo duplicati.")
    Component(schema, "LessonSchema (Zod)", "@alai/domain", "Valida input e output a runtime; genera i tipi TypeScript via z.infer.")
    Component(port, "LESSON_REPOSITORY_PORT", "@alai/domain Interface + DI Token", "Contratto astratto condiviso (findAll, findById, create, remove).")
    Component(diFactory, "DatabaseProvider Factory", "NestJS Custom Provider", "Legge process.env.DB_DRIVER (mock | supabase) e istanzia l'adapter corretto.")
    Component(mockAdapter, "ZodMockLessonRepository", "@alai/infrastructure", "Implementazione in memoria validata da Zod per sviluppo offline, test rapidi e Preview.")
    Component(supaAdapter, "SupabaseLessonRepository", "@alai/infrastructure", "Implementazione PostgreSQL con Supabase Client, Transaction Pooler 6543 e RLS.")
  }

  ContainerDb(supabaseDb, "Supabase PostgreSQL", "Piano Free + RLS", "Tabelle relazionali create via migrazioni SQL versionate.")

  Rel(controller, useCase, "Delega le operazioni")
  Rel(useCase, port, "Chiama solo metodi astratti del Port")
  Rel(useCase, schema, "Valida dati in ingresso con Zod")
  Rel(diFactory, port, "Fornisce implementazione per il DI Token")
  Rel(diFactory, mockAdapter, "Seleziona quando DB_DRIVER=mock")
  Rel(diFactory, supaAdapter, "Seleziona quando DB_DRIVER=supabase")
  Rel(mockAdapter, schema, "Valida i record mock con lo stesso schema Zod")
  Rel(supaAdapter, schema, "Valida i record restituiti dal DB con Zod")
  Rel(supaAdapter, supabaseDb, "Esegue query SQL tramite Pooler 6543", "HTTPS / TLS")

  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

---

## Riferimenti Ufficiali

- Modello C4: [https://c4model.com](https://c4model.com)
- Nx Module Boundaries: [https://nx.dev/docs](https://nx.dev/docs)
- Angular Signals & RxJS Interop: [https://angular.dev](https://angular.dev) · [https://rxjs.dev/guide/overview](https://rxjs.dev/guide/overview)
- NestJS Custom Providers (DI): [https://docs.nestjs.com](https://docs.nestjs.com)
- Zod Schema Validation: [https://zod.dev](https://zod.dev)
- Supabase PostgreSQL & RLS: [https://supabase.com/docs](https://supabase.com/docs)
- Vercel Monorepo Nx & Secrets: [https://vercel.com/docs](https://vercel.com/docs)
