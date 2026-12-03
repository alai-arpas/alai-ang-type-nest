import {sanitizeKebab, toPascalCase} from './angularStudio';
import {sanitizeNxScope} from './nxArchitecture';
import {isOfficialUrl} from './repoBlueprint';

export type NestArtifactKind = 'domain-port' | 'use-case' | 'nest-controller' | 'use-case-spec';

export interface NestCliSpec {
  aggregateName: string;
  boundedContext: string;
  artifactKind: NestArtifactKind;
  strictValidationPipe: boolean;
}

export type NestDiAdapterMode = 'in-memory' | 'supabase-preview';

export interface NestRequestPayload {
  title: string;
  officialUrl: string;
  technology: string;
}

export interface NestPipelineStageResult {
  stage: 'controller' | 'use-case' | 'domain' | 'infrastructure';
  label: string;
  layerTag: string;
  status: 'passed' | 'blocked' | 'skipped';
  detail: string;
  officialUrl: string;
  officialLabel: string;
}

export interface NestSimulationResult {
  httpStatus: 201 | 400 | 422;
  httpLabel: string;
  accepted: boolean;
  adapterUsed: string;
  responseBody: string;
  stages: NestPipelineStageResult[];
}

export interface Passo4Step {
  id: string;
  number: string;
  title: string;
  description: string;
  command: string;
  verificationHint: string;
  officialUrl: string;
  officialLabel: string;
}

export const DEFAULT_NEST_CLI_SPEC: NestCliSpec = {
  aggregateName: 'lesson',
  boundedContext: 'learning',
  artifactKind: 'domain-port',
  strictValidationPipe: true,
};

export const DEFAULT_NEST_SIMULATION_PAYLOAD: NestRequestPayload = {
  title: 'Dependency Injection e Custom Providers in NestJS',
  officialUrl: 'https://docs.nestjs.com/fundamentals/custom-providers',
  technology: 'NestJS',
};

function toUpperSnake(kebab: string): string {
  return kebab.replace(/-/g, '_').toUpperCase();
}

export function buildNestCliCommand(spec: NestCliSpec, rawScope: string): string {
  const aggregate = sanitizeKebab(spec.aggregateName, 'lesson');
  const context = sanitizeKebab(spec.boundedContext, 'learning');
  const scope = sanitizeNxScope(rawScope);

  switch (spec.artifactKind) {
    case 'domain-port':
      return `# Porta ed entità condivise tra Angular e NestJS in @${scope}/domain
mkdir -p libs/shared/domain/src/lib
touch libs/shared/domain/src/lib/${aggregate}.port.ts`;
    case 'use-case':
      return `# Caso d'uso puro nell'Application Layer (@${scope}/application)
mkdir -p libs/${context}/application/src/lib
touch libs/${context}/application/src/lib/create-${aggregate}.use-case.ts`;
    case 'nest-controller':
      return `npx nx g @nx/nest:controller apps/api/src/app/${context}/${aggregate} --flat
npx nx g @nx/nest:module apps/api/src/app/${context}/${context} --flat`;
    case 'use-case-spec':
      return `npx nx test ${context}-application --watch=false`;
  }
}

