import {sanitizeNxScope} from './nxArchitecture';

export type RxjsArtifactKind =
  | 'to-observable-search'
  | 'rx-resource-interop'
  | 'signal-vs-rxjs-guard'
  | 'marble-unit-test';

export type FlatteningOperator = 'switchMap' | 'exhaustMap' | 'concatMap';

export type ReactiveStrategyId = 'switchMap' | 'exhaustMap' | 'concatMap' | 'signal-naive';

export interface RxjsStudioSpec {
  artifactKind: RxjsArtifactKind;
  debounceMs: 150 | 300 | 500;
  operator: FlatteningOperator;
  includeRetryAndCatch: boolean;
}

export const DEFAULT_RXJS_SPEC: RxjsStudioSpec = {
  artifactKind: 'to-observable-search',
  debounceMs: 300,
  operator: 'switchMap',
  includeRetryAndCatch: true,
};

export interface SimulatedKeystroke {
  query: string;
  emittedAtMs: number;
  serverLatencyMs: number;
}

export type SimulationScenarioId = 'rapid-search' | 'double-submit' | 'flaky-network';

export interface SimulationScenario {
  id: SimulationScenarioId;
  label: string;
  summary: string;
  recommendedStrategy: ReactiveStrategyId;
  events: SimulatedKeystroke[];
}

export const SIMULATION_SCENARIOS: SimulationScenario[] = [
  {
    id: 'rapid-search',
    label: 'Ricerca live ("ang" → "angular")',
    summary:
      'L’utente digita velocemente: la prima risposta del server è più lenta (480ms) rispetto all’ultima (140ms).',
    recommendedStrategy: 'switchMap',
    events: [
      {query: 'ang', emittedAtMs: 0, serverLatencyMs: 480},
      {query: 'angu', emittedAtMs: 110, serverLatencyMs: 320},
      {query: 'angular', emittedAtMs: 220, serverLatencyMs: 140},
    ],
  },
  {
    id: 'double-submit',
    label: 'Doppio click su salvataggio',
    summary:
      'L’utente clicca due volte rapidamente sul pulsante Salva mentre la prima richiesta POST è ancora in corso.',
    recommendedStrategy: 'exhaustMap',
    events: [
      {query: 'POST /lessons #1', emittedAtMs: 0, serverLatencyMs: 360},
      {query: 'POST /lessons #2 (duplicato)', emittedAtMs: 90, serverLatencyMs: 220},
    ],
  },
  {
    id: 'flaky-network',
    label: 'Coda ordinata di salvataggi',
    summary:
      'Tre modifiche sequenziali su step completati che devono arrivare al database nello stesso ordine di esecuzione.',
    recommendedStrategy: 'concatMap',
    events: [
      {query: 'step-01: done', emittedAtMs: 0, serverLatencyMs: 260},
      {query: 'step-02: done', emittedAtMs: 100, serverLatencyMs: 120},
      {query: 'step-03: done', emittedAtMs: 210, serverLatencyMs: 110},
    ],
  },
];

export type TimelineEventStatus =
  | 'debounced'
  | 'cancelled'
  | 'ignored'
  | 'completed'
  | 'stale-overwrite';

export interface TimelineEvent {
  query: string;
  emittedAtMs: number;
  resolvedAtMs: number | null;
  status: TimelineEventStatus;
  note: string;
}

export interface ReactiveSimulationResult {
  strategy: ReactiveStrategyId;
  severity: 'safe' | 'warning' | 'danger';
  verdictLabel: string;
  explanation: string;
  httpCallsSent: number;
  cancelledCount: number;
  finalDisplayedQuery: string;
  expectedLatestQuery: string;
  hasRaceCondition: boolean;
  timeline: TimelineEvent[];
  officialUrl: string;
  officialLabel: string;
}

