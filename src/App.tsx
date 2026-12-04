/**
 * Layer: Presentation (Root Shell)
 *
 * Coordina lo stato UI della palestra ArchStack Studio e delega:
 * - tutta la logica di dominio, validazione e generazione codice a `src/domain/*` (funzioni pure, senza React)
 * - persistenza locale e chiamate HTTP a `src/infrastructure/*`
 * - rendering delle viste ai componenti modulari in `src/presentation/components/*`
 */
import {useEffect, useMemo, useState} from 'react';
import {
  DEFAULT_ANGULAR_CLI_SPEC,
  buildAngularArtifactCode,
  buildPasso3Steps,
  calculatePasso3Progress,
} from './domain/angularStudio';
import {
  DEFAULT_NEST_CLI_SPEC,
  buildNestArtifactCode,
  buildPasso4Steps,
  calculatePasso4Progress,
} from './domain/nestjsStudio';
import {
  buildEslintBoundariesConfig,
  buildNxJson,
  buildPasso2Steps,
  buildTsConfigBase,
  calculatePasso2Progress,
  sanitizeNxScope,
} from './domain/nxArchitecture';
import {
  DEFAULT_REPO_CONFIG,
  type RepoConfig,
  buildGitSteps,
  buildMasterPromptMarkdown,
  buildReadmeMarkdown,
  calculateStepCompletion,
  sanitizeSlug,
} from './domain/repoBlueprint';
import {
  DEFAULT_RXJS_SPEC,
  buildPasso7Steps,
  buildRxjsArtifactCode,
  calculatePasso7Progress,
} from './domain/rxjsInteropStudio';
import {
  DEFAULT_SUPABASE_SPEC,
  buildPasso5Steps,
  buildSupabaseArtifactCode,
  calculatePasso5Progress,
} from './domain/supabaseStudio';
import {
  DEFAULT_VERCEL_SPEC,
  buildPasso8Steps,
  buildVercelArtifactCode,
  calculatePasso8Progress,
} from './domain/vercelAiStudio';
import {
  DEFAULT_ZOD_MOCK_SPEC,
  buildPasso6Steps,
  buildZodMockArtifactCode,
  calculatePasso6Progress,
} from './domain/zodMockStudio';
import {downloadTextFile} from './infrastructure/architectClient';
import {type ActiveStep, workspaceStorage} from './infrastructure/storage';
import {AiArchitectAssistant} from './presentation/components/AiArchitectAssistant';
import {DocsArchitectureHub} from './presentation/components/DocsArchitectureHub';
import {GitStepChecklist} from './presentation/components/GitStepChecklist';
import {HeroSection} from './presentation/components/HeroSection';
import {OfficialSourcesDirectory} from './presentation/components/OfficialSourcesDirectory';
import {Passo2NxStudio} from './presentation/components/Passo2NxStudio';
import {Passo3AngularStudio} from './presentation/components/Passo3AngularStudio';
import {Passo4NestStudio} from './presentation/components/Passo4NestStudio';
import {Passo5SupabaseStudio} from './presentation/components/Passo5SupabaseStudio';
import {Passo6ZodMockStudio} from './presentation/components/Passo6ZodMockStudio';
import {Passo7RxjsStudio} from './presentation/components/Passo7RxjsStudio';
import {Passo8VercelAiStudio} from './presentation/components/Passo8VercelAiStudio';
import {RepoFilesStudio} from './presentation/components/RepoFilesStudio';
import {TopBar} from './presentation/components/TopBar';

type CompletedMap = Record<ActiveStep, string[]>;

interface DownloadableFile {
  filename: string;
  content: string;
}

/** Scarica uno o più file in sequenza con un piccolo intervallo per compatibilità browser. */
function downloadFiles(files: DownloadableFile[]): void {
  files.forEach((file, index) => {
    if (index === 0) {
      downloadTextFile(file.filename, file.content);
      return;
    }
    window.setTimeout(() => downloadTextFile(file.filename, file.content), index * 150);
  });
}