export function buildNestArtifactCode(
  spec: NestCliSpec,
  rawScope: string,
): {filename: string; code: string} {
  const aggregate = sanitizeKebab(spec.aggregateName, 'lesson');
  const context = sanitizeKebab(spec.boundedContext, 'learning');
  const entityName = toPascalCase(aggregate);
  const tokenName = `${toUpperSnake(aggregate)}_REPOSITORY_PORT`;
  const scope = sanitizeNxScope(rawScope);
  const routeSegment = `${aggregate}s`;

  if (spec.artifactKind === 'domain-port') {
    return {
      filename: `libs/shared/domain/src/lib/${aggregate}.port.ts`,
      code: `// Layer Domain: TypeScript puro e indipendente da framework o database
export interface ${entityName}Entity {
  readonly id: string;
  readonly title: string;
  readonly officialUrl: string;
  readonly technology: string;
  readonly createdAt: string;
}

export interface Create${entityName}Input {
  readonly title: string;
  readonly officialUrl: string;
  readonly technology: string;
}

export const ${tokenName} = Symbol('${tokenName}');

export interface ${entityName}RepositoryPort {
  findAll(): Promise<${entityName}Entity[]>;
  save(entity: ${entityName}Entity): Promise<${entityName}Entity>;
}

export function assertOfficialDocUrl(rawUrl: string): void {
  const parsed = new URL(rawUrl);
  const allowedHosts = new Set([
    'angular.dev',
    'material.angular.dev',
    'docs.nestjs.com',
    'supabase.com',
    'nx.dev',
    'rxjs.dev',
    'www.typescriptlang.org',
    'vercel.com',
    'docs.github.com',
    'ai.google.dev',
  ]);
  if (parsed.protocol !== 'https:' || !allowedHosts.has(parsed.hostname)) {
    throw new Error('Sono ammessi esclusivamente URL della documentazione ufficiale.');
  }
}
`,
    };
  }

  if (spec.artifactKind === 'use-case') {
    return {
      filename: `libs/${context}/application/src/lib/create-${aggregate}.use-case.ts`,
      code: `import {
  assertOfficialDocUrl,
  type Create${entityName}Input,
  type ${entityName}Entity,
  type ${entityName}RepositoryPort,
} from '@${scope}/domain';

// Layer Application: orchestra il dominio tramite la porta astratta
export class Create${entityName}UseCase {
  constructor(private readonly repository: ${entityName}RepositoryPort) {}

  async execute(input: Create${entityName}Input): Promise<${entityName}Entity> {
    const title = input.title.trim();
    if (title.length < 3) {
      throw new Error('Il titolo deve contenere almeno 3 caratteri.');
    }

    assertOfficialDocUrl(input.officialUrl);

    const entity: ${entityName}Entity = {
      id: crypto.randomUUID(),
      title,
      officialUrl: input.officialUrl.trim(),
      technology: input.technology.trim() || 'NestJS',
      createdAt: new Date().toISOString(),
    };

    return this.repository.save(entity);
  }
}
`,
    };
  }

  if (spec.artifactKind === 'use-case-spec') {
    return {
      filename: `libs/${context}/application/src/lib/create-${aggregate}.use-case.spec.ts`,
      code: `import { describe, expect, it } from 'vitest';
import type { ${entityName}Entity, ${entityName}RepositoryPort } from '@${scope}/domain';
import { Create${entityName}UseCase } from './create-${aggregate}.use-case';

class InMemory${entityName}Repository implements ${entityName}RepositoryPort {
  readonly items: ${entityName}Entity[] = [];

  async findAll(): Promise<${entityName}Entity[]> {
    return [...this.items];
  }

  async save(entity: ${entityName}Entity): Promise<${entityName}Entity> {
    this.items.push(entity);
    return entity;
  }
}

describe('Create${entityName}UseCase', () => {
  it('salva una risorsa valida con documentazione ufficiale', async () => {
    const repo = new InMemory${entityName}Repository();
    const useCase = new Create${entityName}UseCase(repo);

    const created = await useCase.execute({
      title: 'Custom Providers in NestJS',
      officialUrl: 'https://docs.nestjs.com/fundamentals/custom-providers',
      technology: 'NestJS',
    });

    expect(created.title).toBe('Custom Providers in NestJS');
    expect(await repo.findAll()).toHaveLength(1);
  });

  it('rifiuta URL non ufficiali applicando le regole del dominio', async () => {
    const repo = new InMemory${entityName}Repository();
    const useCase = new Create${entityName}UseCase(repo);

    await expect(
      useCase.execute({
        title: 'Blog non verificato',
        officialUrl: 'https://random-blog.example.com/nestjs',
        technology: 'NestJS',
      }),
    ).rejects.toThrow(/documentazione ufficiale/i);
  });
});
`,
    };
  }

  // Default: NestJS Controller + ValidationPipe + DI Custom Provider wiring
  const validationImport = spec.strictValidationPipe
    ? `import { Body, Controller, Get, HttpCode, HttpStatus, Inject, Post, UsePipes, ValidationPipe } from '@nestjs/common';`
    : `import { Body, Controller, Get, HttpCode, HttpStatus, Inject, Post } from '@nestjs/common';`;

  const pipeDecorator = spec.strictValidationPipe
    ? `  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))\n`
    : '';

  return {
    filename: `apps/api/src/app/${context}/${aggregate}.controller.ts`,
    code: `${validationImport}
import {
  ${tokenName},
  type Create${entityName}Input,
  type ${entityName}Entity,
  type ${entityName}RepositoryPort,
} from '@${scope}/domain';
import { Create${entityName}UseCase } from '@${scope}/application';

@Controller('v1/${routeSegment}')
export class ${entityName}Controller {
  private readonly createUseCase: Create${entityName}UseCase;

  constructor(
    @Inject(${tokenName})
    private readonly repository: ${entityName}RepositoryPort,
  ) {
    this.createUseCase = new Create${entityName}UseCase(this.repository);
  }

  @Get()
  list(): Promise<${entityName}Entity[]> {
    return this.repository.findAll();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
${pipeDecorator}  create(@Body() payload: Create${entityName}Input): Promise<${entityName}Entity> {
    return this.createUseCase.execute(payload);
  }
}

// In ${context}.module.ts colleghi il token al repository reale (Passo 5: Supabase):
// { provide: ${tokenName}, useClass: InMemory${entityName}Repository }
`,
  };
}

