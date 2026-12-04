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
  DEFAULT_SUPABASE_SPEC,
  buildPasso5Steps,
  buildSupabaseArtifactCode,
  calculatePasso5Progress,
} from './domain/supabaseStudio';
import {
  DEFAULT_RXJS_SPEC,
  buildPasso7Steps,
  buildRxjsArtifactCode,
  calculatePasso7Progress,
} from './domain/rxjsInteropStudio';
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

export default function App() {
  const initial = useMemo(() => workspaceStorage.load(), []);

  const [activeStep, setActiveStep] = useState<ActiveStep>(initial.activeStep);
  const [config, setConfig] = useState<RepoConfig>(initial.config);
  const [completedStepIds, setCompletedStepIds] = useState<string[]>(initial.completedStepIds);
  const [nxScope, setNxScope] = useState<string>(initial.nxScope);
  const [passo2CompletedIds, setPasso2CompletedIds] = useState<string[]>(
    initial.passo2CompletedIds,
  );
  const [passo3CompletedIds, setPasso3CompletedIds] = useState<string[]>(
    initial.passo3CompletedIds,
  );
  const [passo4CompletedIds, setPasso4CompletedIds] = useState<string[]>(
    initial.passo4CompletedIds,
  );
  const [passo5CompletedIds, setPasso5CompletedIds] = useState<string[]>(
    initial.passo5CompletedIds,
  );
  const [passo6CompletedIds, setPasso6CompletedIds] = useState<string[]>(
    initial.passo6CompletedIds,
  );
  const [passo7CompletedIds, setPasso7CompletedIds] = useState<string[]>(
    initial.passo7CompletedIds,
  );
  const [passo8CompletedIds, setPasso8CompletedIds] = useState<string[]>(
    initial.passo8CompletedIds,
  );

  useEffect(() => {
    workspaceStorage.save({
      config,
      completedStepIds,
      nxScope,
      passo2CompletedIds,
      passo3CompletedIds,
      passo4CompletedIds,
      passo5CompletedIds,
      passo6CompletedIds,
      passo7CompletedIds,
      passo8CompletedIds,
      activeStep,
    });
  }, [
    config,
    completedStepIds,
    nxScope,
    passo2CompletedIds,
    passo3CompletedIds,
    passo4CompletedIds,
    passo5CompletedIds,
    passo6CompletedIds,
    passo7CompletedIds,
    passo8CompletedIds,
    activeStep,
  ]);

  const promptMarkdown = useMemo(() => buildMasterPromptMarkdown(config), [config]);
  const readmeMarkdown = useMemo(() => buildReadmeMarkdown(config), [config]);
  const gitSteps = useMemo(() => buildGitSteps(config), [config]);
  const step1Progress = useMemo(
    () => calculateStepCompletion(completedStepIds, gitSteps),
    [completedStepIds, gitSteps],
  );

  const normalizedSlug = useMemo(() => sanitizeSlug(config.repoSlug), [config.repoSlug]);
  const normalizedScope = useMemo(() => sanitizeNxScope(nxScope), [nxScope]);
  const passo2Steps = useMemo(
    () => buildPasso2Steps(normalizedScope, normalizedSlug),
    [normalizedScope, normalizedSlug],
  );
  const step2Progress = useMemo(
    () => calculatePasso2Progress(passo2CompletedIds, passo2Steps),
    [passo2CompletedIds, passo2Steps],
  );

  const passo3Steps = useMemo(
    () => buildPasso3Steps(normalizedScope, normalizedSlug),
    [normalizedScope, normalizedSlug],
  );
  const step3Progress = useMemo(
    () => calculatePasso3Progress(passo3CompletedIds, passo3Steps),
    [passo3CompletedIds, passo3Steps],
  );

  const passo4Steps = useMemo(
    () => buildPasso4Steps(normalizedScope, normalizedSlug),
    [normalizedScope, normalizedSlug],
  );
  const step4Progress = useMemo(
    () => calculatePasso4Progress(passo4CompletedIds, passo4Steps),
    [passo4CompletedIds, passo4Steps],
  );

  const passo5Steps = useMemo(
    () => buildPasso5Steps(normalizedScope, normalizedSlug),
    [normalizedScope, normalizedSlug],
  );
  const step5Progress = useMemo(
    () => calculatePasso5Progress(passo5CompletedIds, passo5Steps),
    [passo5CompletedIds, passo5Steps],
  );

  const passo6Steps = useMemo(
    () => buildPasso6Steps(normalizedScope, normalizedSlug),
    [normalizedScope, normalizedSlug],
  );
  const step6Progress = useMemo(
    () => calculatePasso6Progress(passo6CompletedIds, passo6Steps),
    [passo6CompletedIds, passo6Steps],
  );

  const passo7Steps = useMemo(
    () => buildPasso7Steps(normalizedScope, normalizedSlug),
    [normalizedScope, normalizedSlug],
  );
  const step7Progress = useMemo(
    () => calculatePasso7Progress(passo7CompletedIds, passo7Steps),
    [passo7CompletedIds, passo7Steps],
  );

  const passo8Steps = useMemo(() => buildPasso8Steps(normalizedSlug), [normalizedSlug]);
  const step8Progress = useMemo(
    () => calculatePasso8Progress(passo8CompletedIds, passo8Steps),
    [passo8CompletedIds, passo8Steps],
  );

  const activeProgress =
    activeStep === 8
      ? step8Progress
      : activeStep === 7
        ? step7Progress
        : activeStep === 6
          ? step6Progress
          : activeStep === 5
            ? step5Progress
            : activeStep === 4
              ? step4Progress
              : activeStep === 3
                ? step3Progress
                : activeStep === 2
                  ? step2Progress
                  : step1Progress;

  const handleToggleStep1 = (stepId: string) => {
    setCompletedStepIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  };

  const handleToggleStep2 = (stepId: string) => {
    setPasso2CompletedIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  };

  const handleToggleStep3 = (stepId: string) => {
    setPasso3CompletedIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  };

  const handleToggleStep4 = (stepId: string) => {
    setPasso4CompletedIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  };

  const handleToggleStep5 = (stepId: string) => {
    setPasso5CompletedIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  };

  const handleToggleStep6 = (stepId: string) => {
    setPasso6CompletedIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  };

  const handleToggleStep7 = (stepId: string) => {
    setPasso7CompletedIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  };

  const handleToggleStep8 = (stepId: string) => {
    setPasso8CompletedIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  };

  const handleResetStep1 = () => {
    setConfig(DEFAULT_REPO_CONFIG);
    setCompletedStepIds([]);
  };

  const handlePrimaryDownload = () => {
    if (activeStep === 8) {
      const vercelJson = buildVercelArtifactCode(
        {...DEFAULT_VERCEL_SPEC, artifactKind: 'vercel-json'},
        normalizedScope,
        normalizedSlug,
      );
      downloadTextFile('vercel.json', vercelJson.code);
      return;
    }
    if (activeStep === 7) {
      const storeFile = buildRxjsArtifactCode(
        {...DEFAULT_RXJS_SPEC, artifactKind: 'to-observable-search'},
        normalizedScope,
      );
      downloadTextFile('catalog-search.store.ts', storeFile.code);
      return;
    }
    if (activeStep === 6) {
      const schemaFile = buildZodMockArtifactCode(
        {...DEFAULT_ZOD_MOCK_SPEC, artifactKind: 'zod-schema'},
        normalizedScope,
      );
      downloadTextFile('lesson.schema.ts', schemaFile.code);
      return;
    }
    if (activeStep === 5) {
      const envTpl = buildSupabaseArtifactCode(
        {...DEFAULT_SUPABASE_SPEC, artifactKind: 'env-template'},
        normalizedScope,
      );
      downloadTextFile('.env.example', envTpl.code);
      return;
    }
    if (activeStep === 4) {
      const domainPort = buildNestArtifactCode(
        {...DEFAULT_NEST_CLI_SPEC, artifactKind: 'domain-port'},
        normalizedScope,
      );
      downloadTextFile('lesson.port.ts', domainPort.code);
      return;
    }
    if (activeStep === 3) {
      const appConfig = buildAngularArtifactCode(
        {...DEFAULT_ANGULAR_CLI_SPEC, artifactKind: 'zoneless-config'},
        normalizedScope,
      );
      downloadTextFile('app.config.ts', appConfig.code);
      return;
    }
    if (activeStep === 2) {
      downloadTextFile('tsconfig.base.json', buildTsConfigBase(normalizedScope));
      return;
    }
    downloadTextFile('PROMPT.md', promptMarkdown);
  };

  const handleSecondaryDownload = () => {
    if (activeStep === 8) {
      const vercelJson = buildVercelArtifactCode(
        {...DEFAULT_VERCEL_SPEC, artifactKind: 'vercel-json'},
        normalizedScope,
        normalizedSlug,
      );
      const ciYaml = buildVercelArtifactCode(
        {...DEFAULT_VERCEL_SPEC, artifactKind: 'github-ci'},
        normalizedScope,
        normalizedSlug,
      );
      downloadTextFile('vercel.json', vercelJson.code);
      window.setTimeout(() => {
        downloadTextFile('ci.yml', ciYaml.code);
      }, 150);
      return;
    }

    if (activeStep === 7) {
      const storeFile = buildRxjsArtifactCode(
        {...DEFAULT_RXJS_SPEC, artifactKind: 'to-observable-search'},
        normalizedScope,
      );
      const marbleFile = buildRxjsArtifactCode(
        {...DEFAULT_RXJS_SPEC, artifactKind: 'marble-unit-test'},
        normalizedScope,
      );
      downloadTextFile('catalog-search.store.ts', storeFile.code);
      window.setTimeout(() => {
        downloadTextFile('catalog-search.store.spec.ts', marbleFile.code);
      }, 150);
      return;
    }

    if (activeStep === 6) {
      const schemaFile = buildZodMockArtifactCode(
        {...DEFAULT_ZOD_MOCK_SPEC, artifactKind: 'zod-schema'},
        normalizedScope,
      );
      const mockRepoFile = buildZodMockArtifactCode(
        {...DEFAULT_ZOD_MOCK_SPEC, artifactKind: 'mock-repository'},
        normalizedScope,
      );
      downloadTextFile('lesson.schema.ts', schemaFile.code);
      window.setTimeout(() => {
        downloadTextFile('zod-mock-lesson.repository.ts', mockRepoFile.code);
      }, 150);
      return;
    }

    if (activeStep === 5) {
      const envTpl = buildSupabaseArtifactCode(
        {...DEFAULT_SUPABASE_SPEC, artifactKind: 'env-template'},
        normalizedScope,
      );
      const sqlMig = buildSupabaseArtifactCode(
        {...DEFAULT_SUPABASE_SPEC, artifactKind: 'sql-migration'},
        normalizedScope,
      );
      downloadTextFile('.env.example', envTpl.code);
      window.setTimeout(() => {
        downloadTextFile('20250101000000_init_learning_schema.sql', sqlMig.code);
      }, 150);
      return;
    }

    if (activeStep === 4) {
      const domainPort = buildNestArtifactCode(
        {...DEFAULT_NEST_CLI_SPEC, artifactKind: 'domain-port'},
        normalizedScope,
      );
      const controller = buildNestArtifactCode(
        {...DEFAULT_NEST_CLI_SPEC, artifactKind: 'nest-controller'},
        normalizedScope,
      );
      downloadTextFile('lesson.port.ts', domainPort.code);
      window.setTimeout(() => {
        downloadTextFile('lesson.controller.ts', controller.code);
      }, 150);
      return;
    }

    if (activeStep === 3) {
      const appConfig = buildAngularArtifactCode(
        {...DEFAULT_ANGULAR_CLI_SPEC, artifactKind: 'zoneless-config'},
        normalizedScope,
      );
      const materialTheme = buildAngularArtifactCode(
        {...DEFAULT_ANGULAR_CLI_SPEC, artifactKind: 'material-theme'},
        normalizedScope,
      );
      downloadTextFile('app.config.ts', appConfig.code);
      window.setTimeout(() => {
        downloadTextFile('styles.scss', materialTheme.code);
      }, 150);
      return;
    }

    if (activeStep === 2) {
      downloadTextFile('nx.json', buildNxJson());
      window.setTimeout(() => {
        downloadTextFile('tsconfig.base.json', buildTsConfigBase(normalizedScope));
      }, 150);
      window.setTimeout(() => {
        downloadTextFile('eslint.config.mjs', buildEslintBoundariesConfig());
      }, 300);
      return;
    }

    downloadTextFile('PROMPT.md', promptMarkdown);
    window.setTimeout(() => {
      downloadTextFile('README.md', readmeMarkdown);
    }, 150);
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
          onSelectStep={setActiveStep}
          completedCount={activeProgress.completedCount}
          totalCount={activeProgress.totalCount}
          percentage={activeProgress.percentage}
          onSecondaryDownload={handleSecondaryDownload}
        />

        <div id="workspace-passo" className="scroll-mt-20">
          {activeStep === 8 ? (
            <Passo8VercelAiStudio
              nxScope={nxScope}
              repoSlug={normalizedSlug}
              steps={passo8Steps}
              completedStepIds={passo8CompletedIds}
              percentage={step8Progress.percentage}
              allDone={step8Progress.allDone}
              onToggleStep={handleToggleStep8}
            />
          ) : activeStep === 7 ? (
            <Passo7RxjsStudio
              nxScope={nxScope}
              repoSlug={normalizedSlug}
              steps={passo7Steps}
              completedStepIds={passo7CompletedIds}
              percentage={step7Progress.percentage}
              allDone={step7Progress.allDone}
              onToggleStep={handleToggleStep7}
            />
          ) : activeStep === 6 ? (
            <Passo6ZodMockStudio
              nxScope={nxScope}
              repoSlug={normalizedSlug}
              steps={passo6Steps}
              completedStepIds={passo6CompletedIds}
              percentage={step6Progress.percentage}
              allDone={step6Progress.allDone}
              onToggleStep={handleToggleStep6}
            />
          ) : activeStep === 5 ? (
            <Passo5SupabaseStudio
              nxScope={nxScope}
              repoSlug={normalizedSlug}
              steps={passo5Steps}
              completedStepIds={passo5CompletedIds}
              percentage={step5Progress.percentage}
              allDone={step5Progress.allDone}
              onToggleStep={handleToggleStep5}
            />
          ) : activeStep === 4 ? (
            <Passo4NestStudio
              nxScope={nxScope}
              repoSlug={normalizedSlug}
              steps={passo4Steps}
              completedStepIds={passo4CompletedIds}
              percentage={step4Progress.percentage}
              allDone={step4Progress.allDone}
              onToggleStep={handleToggleStep4}
            />
          ) : activeStep === 3 ? (
            <Passo3AngularStudio
              nxScope={nxScope}
              repoSlug={normalizedSlug}
              steps={passo3Steps}
              completedStepIds={passo3CompletedIds}
              percentage={step3Progress.percentage}
              allDone={step3Progress.allDone}
              onToggleStep={handleToggleStep3}
            />
          ) : activeStep === 2 ? (
            <Passo2NxStudio
              nxScope={nxScope}
              repoSlug={normalizedSlug}
              steps={passo2Steps}
              completedStepIds={passo2CompletedIds}
              percentage={step2Progress.percentage}
              allDone={step2Progress.allDone}
              onNxScopeChange={setNxScope}
              onToggleStep={handleToggleStep2}
            />
          ) : (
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
                completedStepIds={completedStepIds}
                percentage={step1Progress.percentage}
                allDone={step1Progress.allDone}
                onToggleStep={handleToggleStep1}
              />
            </>
          )}
        </div>

        <DocsArchitectureHub />

        <OfficialSourcesDirectory />

        <AiArchitectAssistant promptMarkdown={promptMarkdown} />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <p>
            ArchStack Studio · Repository {config.githubUsername}/{normalizedSlug} · Passo{' '}
            {activeStep} di 8
          </p>
          <p>Fonti ufficiali verificate · DDD &amp; Clean Architecture</p>
        </div>
      </footer>
    </div>
  );
}