export default function App() {
  const initial = useMemo(() => workspaceStorage.load(), []);

  const [activeStep, setActiveStep] = useState<ActiveStep>(initial.activeStep);
  const [config, setConfig] = useState<RepoConfig>(initial.config);
  const [nxScope, setNxScope] = useState<string>(initial.nxScope);
  const [completedByStep, setCompletedByStep] = useState<CompletedMap>({
    1: initial.completedStepIds,
    2: initial.passo2CompletedIds,
    3: initial.passo3CompletedIds,
    4: initial.passo4CompletedIds,
    5: initial.passo5CompletedIds,
    6: initial.passo6CompletedIds,
    7: initial.passo7CompletedIds,
    8: initial.passo8CompletedIds,
  });

  // Persistenza automatica nel browser (chiave retrocompatibile in LocalWorkspaceStorage)
  useEffect(() => {
    workspaceStorage.save({
      config,
      nxScope,
      activeStep,
      completedStepIds: completedByStep[1],
      passo2CompletedIds: completedByStep[2],
      passo3CompletedIds: completedByStep[3],
      passo4CompletedIds: completedByStep[4],
      passo5CompletedIds: completedByStep[5],
      passo6CompletedIds: completedByStep[6],
      passo7CompletedIds: completedByStep[7],
      passo8CompletedIds: completedByStep[8],
    });
  }, [config, nxScope, activeStep, completedByStep]);

  // Valori derivati dal dominio puro (`src/domain/*`)
  const normalizedSlug = useMemo(() => sanitizeSlug(config.repoSlug), [config.repoSlug]);
  const normalizedScope = useMemo(() => sanitizeNxScope(nxScope), [nxScope]);
  const promptMarkdown = useMemo(() => buildMasterPromptMarkdown(config), [config]);
  const readmeMarkdown = useMemo(() => buildReadmeMarkdown(config), [config]);

  const gitSteps = useMemo(() => buildGitSteps(config), [config]);
  const passo2Steps = useMemo(
    () => buildPasso2Steps(normalizedScope, normalizedSlug),
    [normalizedScope, normalizedSlug],
  );
  const passo3Steps = useMemo(
    () => buildPasso3Steps(normalizedScope, normalizedSlug),
    [normalizedScope, normalizedSlug],
  );
  const passo4Steps = useMemo(
    () => buildPasso4Steps(normalizedScope, normalizedSlug),
    [normalizedScope, normalizedSlug],
  );
  const passo5Steps = useMemo(
    () => buildPasso5Steps(normalizedScope, normalizedSlug),
    [normalizedScope, normalizedSlug],
  );
  const passo6Steps = useMemo(
    () => buildPasso6Steps(normalizedScope, normalizedSlug),
    [normalizedScope, normalizedSlug],
  );
  const passo7Steps = useMemo(
    () => buildPasso7Steps(normalizedScope, normalizedSlug),
    [normalizedScope, normalizedSlug],
  );
  const passo8Steps = useMemo(() => buildPasso8Steps(normalizedSlug), [normalizedSlug]);

  const progressByStep = useMemo(
    () => ({
      1: calculateStepCompletion(completedByStep[1], gitSteps),
      2: calculatePasso2Progress(completedByStep[2], passo2Steps),
      3: calculatePasso3Progress(completedByStep[3], passo3Steps),
      4: calculatePasso4Progress(completedByStep[4], passo4Steps),
      5: calculatePasso5Progress(completedByStep[5], passo5Steps),
      6: calculatePasso6Progress(completedByStep[6], passo6Steps),
      7: calculatePasso7Progress(completedByStep[7], passo7Steps),
      8: calculatePasso8Progress(completedByStep[8], passo8Steps),
    }),
    [
      completedByStep,
      gitSteps,
      passo2Steps,
      passo3Steps,
      passo4Steps,
      passo5Steps,
      passo6Steps,
      passo7Steps,
      passo8Steps,
    ],
  );

  const activeProgress = progressByStep[activeStep];

  const toggleStepItem = (step: ActiveStep, stepId: string) => {
    setCompletedByStep((prev) => {
      const list = prev[step];
      const nextList = list.includes(stepId)
        ? list.filter((id) => id !== stepId)
        : [...list, stepId];
      return {...prev, [step]: nextList};
    });
  };

  const handleResetStep1 = () => {
    setConfig(DEFAULT_REPO_CONFIG);
    setCompletedByStep((prev) => ({...prev, 1: []}));
  };

  const handlePrimaryDownload = () => {
    switch (activeStep) {
      case 8: {
        const file = buildVercelArtifactCode(
          {...DEFAULT_VERCEL_SPEC, artifactKind: 'vercel-json'},
          normalizedScope,
          normalizedSlug,
        );
        downloadTextFile('vercel.json', file.code);
        return;
      }
      case 7: {
        const file = buildRxjsArtifactCode(
          {...DEFAULT_RXJS_SPEC, artifactKind: 'to-observable-search'},
          normalizedScope,
        );
        downloadTextFile('catalog-search.store.ts', file.code);
        return;
      }
      case 6: {
        const file = buildZodMockArtifactCode(
          {...DEFAULT_ZOD_MOCK_SPEC, artifactKind: 'zod-schema'},
          normalizedScope,
        );
        downloadTextFile('lesson.schema.ts', file.code);
        return;
      }
      case 5: {
        const file = buildSupabaseArtifactCode(
          {...DEFAULT_SUPABASE_SPEC, artifactKind: 'env-template'},
          normalizedScope,
        );
        downloadTextFile('.env.example', file.code);
        return;
      }
      case 4: {
        const file = buildNestArtifactCode(
          {...DEFAULT_NEST_CLI_SPEC, artifactKind: 'domain-port'},
          normalizedScope,
        );
        downloadTextFile('lesson.port.ts', file.code);
        return;
      }
      case 3: {
        const file = buildAngularArtifactCode(
          {...DEFAULT_ANGULAR_CLI_SPEC, artifactKind: 'zoneless-config'},
          normalizedScope,
        );
        downloadTextFile('app.config.ts', file.code);
        return;
      }
      case 2:
        downloadTextFile('tsconfig.base.json', buildTsConfigBase(normalizedScope));
        return;
      case 1:
        downloadTextFile('PROMPT.md', promptMarkdown);
    }
  };

  const handleSecondaryDownload = () => {
    switch (activeStep) {
      case 8:
        downloadFiles([
          {
            filename: 'vercel.json',
            content: buildVercelArtifactCode(
              {...DEFAULT_VERCEL_SPEC, artifactKind: 'vercel-json'},
              normalizedScope,
              normalizedSlug,
            ).code,
          },
          {
            filename: 'ci.yml',
            content: buildVercelArtifactCode(
              {...DEFAULT_VERCEL_SPEC, artifactKind: 'github-ci'},
              normalizedScope,
              normalizedSlug,
            ).code,
          },
        ]);
        return;
      case 7:
        downloadFiles([
          {
            filename: 'catalog-search.store.ts',
            content: buildRxjsArtifactCode(
              {...DEFAULT_RXJS_SPEC, artifactKind: 'to-observable-search'},
              normalizedScope,
            ).code,
          },
          {
            filename: 'catalog-search.store.spec.ts',
            content: buildRxjsArtifactCode(
              {...DEFAULT_RXJS_SPEC, artifactKind: 'marble-unit-test'},
              normalizedScope,
            ).code,
          },
        ]);
        return;
      case 6:
        downloadFiles([
          {
            filename: 'lesson.schema.ts',
            content: buildZodMockArtifactCode(
              {...DEFAULT_ZOD_MOCK_SPEC, artifactKind: 'zod-schema'},
              normalizedScope,
            ).code,
          },
          {
            filename: 'zod-mock-lesson.repository.ts',
            content: buildZodMockArtifactCode(
              {...DEFAULT_ZOD_MOCK_SPEC, artifactKind: 'mock-repository'},
              normalizedScope,
            ).code,
          },
        ]);
        return;
      case 5:
        downloadFiles([
          {
            filename: '.env.example',
            content: buildSupabaseArtifactCode(
              {...DEFAULT_SUPABASE_SPEC, artifactKind: 'env-template'},
              normalizedScope,
            ).code,
          },
          {
            filename: '20250101000000_init_learning_schema.sql',
            content: buildSupabaseArtifactCode(
              {...DEFAULT_SUPABASE_SPEC, artifactKind: 'sql-migration'},
              normalizedScope,
            ).code,
          },
        ]);
        return;
      case 4:
        downloadFiles([
          {
            filename: 'lesson.port.ts',
            content: buildNestArtifactCode(
              {...DEFAULT_NEST_CLI_SPEC, artifactKind: 'domain-port'},
              normalizedScope,
            ).code,
          },
          {
            filename: 'lesson.controller.ts',
            content: buildNestArtifactCode(
              {...DEFAULT_NEST_CLI_SPEC, artifactKind: 'nest-controller'},
              normalizedScope,
            ).code,
          },
        ]);
        return;
      case 3:
        downloadFiles([
          {
            filename: 'app.config.ts',
            content: buildAngularArtifactCode(
              {...DEFAULT_ANGULAR_CLI_SPEC, artifactKind: 'zoneless-config'},
              normalizedScope,
            ).code,
          },
          {
            filename: 'styles.scss',
            content: buildAngularArtifactCode(
              {...DEFAULT_ANGULAR_CLI_SPEC, artifactKind: 'material-theme'},
              normalizedScope,
            ).code,
          },
        ]);
        return;
      case 2:
        downloadFiles([
          {filename: 'nx.json', content: buildNxJson()},
          {filename: 'tsconfig.base.json', content: buildTsConfigBase(normalizedScope)},
          {filename: 'eslint.config.mjs', content: buildEslintBoundariesConfig()},
        ]);
        return;
      case 1:
        downloadFiles([
          {filename: 'PROMPT.md', content: promptMarkdown},
          {filename: 'README.md', content: readmeMarkdown},
        ]);
    }
  };

  const renderStepWorkspace = () => {
    switch (activeStep) {
      case 8:
        return (
          <Passo8VercelAiStudio
            nxScope={nxScope}
            repoSlug={normalizedSlug}
            steps={passo8Steps}
            completedStepIds={completedByStep[8]}
            percentage={progressByStep[8].percentage}
            allDone={progressByStep[8].allDone}
            onToggleStep={(id) => toggleStepItem(8, id)}
          />
        );
      case 7:
        return (
          <Passo7RxjsStudio
            nxScope={nxScope}
            repoSlug={normalizedSlug}
            steps={passo7Steps}
            completedStepIds={completedByStep[7]}
            percentage={progressByStep[7].percentage}
            allDone={progressByStep[7].allDone}
            onToggleStep={(id) => toggleStepItem(7, id)}
          />
        );
      case 6:
        return (
          <Passo6ZodMockStudio
            nxScope={nxScope}
            repoSlug={normalizedSlug}
            steps={passo6Steps}
            completedStepIds={completedByStep[6]}
            percentage={progressByStep[6].percentage}
            allDone={progressByStep[6].allDone}
            onToggleStep={(id) => toggleStepItem(6, id)}
          />
        );
      case 5:
        return (
          <Passo5SupabaseStudio
            nxScope={nxScope}
            repoSlug={normalizedSlug}
            steps={passo5Steps}
            completedStepIds={completedByStep[5]}
            percentage={progressByStep[5].percentage}
            allDone={progressByStep[5].allDone}
            onToggleStep={(id) => toggleStepItem(5, id)}
          />
        );
      case 4:
        return (
          <Passo4NestStudio
            nxScope={nxScope}
            repoSlug={normalizedSlug}
            steps={passo4Steps}
            completedStepIds={completedByStep[4]}
            percentage={progressByStep[4].percentage}
            allDone={progressByStep[4].allDone}
            onToggleStep={(id) => toggleStepItem(4, id)}
          />
        );
      case 3:
        return (
          <Passo3AngularStudio
            nxScope={nxScope}
            repoSlug={normalizedSlug}
            steps={passo3Steps}
            completedStepIds={completedByStep[3]}
            percentage={progressByStep[3].percentage}
            allDone={progressByStep[3].allDone}
            onToggleStep={(id) => toggleStepItem(3, id)}
          />
        );
      case 2:
        return (
          <Passo2NxStudio
            nxScope={nxScope}
            repoSlug={normalizedSlug}
            steps={passo2Steps}
            completedStepIds={completedByStep[2]}
            percentage={progressByStep[2].percentage}
            allDone={progressByStep[2].allDone}
            onNxScopeChange={setNxScope}
            onToggleStep={(id) => toggleStepItem(2, id)}
          />
        );
      case 1:
        return (
          <>
            <RepoFilesStudio
              config={config}
              promptMarkdown={promptMarkdown}
              readmeMarkdown={readmeMarkdown}
              onConfigChange={setConfig}
              onReset={handleResetStep1}
            />
            <GitStepChecklist
              steps={gitSteps}
              completedStepIds={completedByStep[1]}
              percentage={progressByStep[1].percentage}
              allDone={progressByStep[1].allDone}
              onToggleStep={(id) => toggleStepItem(1, id)}
            />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar
        activeStep={activeStep}
        onSelectStep={setActiveStep}
        onPrimaryDownload={handlePrimaryDownload}
      />

      <main>
        <HeroSection
          activeStep={activeStep}
          targetRepoLabel={`${config.githubUsername}/${normalizedSlug}`}
          onSelectStep={setActiveStep}
          completedCount={activeProgress.completedCount}
          totalCount={activeProgress.totalCount}
          percentage={activeProgress.percentage}
          onSecondaryDownload={handleSecondaryDownload}
        />

        <div id="workspace-passo" className="scroll-mt-20">
          {renderStepWorkspace()}
        </div>

        <DocsArchitectureHub />

        <OfficialSourcesDirectory />

        <AiArchitectAssistant promptMarkdown={promptMarkdown} />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <p>
            ArchStack Studio · Palestra: alai-arpas/alai-ang-type-nest · Target Monorepo:{' '}
            {config.githubUsername}/{normalizedSlug} · Passo {activeStep} di 8
          </p>
          <p>Fonti ufficiali verificate · DDD &amp; Clean Architecture</p>
        </div>
      </footer>
    </div>
  );
}