export function simulateNestRequest(
  payload: NestRequestPayload,
  adapterMode: NestDiAdapterMode,
): NestSimulationResult {
  const title = payload.title.trim();
  const url = payload.officialUrl.trim();
  const technology = payload.technology.trim();

  const adapterUsed =
    adapterMode === 'supabase-preview'
      ? 'SupabaseLessonRepository (PostgreSQL · Passo 5)'
      : 'InMemoryLessonRepository (Adapter Test · Passo 4)';

  // 1. Controller / ValidationPipe check
  if (!title || !url || !technology) {
    return {
      httpStatus: 400,
      httpLabel: '400 Bad Request',
      accepted: false,
      adapterUsed,
      responseBody: JSON.stringify(
        {
          statusCode: 400,
          error: 'Bad Request',
          message: 'ValidationPipe: title, officialUrl e technology sono campi obbligatori.',
        },
        null,
        2,
      ),
      stages: [
        {
          stage: 'controller',
          label: '01 · NestJS Controller & ValidationPipe',
          layerTag: 'type:app',
          status: 'blocked',
          detail: 'Richiesta respinta prima del caso d’uso: uno o più campi DTO sono vuoti.',
          officialUrl: 'https://docs.nestjs.com/techniques/validation',
          officialLabel: 'docs.nestjs.com · Validation',
        },
        {
          stage: 'use-case',
          label: '02 · Application Use Case',
          layerTag: 'type:application',
          status: 'skipped',
          detail: 'Non invocato perché il DTO non ha superato la validazione HTTP.',
          officialUrl: 'https://docs.nestjs.com/providers',
          officialLabel: 'docs.nestjs.com · Providers',
        },
        {
          stage: 'domain',
          label: '03 · Domain Entity & Invariants',
          layerTag: 'type:domain',
          status: 'skipped',
          detail: 'Invarianti di dominio non raggiunti.',
          officialUrl: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html',
          officialLabel: 'typescriptlang.org · Types',
        },
        {
          stage: 'infrastructure',
          label: '04 · Repository Adapter (DI Token)',
          layerTag: 'type:infrastructure',
          status: 'skipped',
          detail: `Adapter configurato: ${adapterUsed}. Nessuna scrittura eseguita.`,
          officialUrl: 'https://docs.nestjs.com/fundamentals/custom-providers',
          officialLabel: 'docs.nestjs.com · Custom Providers',
        },
      ],
    };
  }

  // 2. Domain invariant check (title length + official URL allowlist)
  const titleTooShort = title.length < 3;
  const officialValid = isOfficialUrl(url);

  if (titleTooShort || !officialValid) {
    const reason = titleTooShort
      ? 'Il titolo della lezione deve contenere almeno 3 caratteri.'
      : `URL "${url}" rifiutato: sono ammessi solo domini della documentazione ufficiale.`;

    return {
      httpStatus: 422,
      httpLabel: '422 Unprocessable Entity',
      accepted: false,
      adapterUsed,
      responseBody: JSON.stringify(
        {
          statusCode: 422,
          error: 'Unprocessable Entity',
          message: reason,
        },
        null,
        2,
      ),
      stages: [
        {
          stage: 'controller',
          label: '01 · NestJS Controller & ValidationPipe',
          layerTag: 'type:app',
          status: 'passed',
          detail: 'Struttura JSON e campi obbligatori verificati da ValidationPipe.',
          officialUrl: 'https://docs.nestjs.com/techniques/validation',
          officialLabel: 'docs.nestjs.com · Validation',
        },
        {
          stage: 'use-case',
          label: '02 · Application Use Case',
          layerTag: 'type:application',
          status: 'passed',
          detail: 'CreateLessonUseCase delega la verifica delle regole al Domain Layer.',
          officialUrl: 'https://docs.nestjs.com/providers',
          officialLabel: 'docs.nestjs.com · Providers',
        },
        {
          stage: 'domain',
          label: '03 · Domain Entity & Invariants',
          layerTag: 'type:domain',
          status: 'blocked',
          detail: reason,
          officialUrl: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html',
          officialLabel: 'typescriptlang.org · Types',
        },
        {
          stage: 'infrastructure',
          label: '04 · Repository Adapter (DI Token)',
          layerTag: 'type:infrastructure',
          status: 'skipped',
          detail: `Persistenza bloccata prima di chiamare ${adapterUsed}.`,
          officialUrl: 'https://docs.nestjs.com/fundamentals/custom-providers',
          officialLabel: 'docs.nestjs.com · Custom Providers',
        },
      ],
    };
  }

  // 3. Full success path
  const createdEntity = {
    id: 'les_01j4nestddd0001',
    title,
    officialUrl: url,
    technology,
    adapter: adapterUsed,
  };

  return {
    httpStatus: 201,
    httpLabel: '201 Created',
    accepted: true,
    adapterUsed,
    responseBody: JSON.stringify(createdEntity, null, 2),
    stages: [
      {
        stage: 'controller',
        label: '01 · NestJS Controller & ValidationPipe',
        layerTag: 'type:app',
        status: 'passed',
        detail: 'Payload DTO validato con whitelist: true e passato al caso d’uso.',
        officialUrl: 'https://docs.nestjs.com/techniques/validation',
        officialLabel: 'docs.nestjs.com · Validation',
      },
      {
        stage: 'use-case',
        label: '02 · Application Use Case',
        layerTag: 'type:application',
        status: 'passed',
        detail: 'CreateLessonUseCase invoca la porta LESSON_REPOSITORY_PORT senza conoscere il DB.',
        officialUrl: 'https://docs.nestjs.com/providers',
        officialLabel: 'docs.nestjs.com · Providers',
      },
      {
        stage: 'domain',
        label: '03 · Domain Entity & Invariants',
        layerTag: 'type:domain',
        status: 'passed',
        detail: 'Entità creata: titolo valido e URL confermato nella allowlist ufficiale.',
        officialUrl: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html',
        officialLabel: 'typescriptlang.org · Types',
      },
      {
        stage: 'infrastructure',
        label: '04 · Repository Adapter (DI Token)',
        layerTag: 'type:infrastructure',
        status: 'passed',
        detail: `Entità persistita tramite ${adapterUsed} iniettato da NestJS DI.`,
        officialUrl: 'https://docs.nestjs.com/fundamentals/custom-providers',
        officialLabel: 'docs.nestjs.com · Custom Providers',
      },
    ],
  };
}