export function simulateReactivePipeline(
  strategy: ReactiveStrategyId,
  debounceMs: number,
  events: SimulatedKeystroke[] = SIMULATION_SCENARIOS[0].events,
): ReactiveSimulationResult {
  const safeDebounce = Math.max(0, Math.min(1000, Math.round(debounceMs)));
  const ordered = [...events].sort((a, b) => a.emittedAtMs - b.emittedAtMs);
  const expectedLatestQuery = ordered[ordered.length - 1]?.query ?? '';

  if (strategy === 'signal-naive') {
    const completions = ordered.map((ev) => ({
      ...ev,
      resolvedAtMs: ev.emittedAtMs + ev.serverLatencyMs,
    }));
    const sortedByArrival = [...completions].sort((a, b) => a.resolvedAtMs - b.resolvedAtMs);
    const lastArrived = sortedByArrival[sortedByArrival.length - 1];
    const hasRaceCondition = Boolean(lastArrived && lastArrived.query !== expectedLatestQuery);

    const timeline: TimelineEvent[] = completions.map((item) => {
      const isStaleOverwrite =
        hasRaceCondition && item.query === lastArrived.query && item.query !== expectedLatestQuery;
      return {
        query: item.query,
        emittedAtMs: item.emittedAtMs,
        resolvedAtMs: item.resolvedAtMs,
        status: isStaleOverwrite ? 'stale-overwrite' : 'completed',
        note: isStaleOverwrite
          ? `Arriva per ultima a t=${item.resolvedAtMs}ms e sovrascrive "${expectedLatestQuery}" con dati vecchi!`
          : `Risposta ricevuta a t=${item.resolvedAtMs}ms (nessuna cancellazione HTTP).`,
      };
    });

    return {
      strategy,
      severity: hasRaceCondition ? 'danger' : 'warning',
      verdictLabel: hasRaceCondition
        ? 'RACE CONDITION: risposta lenta sovrascrive la UI'
        : 'NESSUNA CANCELLAZIONE: spreco di chiamate HTTP',
      explanation: hasRaceCondition
        ? `Senza RxJS switchMap, la richiesta più vecchia ("${lastArrived.query}") risponde dopo "${expectedLatestQuery}" e corrompe lo stato mostrato all'utente.`
        : `Tutte le ${ordered.length} richieste partono in parallelo senza debounce né cancellazione.`,
      httpCallsSent: ordered.length,
      cancelledCount: 0,
      finalDisplayedQuery: lastArrived?.query ?? '',
      expectedLatestQuery,
      hasRaceCondition,
      timeline,
      officialUrl: 'https://angular.dev/ecosystem/rxjs-interop',
      officialLabel: 'angular.dev · RxJS Interop',
    };
  }

  // Apply debounceTime first for switchMap (classic search pattern)
  if (strategy === 'switchMap') {
    const timeline: TimelineEvent[] = [];
    const passedDebounce: Array<SimulatedKeystroke & {triggeredAtMs: number}> = [];

    for (let i = 0; i < ordered.length; i++) {
      const current = ordered[i];
      const next = ordered[i + 1];
      const triggerAt = current.emittedAtMs + safeDebounce;

      if (safeDebounce > 0 && next && next.emittedAtMs < triggerAt) {
        timeline.push({
          query: current.query,
          emittedAtMs: current.emittedAtMs,
          resolvedAtMs: null,
          status: 'debounced',
          note: `Scartata da debounceTime(${safeDebounce}ms): nuovo input arrivato a t=${next.emittedAtMs}ms.`,
        });
      } else {
        passedDebounce.push({...current, triggeredAtMs: triggerAt});
      }
    }

    let cancelledCount = 0;
    let finalDisplayedQuery = '';

    for (let i = 0; i < passedDebounce.length; i++) {
      const current = passedDebounce[i];
      const next = passedDebounce[i + 1];
      const completionAt = current.triggeredAtMs + current.serverLatencyMs;

      if (next && next.triggeredAtMs < completionAt) {
        cancelledCount += 1;
        timeline.push({
          query: current.query,
          emittedAtMs: current.emittedAtMs,
          resolvedAtMs: null,
          status: 'cancelled',
          note: `Richiesta HTTP cancellata da switchMap a t=${next.triggeredAtMs}ms (unsubscribe automatico).`,
        });
      } else {
        finalDisplayedQuery = current.query;
        timeline.push({
          query: current.query,
          emittedAtMs: current.emittedAtMs,
          resolvedAtMs: completionAt,
          status: 'completed',
          note: `Unica risposta valida applicata al Signal via toSignal() a t=${completionAt}ms.`,
        });
      }
    }

    return {
      strategy,
      severity: 'safe',
      verdictLabel: 'SICURO con switchMap + debounceTime (zero race condition)',
      explanation: `Le emissioni intermedie vengono filtrate o cancellate automaticamente: solo l'ultimo valore ("${finalDisplayedQuery}") aggiorna il Signal UI.`,
      httpCallsSent: passedDebounce.length,
      cancelledCount,
      finalDisplayedQuery,
      expectedLatestQuery,
      hasRaceCondition: false,
      timeline: timeline.sort((a, b) => a.emittedAtMs - b.emittedAtMs),
      officialUrl: 'https://rxjs.dev/api/operators/switchMap',
      officialLabel: 'rxjs.dev · switchMap',
    };
  }

  if (strategy === 'exhaustMap') {
    const timeline: TimelineEvent[] = [];
    let busyUntilMs = -1;
    let httpCallsSent = 0;
    let finalDisplayedQuery = '';

    for (const ev of ordered) {
      if (ev.emittedAtMs < busyUntilMs) {
        timeline.push({
          query: ev.query,
          emittedAtMs: ev.emittedAtMs,
          resolvedAtMs: null,
          status: 'ignored',
          note: `Ignorata da exhaustMap: richiesta precedente attiva fino a t=${busyUntilMs}ms.`,
        });
      } else {
        httpCallsSent += 1;
        const resolvedAt = ev.emittedAtMs + ev.serverLatencyMs;
        busyUntilMs = resolvedAt;
        finalDisplayedQuery = ev.query;
        timeline.push({
          query: ev.query,
          emittedAtMs: ev.emittedAtMs,
          resolvedAtMs: resolvedAt,
          status: 'completed',
          note: `Eseguita senza duplicati fino a t=${resolvedAt}ms.`,
        });
      }
    }

    const missedLatest = finalDisplayedQuery !== expectedLatestQuery;
    return {
      strategy,
      severity: missedLatest ? 'warning' : 'safe',
      verdictLabel: missedLatest
        ? 'EXHAUSTMAP: blocca i duplicati (non adatto a ricerca live)'
        : 'SICURO con exhaustMap',
      explanation: missedLatest
        ? `exhaustMap protegge perfettamente i pulsanti di submit/salvataggio ignorando i click mentre la prima chiamata è in corso, ma per una barra di ricerca scarterebbe "${expectedLatestQuery}".`
        : 'Tutte le operazioni sono state protette da doppi invii.',
      httpCallsSent,
      cancelledCount: 0,
      finalDisplayedQuery,
      expectedLatestQuery,
      hasRaceCondition: false,
      timeline,
      officialUrl: 'https://rxjs.dev/api/operators/exhaustMap',
      officialLabel: 'rxjs.dev · exhaustMap',
    };
  }

  // concatMap: sequential FIFO queue
  const timeline: TimelineEvent[] = [];
  let cursorMs = 0;
  let finalDisplayedQuery = '';

  for (const ev of ordered) {
    const startAt = Math.max(cursorMs, ev.emittedAtMs);
    const resolvedAt = startAt + ev.serverLatencyMs;
    cursorMs = resolvedAt;
    finalDisplayedQuery = ev.query;
    timeline.push({
      query: ev.query,
      emittedAtMs: ev.emittedAtMs,
      resolvedAtMs: resolvedAt,
      status: 'completed',
      note: `Accodata in FIFO (start t=${startAt}ms → fine t=${resolvedAt}ms). Ordine preservato.`,
    });
  }

  return {
    strategy: 'concatMap',
    severity: 'safe',
    verdictLabel: 'ORDINATO con concatMap (coda FIFO sequenziale)',
    explanation: `Ogni richiesta attende il completamento della precedente: ideale per salvataggi ordinati, senza perdere mutazioni (tempo totale ${cursorMs}ms).`,
    httpCallsSent: ordered.length,
    cancelledCount: 0,
    finalDisplayedQuery,
    expectedLatestQuery,
    hasRaceCondition: false,
    timeline,
    officialUrl: 'https://rxjs.dev/api/operators/concatMap',
    officialLabel: 'rxjs.dev · concatMap',
  };
}

