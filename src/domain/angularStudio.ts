import {sanitizeNxScope} from './nxArchitecture';

export type AngularArtifactKind = 'component' | 'facade' | 'zoneless-config' | 'material-theme';

export interface AngularCliSpec {
  featureName: string;
  boundedContext: string;
  artifactKind: AngularArtifactKind;
  useMaterial: boolean;
  useSignals: boolean;
}

export interface ReactiveScenario {
  id: string;
  title: string;
  description: string;
  recommendation: 'signals' | 'rxjs-interop';
  verdictLabel: string;
  rationale: string;
  officialUrl: string;
  officialLabel: string;
  codeExample: string;
}

export interface Passo3Step {
  id: string;
  number: string;
  title: string;
  description: string;
  command: string;
  verificationHint: string;
  officialUrl: string;
  officialLabel: string;
}

export const DEFAULT_ANGULAR_CLI_SPEC: AngularCliSpec = {
  featureName: 'learning-catalog',
  boundedContext: 'learning',
  artifactKind: 'component',
  useMaterial: true,
  useSignals: true,
};

export const REACTIVE_SCENARIOS: ReactiveScenario[] = [
  {
    id: 'local-filter-state',
    title: 'Filtri UI, tab attive e contatori derivati',
    description:
      'Stato sincrono di componente o pagina che deriva valori calcolati senza chiamate di rete.',
    recommendation: 'signals',
    verdictLabel: 'Angular Signals (scelta predefinita)',
    rationale:
      'I Signals offrono dipendenze automatiche senza subscription manuali, zero memory leak e compatibilità nativa con Angular Zoneless.',
    officialUrl: 'https://angular.dev/guide/signals',
    officialLabel: 'angular.dev · Signals',
    codeExample: `readonly query = signal('');
readonly category = signal<'all' | 'frontend' | 'backend'>('all');

readonly visibleItems = computed(() =>
  this.items().filter((item) =>
    item.title.toLowerCase().includes(this.query().toLowerCase())
  )
);`,
  },
  {
    id: 'debounced-http-search',
    title: 'Ricerca live verso API NestJS con debounce e cancellazione',
    description:
      'L’utente digita velocemente: occorre attendere 350ms e annullare richieste HTTP obsolete (race condition).',
    recommendation: 'rxjs-interop',
    verdictLabel: 'RxJS + toSignal() (stream asincrono)',
    rationale:
      'Operatori temporali come debounceTime, distinctUntilChanged e switchMap sono il punto di forza di RxJS; toSignal() riporta il risultato in UI senza AsyncPipe.',
    officialUrl: 'https://angular.dev/ecosystem/rxjs-interop',
    officialLabel: 'angular.dev · RxJS Interop',
    codeExample: `private readonly search$ = new Subject<string>();

readonly results = toSignal(
  this.search$.pipe(
    debounceTime(350),
    distinctUntilChanged(),
    switchMap((q) => this.http.get<DocItem[]>('/api/docs', { params: { q } })),
  ),
  { initialValue: [] },
);`,
  },
  {
    id: 'component-io',
    title: 'Comunicazione padre-figlio tra componenti Angular Material',
    description: 'Passaggio di dati tipizzati e notifica di eventi UI tra componenti standalone.',
    recommendation: 'signals',
    verdictLabel: 'Angular Signals (input() / output())',
    rationale:
      'Le funzioni signal-based input() e output() eliminano i vecchi decoratori @Input/@Output e rendono il type-checking strict più pulito.',
    officialUrl: 'https://angular.dev/guide/components/inputs',
    officialLabel: 'angular.dev · Signal Inputs',
    codeExample: `readonly lesson = input.required<LessonEntity>();
readonly completed = output<string>();

onComplete(): void {
  this.completed.emit(this.lesson().id);
}`,
  },
  {
    id: 'realtime-stream',
    title: 'Notifiche real-time Supabase / WebSocket',
    description: 'Flusso continuo di eventi push dal server con riconnessione controllata.',
    recommendation: 'rxjs-interop',
    verdictLabel: 'RxJS + toSignal() (eventi nel tempo)',
    rationale:
      'RxJS gestisce in modo dichiarativo stream multi-evento, backoff esponenziale e cleanup automatico tramite takeUntilDestroyed().',
    officialUrl: 'https://rxjs.dev/guide/overview',
    officialLabel: 'rxjs.dev · Overview',
    codeExample: `readonly liveUpdates = toSignal(
  this.supabaseRealtime$.pipe(
    retry({ count: 3, delay: 1500 }),
    takeUntilDestroyed(),
  ),
  { initialValue: null },
);`,
  },
  {
    id: 'facade-state',
    title: 'Stato condiviso nella Facade dell’Application Layer',
    description:
      'Esposizione in sola lettura dello stato applicativo verso più componenti UI senza esporre mutazioni.',
    recommendation: 'signals',
    verdictLabel: 'Angular Signals (.asReadonly())',
    rationale:
      'Incapsulare signal privati con .asReadonly() garantisce un flusso unidirezionale pulito e test unitari sincroni senza BehaviorSubject.',
    officialUrl: 'https://angular.dev/guide/signals',
    officialLabel: 'angular.dev · Readonly Signals',
    codeExample: `private readonly _completedIds = signal<string[]>([]);
readonly completedIds = this._completedIds.asReadonly();
readonly count = computed(() => this._completedIds().length);`,
  },
  {
    id: 'parallel-http',
    title: 'Orchestrazione di più chiamate HTTP con retry e timeout',
    description: 'Caricamento combinato da più endpoint NestJS con gestione errori coordinata.',
    recommendation: 'rxjs-interop',
    verdictLabel: 'RxJS (forkJoin / timeout) + toSignal()',
    rationale:
      'Quando occorre coordinare più richieste HTTP parallele con timeout e gestione errori centralizzata, RxJS resta lo strumento più espressivo.',
    officialUrl: 'https://rxjs.dev/api/index/function/forkJoin',
    officialLabel: 'rxjs.dev · forkJoin',
    codeExample: `readonly dashboard = toSignal(
  forkJoin({
    tracks: this.tracksApi.list(),
    progress: this.progressApi.current(),
  }).pipe(timeout(8000)),
);`,
  },
];