export function buildPasso4Steps(rawScope: string, repoSlug: string): Passo4Step[] {
  const scope = sanitizeNxScope(rawScope);
  const slug = repoSlug.trim() || 'alai-ang-type-nest';

  return [
    {
      id: 'p4-step-1-nx-nest',
      number: '01',
      title: 'Aggiungi @nx/nest e genera l’app backend apps/api nel monorepo',
      description:
        'Crea l’applicazione NestJS dentro `' +
        slug +
        '` con tag `scope:api,type:app` e `--frontendProject=web` per il proxy automatico in sviluppo.',
      command: `npx nx add @nx/nest
npx nx g @nx/nest:application apps/api --frontendProject=web --tags=scope:api,type:app`,
      verificationHint:
        'Avvia `npx nx serve api` e verifica `GET http://localhost:3000/api` senza errori di compilazione.',
      officialUrl: 'https://docs.nestjs.com/first-steps',
      officialLabel: 'docs.nestjs.com · First steps',
    },
    {
      id: 'p4-step-2-shared-domain',
      number: '02',
      title: 'Esporta entità e Repository Port in @' + scope + '/domain',
      description:
        'Definisci contratti TypeScript strict e token Symbol (`LESSON_REPOSITORY_PORT`) in `libs/shared/domain` senza alcuna dipendenza da `@nestjs/*`.',
      command: `npx nx lint shared-domain
npx nx test shared-domain`,
      verificationHint:
        '`libs/shared/domain` deve compilare e passare i test con zero dipendenze framework.',
      officialUrl: 'https://nx.dev/features/enforce-module-boundaries',
      officialLabel: 'nx.dev · Module Boundaries',
    },
    {
      id: 'p4-step-3-di-validation',
      number: '03',
      title: 'Collega Controller, ValidationPipe e Custom Providers DI in apps/api',
      description:
        'Configura `ValidationPipe` globale in `main.ts` e registra il provider `{ provide: LESSON_REPOSITORY_PORT, useClass: InMemoryLessonRepository }` pronto per essere sostituito da Supabase nel Passo 5.',
      command: `npx nx g @nx/nest:module apps/api/src/app/learning/learning --flat
npx nx g @nx/nest:controller apps/api/src/app/learning/lesson --flat`,
      verificationHint:
        'Testa `POST /api/v1/lessons` con un URL non ufficiale: deve rispondere con errore di dominio e mai salvare.',
      officialUrl: 'https://docs.nestjs.com/fundamentals/custom-providers',
      officialLabel: 'docs.nestjs.com · Custom Providers',
    },
    {
      id: 'p4-step-4-test-commit',
      number: '04',
      title: 'Esegui lint + unit test + build su web e api e fai commit/push',
      description:
        'Verifica che Angular (`apps/web`), NestJS (`apps/api`) e tutte le librerie DDD condivise compilino e superino i test in un unico comando Nx.',
      command: `npx nx run-many -t lint test build
git add apps/api libs/ package.json package-lock.json
git commit -m "feat(api): add NestJS Clean Architecture backend with shared DDD ports"
git push origin main`,
      verificationHint:
        '`npx nx run-many -t lint test build` verde su tutti i progetti e push completato su `main`.',
      officialUrl: 'https://docs.nestjs.com/fundamentals/testing',
      officialLabel: 'docs.nestjs.com · Testing',
    },
  ];
}

export function calculatePasso4Progress(
  completedIds: string[],
  steps: Passo4Step[],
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