export function buildRxjsCliCommand(spec: RxjsStudioSpec, rawScope: string): string {
  const scope = sanitizeNxScope(rawScope);
  if (spec.artifactKind === 'marble-unit-test') {
    return [
      `# Esegui i test deterministici RxJS + Signals senza attese reali (TestScheduler)`,
      `npx nx test web --testFile=catalog-search.store.spec.ts`,
    ].join('\n');
  }
  return [
    `# Genera lo store reattivo Signals + RxJS interop nel monorepo @${scope}`,
    `npx nx g @nx/angular:service apps/web/src/app/presentation/catalog/catalog-search.store`,
    `npx nx lint web && npx nx test web`,
  ].join('\n');
}

export function buildRxjsArtifactCode(
  spec: RxjsStudioSpec,
  rawScope: string,
): {filename: string; code: string} {
  const scope = sanitizeNxScope(rawScope);

  if (spec.artifactKind === 'to-observable-search') {
    const errorOperatorsImport = spec.includeRetryAndCatch
      ? `  catchError,\n  debounceTime,\n  distinctUntilChanged,\n  of,\n  retry,\n  ${spec.operator},\n`
      : `  debounceTime,\n  distinctUntilChanged,\n  ${spec.operator},\n`;

    const innerPipe = spec.includeRetryAndCatch
      ? `        this.http.get<LessonEntity[]>('/api/lessons', { params: { q: term } }).pipe(\n          retry({ count: 2, delay: 400 }),\n          catchError(() => of([] as LessonEntity[])),\n        )`
      : `        this.http.get<LessonEntity[]>('/api/lessons', { params: { q: term } })`;

    return {
      filename: 'apps/web/src/app/presentation/catalog/catalog-search.store.ts',
      code: `import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
${errorOperatorsImport}} from 'rxjs';
import type { LessonEntity } from '@${scope}/domain';

/**
 * Pattern ufficiale Angular: Signals di default + RxJS solo per stream asincroni.
 * Documentazione: https://angular.dev/ecosystem/rxjs-interop
 */
@Injectable({ providedIn: 'root' })
export class CatalogSearchStore {
  private readonly http = inject(HttpClient);

  // 1. Stato sincrono locale gestito con Angular Signals
  readonly query = signal<string>('');
  readonly selectedStack = signal<string>('all');

  // 2. Ponte verso RxJS SOLO per debounce + cancellazione richieste (${spec.operator})
  private readonly results$ = toObservable(this.query).pipe(
    debounceTime(${spec.debounceMs}),
    distinctUntilChanged(),
    ${spec.operator}((term) =>
${innerPipe}
    ),
  );

  // 3. Ritorno a Signal read-only per template Zoneless / OnPush (zero subscribe manuale)
  readonly lessons = toSignal(this.results$, { initialValue: [] as LessonEntity[] });

  // 4. Stato derivato puramente sincrono con computed() (mai RxJS combineLatest qui)
  readonly filteredLessons = computed(() => {
    const stack = this.selectedStack();
    const list = this.lessons();
    return stack === 'all' ? list : list.filter((item) => item.stack === stack);
  });

  readonly resultCount = computed(() => this.filteredLessons().length);
}
`,
    };
  }

  if (spec.artifactKind === 'rx-resource-interop') {
    return {
      filename: 'apps/web/src/app/presentation/catalog/lesson-detail.loader.ts',
      code: `import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { rxResource } from '@angular/core/rxjs-interop';
import type { LessonEntity } from '@${scope}/domain';

/**
 * rxResource() unisce tracking reattivo dei Signals e cancellazione Observable.
 * Fonte ufficiale: https://angular.dev/guide/signals/resource
 */
@Component({
  selector: 'app-lesson-detail-loader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    @if (lessonResource.isLoading()) {
      <p>Caricamento lezione...</p>
    } @else if (lessonResource.error()) {
      <p role="alert">Impossibile caricare la lezione richiesta.</p>
    } @else if (lessonResource.value(); as lesson) {
      <article>
        <h2>{{ lesson.title }}</h2>
        <p>{{ lesson.stack }} · {{ lesson.level }}</p>
      </article>
    }
  \`,
})
export class LessonDetailLoader {
  private readonly http = inject(HttpClient);
  readonly slug = input.required<string>();

  // Ricarica e cancella automaticamente la chiamata HTTP precedente quando slug() cambia
  readonly lessonResource = rxResource({
    params: () => ({ slug: this.slug() }),
    stream: ({ params }) =>
      this.http.get<LessonEntity>(\`/api/lessons/\${encodeURIComponent(params.slug)}\`),
  });
}
`,
    };
  }

  if (spec.artifactKind === 'signal-vs-rxjs-guard') {
    return {
      filename: 'apps/web/src/app/application/reactive-rules.ts',
      code: `/**
 * Contratto architetturale del monorepo @${scope}:
 * Angular Signals di default; RxJS esclusivamente per coordinazione asincrona.
 * Fonti: https://angular.dev/guide/signals · https://rxjs.dev/guide/overview
 */
export interface ReactiveDecisionRule {
  useCase: string;
  tool: 'Angular Signals' | 'RxJS + toSignal()';
  recommendedApi: string;
  rationale: string;
}

export const REACTIVE_ARCHITECTURE_RULES: readonly ReactiveDecisionRule[] = [
  {
    useCase: 'Stato locale UI, filtri sincroni, contatori, tab attivi',
    tool: 'Angular Signals',
    recommendedApi: 'signal() + computed()',
    rationale: 'Zero sottoscrizioni manuali, glitch-free e compatibile con Zoneless.',
  },
  {
    useCase: 'Input/Output tra componenti standalone',
    tool: 'Angular Signals',
    recommendedApi: 'input() / output() / model()',
    rationale: 'Tipizzazione strict senza decorator legacy e migliore tree-shaking.',
  },
  {
    useCase: 'Ricerca live con debounce e cancellazione HTTP',
    tool: 'RxJS + toSignal()',
    recommendedApi: 'toObservable() -> debounceTime() -> switchMap() -> toSignal()',
    rationale: 'Previene race condition cancellando le richieste lente obsolete.',
  },
  {
    useCase: 'Submit form / pagamenti anti-doppio click',
    tool: 'RxJS + toSignal()',
    recommendedApi: 'exhaustMap()',
    rationale: 'Ignora ulteriori invii finché la mutazione corrente non termina.',
  },
  {
    useCase: 'Stream real-time WebSocket / Server-Sent Events',
    tool: 'RxJS + toSignal()',
    recommendedApi: 'retry({ delay }) + toSignal()',
    rationale: 'Gestione nativa di backpressure, riconnessione e teardown automatico.',
  },
];
`,
    };
  }

  return {
    filename: 'apps/web/src/app/presentation/catalog/catalog-search.store.spec.ts',
    code: `import { describe, it, expect } from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs';

/**
 * Marble test deterministico: dimostra che debounceTime + switchMap
 * cancella le query intermedie senza attendere millisecondi reali in CI.
 * Fonte ufficiale: https://rxjs.dev/guide/testing/marble-testing
 */
describe('CatalogSearchStore reactive pipeline (RxJS TestScheduler)', () => {
  it('applica debounceTime e cancella richieste obsolete tramite switchMap', () => {
    const scheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });

    scheduler.run(({ cold, expectObservable }) => {
      // Digitazione rapida: 'a' -> 'an' -> pausa -> 'ang'
      const input$ = cold('a 50ms b 400ms c', {
        a: 'ang',
        b: 'angu',
        c: 'angular',
      });

      const fakeHttp = (q: string) => cold('100ms (r|)', { r: \`result:\${q}\` });

      const result$ = input$.pipe(
        debounceTime(200),
        distinctUntilChanged(),
        switchMap((term) => fakeHttp(term)),
      );

      // 'ang' viene scartata dal debounce; 'angu' e 'angular' emettono in ordine pulito
      expectObservable(result$).toBe('351ms x 301ms y', {
        x: 'result:angu',
        y: 'result:angular',
      });
    });
  });
});
`,
  };
}