export function sanitizeKebab(raw: string, fallback: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

export function toPascalCase(kebab: string): string {
  return kebab
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

export function buildAngularCliCommand(spec: AngularCliSpec, rawScope: string): string {
  const feature = sanitizeKebab(spec.featureName, 'learning-catalog');
  const context = sanitizeKebab(spec.boundedContext, 'learning');
  const scope = sanitizeNxScope(rawScope);

  switch (spec.artifactKind) {
    case 'component':
      return `npx nx g @nx/angular:component apps/web/src/app/presentation/${context}/${feature} \\
  --changeDetection=OnPush \\
  --style=css \\
  --skipTests=false`;
    case 'facade':
      return `npx nx g @nx/angular:service libs/${context}/application/src/lib/${feature}-facade \\
  --skipTests=false
# Import alias nel monorepo: @${scope}/application`;
    case 'zoneless-config':
      return `npx nx g @nx/angular:application apps/web \\
  --routing \\
  --style=css \\
  --ssr \\
  --unitTestRunner=vitest`;
    case 'material-theme':
      return `npx ng add @angular/material --project=web --theme=custom --typography=true`;
  }
}

export function buildAngularArtifactCode(
  spec: AngularCliSpec,
  rawScope: string,
): {filename: string; code: string} {
  const feature = sanitizeKebab(spec.featureName, 'learning-catalog');
  const context = sanitizeKebab(spec.boundedContext, 'learning');
  const className = toPascalCase(feature);
  const scope = sanitizeNxScope(rawScope);

  if (spec.artifactKind === 'zoneless-config') {
    return {
      filename: 'apps/web/src/app/app.config.ts',
      code: `import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';

// Configurazione Angular Zoneless con router tipizzato e Fetch API
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withFetch()),
  ],
};
`,
    };
  }

  if (spec.artifactKind === 'material-theme') {
    return {
      filename: 'apps/web/src/styles.scss',
      code: `@use '@angular/material' as mat;

// Tema Material Design 3 ufficiale (material.angular.dev)
html {
  @include mat.theme((
    color: (
      theme-type: light,
      primary: mat.$azure-palette,
      tertiary: mat.$blue-palette,
    ),
    typography: 'Plus Jakarta Sans',
    density: 0,
  ));
}

body {
  margin: 0;
  background-color: var(--mat-sys-surface);
  color: var(--mat-sys-on-surface);
}
`,
    };
  }

  if (spec.artifactKind === 'facade') {
    return {
      filename: `libs/${context}/application/src/lib/${feature}.facade.ts`,
      code: `import { Injectable, computed, inject, signal } from '@angular/core';
import type { LessonSummary } from '@${scope}/domain';
${
  spec.useSignals
    ? `
@Injectable({ providedIn: 'root' })
export class ${className}Facade {
  private readonly _items = signal<LessonSummary[]>([]);
  private readonly _filter = signal('');

  readonly items = this._items.asReadonly();
  readonly filter = this._filter.asReadonly();

  readonly filteredItems = computed(() => {
    const q = this._filter().trim().toLowerCase();
    if (!q) return this._items();
    return this._items().filter((item) =>
      item.title.toLowerCase().includes(q)
    );
  });

  setFilter(next: string): void {
    this._filter.set(next);
  }

  hydrate(items: LessonSummary[]): void {
    this._items.set(items);
  }
}
`
    : `import { BehaviorSubject, map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ${className}Facade {
  private readonly itemsSubject = new BehaviorSubject<LessonSummary[]>([]);
  readonly items$ = this.itemsSubject.asObservable();
  readonly count$ = this.items$.pipe(map((list) => list.length));

  hydrate(items: LessonSummary[]): void {
    this.itemsSubject.next(items);
  }
}
`
}`,
    };
  }

  // Default: Standalone Component OnPush (+ Angular Material + Signals)
  const matImports = spec.useMaterial
    ? `import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';`
    : '';

  const importsArray = spec.useMaterial
    ? `[MatButtonModule, MatCardModule, MatIconModule]`
    : `[]`;

  return {
    filename: `apps/web/src/app/presentation/${context}/${feature}.ts`,
    code: `import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
${matImports}
import { ${className}Facade } from '@${scope}/application';

@Component({
  selector: 'app-${feature}',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: ${importsArray},
  template: \`
    <section class="p-6">
      <h2 class="text-xl font-semibold">{{ heading() }}</h2>
      <p class="text-sm text-slate-600">
        Elementi disponibili: {{ totalCount() }}
      </p>

      @for (item of items(); track item.id) {
        ${
          spec.useMaterial
            ? `<mat-card appearance="outlined" class="mt-4">
          <mat-card-header>
            <mat-card-title>{{ item.title }}</mat-card-title>
          </mat-card-header>
          <mat-card-actions>
            <button mat-flat-button (click)="selected.emit(item.id)">
              <mat-icon>arrow_forward</mat-icon>
              Apri lezione
            </button>
          </mat-card-actions>
        </mat-card>`
            : `<article class="mt-4 rounded-lg border border-slate-200 p-4">
          <h3>{{ item.title }}</h3>
          <button type="button" (click)="selected.emit(item.id)">
            Apri lezione
          </button>
        </article>`
        }
      } @empty {
        <p class="mt-4 text-sm text-slate-500">Nessun contenuto trovato.</p>
      }
    </section>
  \`,
})
export class ${className} {
  private readonly facade = inject(${className}Facade);

  readonly heading = input('Catalogo ${className}');
  readonly selected = output<string>();

  readonly items = this.facade.filteredItems;
  readonly totalCount = computed(() => this.items().length);
}
`,
  };
}

export function buildPasso3Steps(rawScope: string, repoSlug: string): Passo3Step[] {
  const scope = sanitizeNxScope(rawScope);
  const slug = repoSlug.trim() || 'alai-monorepo-app';

  return [
    {
      id: 'p3-step-1-nx-angular',
      number: '01',
      title: 'Aggiungi il plugin @nx/angular e genera apps/web standalone',
      description:
        'Crea l’applicazione frontend Angular dentro il monorepo dedicato `' +
        slug +
        '` con routing, SSR, Vitest e tag `type:app` per rispettare i confini DDD del Passo 2.',
      command: `npx nx add @nx/angular
npx nx g @nx/angular:application apps/web --routing --style=scss --ssr --tags=scope:web,type:app --unitTestRunner=vitest`,
      verificationHint: 'Esegui `npx nx serve web` e verifica che l’app si apra su localhost senza errori.',
      officialUrl: 'https://angular.dev/tools/cli',
      officialLabel: 'angular.dev · Angular CLI',
    },
    {
      id: 'p3-step-2-material',
      number: '02',
      title: 'Installa e configura Angular Material (Material Design 3)',
      description:
        'Aggiunge `@angular/material` e `@angular/cdk` al progetto `web` con tema M3 personalizzabile e icone Material.',
      command: `npx ng add @angular/material --project=web --theme=custom --typography=true`,
      verificationHint:
        'Controlla `apps/web/src/styles.scss`: deve includere `@use "@angular/material" as mat;` e `mat.theme(...)`.',
      officialUrl: 'https://material.angular.dev/guide/getting-started',
      officialLabel: 'material.angular.dev · Getting started',
    },
    {
      id: 'p3-step-3-first-feature',
      number: '03',
      title: 'Genera la prima feature modulare OnPush con Signals e Facade DDD',
      description:
        'Usa la CLI per creare il componente `learning-catalog` collegato alla Facade in `@' +
        scope +
        '/application` (senza mai importare infrastructure).',
      command: `npx nx g @nx/angular:component apps/web/src/app/presentation/learning/learning-catalog --changeDetection=OnPush
npx nx lint web`,
      verificationHint:
        '`npx nx lint web` deve confermare 0 violazioni di `@nx/enforce-module-boundaries`.',
      officialUrl: 'https://angular.dev/guide/signals',
      officialLabel: 'angular.dev · Signals Guide',
    },
    {
      id: 'p3-step-4-test-commit',
      number: '04',
      title: 'Esegui build + unit test e fai commit/push del Passo 3',
      description:
        'Verifica compilazione AOT, test unitari del frontend e registra il traguardo sul branch `main` del monorepo `' +
        slug +
        '`.',
      command: `npx nx run-many -t lint test build
git add apps/web libs/ package.json package-lock.json
git commit -m "feat(web): add Angular standalone app with Material M3 and Signals"
git push origin main`,
      verificationHint:
        'Build AOT e unit test verdi su `apps/web` e commit visibile sul repository dedicato `' +
        slug +
        '`.',
      officialUrl: 'https://angular.dev/guide/testing',
      officialLabel: 'angular.dev · Testing',
    },
  ];
}

export function calculatePasso3Progress(
  completedIds: string[],
  steps: Passo3Step[],
): {completedCount: number; totalCount: number; percentage: number; allDone: boolean} {
  const valid = new Set(steps.map((s) => s.id));
  const completedCount = completedIds.filter((id) => valid.has(id)).length;
  const totalCount = steps.length;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  return {
    completedCount,
    totalCount,
    percentage,
    allDone: totalCount > 0 && completedCount === totalCount,
  };
}