export interface Passo7Step {
  id: string;
  number: string;
  title: string;
  description: string;
  command: string;
  verificationHint: string;
  officialUrl: string;
  officialLabel: string;
}

export function buildPasso7Steps(rawScope: string, repoSlug: string): Passo7Step[] {
  const scope = sanitizeNxScope(rawScope);
  return [
    {
      id: 'p7-step-1-interop-store',
      number: '01',
      title: 'Implementa il ponte toObservable() → switchMap() → toSignal()',
      description: `Nel repository \`${repoSlug}\` mantieni i filtri locali come Angular Signals e delega a RxJS solo la pipeline di ricerca con \`debounceTime\` e \`switchMap\`, convertendo il risultato in Signal read-only senza \`subscribe()\` manuali.`,
      command: `npx nx g @nx/angular:service apps/web/src/app/presentation/catalog/catalog-search.store\nnpx nx lint web`,
      verificationHint:
        'Nel componente Angular non deve esistere alcun `.subscribe()` manuale né `ngOnDestroy` per fare unsubscribe.',
      officialUrl: 'https://angular.dev/ecosystem/rxjs-interop',
      officialLabel: 'angular.dev · RxJS Interop',
    },
    {
      id: 'p7-step-2-operators',
      number: '02',
      title: 'Scegli l’operatore RxJS corretto per ogni flusso asincrono',
      description:
        'Applica `switchMap` per ricerche/letture cancellabili, `exhaustMap` per submit anti-doppio click e `concatMap` per mutazioni ordinate in coda FIFO, documentando la scelta nel layer applicativo.',
      command: `npx nx test web --watch=false`,
      verificationHint:
        'Verifica nel simulatore qui sopra che nessuna chiamata lenta possa sovrascrivere una ricerca più recente.',
      officialUrl: 'https://rxjs.dev/api/operators/switchMap',
      officialLabel: 'rxjs.dev · switchMap & Operators',
    },
    {
      id: 'p7-step-3-rx-resource',
      number: '03',
      title: 'Usa rxResource() per il caricamento reattivo guidato da Signal',
      description: `Collega \`input.required<string>()\` a \`rxResource()\` per ottenere automaticamente stati \`isLoading()\`, \`error()\` e \`value()\` tipizzati con \`LessonEntity\` da \`@${scope}/domain\`.`,
      command: `npx nx build web`,
      verificationHint:
        'Cambio rapido di route/parametro cancella la richiesta HTTP precedente senza flash di dati errati.',
      officialUrl: 'https://angular.dev/guide/signals/resource',
      officialLabel: 'angular.dev · Async reactivity with resources',
    },
    {
      id: 'p7-step-4-marble-tests',
      number: '04',
      title: 'Copri le pipeline RxJS con TestScheduler deterministico',
      description:
        'Usa `TestScheduler` da `rxjs/testing` nei test unitari per verificare `debounceTime` e `switchMap` in tempo virtuale (millisecondi istantanei in CI, zero test flaky).',
      command: `npx nx run-many -t lint test build`,
      verificationHint:
        'I marble test devono completare in pochi millisecondi confermando la cancellazione delle emissioni obsolete.',
      officialUrl: 'https://rxjs.dev/guide/testing/marble-testing',
      officialLabel: 'rxjs.dev · Marble Testing',
    },
  ];
}

export function calculatePasso7Progress(
  completedIds: string[],
  steps: Passo7Step[],
): {completedCount: number; totalCount: number; percentage: number; allDone: boolean} {
  const validSet = new Set(steps.map((s) => s.id));
  const completedCount = completedIds.filter((id) => validSet.has(id)).length;
  const totalCount = steps.length;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  return {
    completedCount,
    totalCount,
    percentage,
    allDone: totalCount > 0 && completedCount === totalCount,
  };
}
