import {useEffect, useMemo, useState} from 'react';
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
import {downloadTextFile} from './infrastructure/architectClient';
import {workspaceStorage} from './infrastructure/storage';
import {AiArchitectAssistant} from './presentation/components/AiArchitectAssistant';
import {GitStepChecklist} from './presentation/components/GitStepChecklist';
import {HeroSection} from './presentation/components/HeroSection';
import {OfficialSourcesDirectory} from './presentation/components/OfficialSourcesDirectory';
import {Passo2NxStudio} from './presentation/components/Passo2NxStudio';
import {RepoFilesStudio} from './presentation/components/RepoFilesStudio';
import {TopBar} from './presentation/components/TopBar';

export default function App() {
  const initial = useMemo(() => workspaceStorage.load(), []);

  const [activeStep, setActiveStep] = useState<1 | 2>(initial.activeStep);
  const [config, setConfig] = useState<RepoConfig>(initial.config);
  const [completedStepIds, setCompletedStepIds] = useState<string[]>(initial.completedStepIds);
  const [nxScope, setNxScope] = useState<string>(initial.nxScope);
  const [passo2CompletedIds, setPasso2CompletedIds] = useState<string[]>(
    initial.passo2CompletedIds,
  );

  useEffect(() => {
    workspaceStorage.save({
      config,
      completedStepIds,
      nxScope,
      passo2CompletedIds,
      activeStep,
    });
  }, [config, completedStepIds, nxScope, passo2CompletedIds, activeStep]);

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

  const activeProgress = activeStep === 2 ? step2Progress : step1Progress;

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

  const handleResetStep1 = () => {
    setConfig(DEFAULT_REPO_CONFIG);
    setCompletedStepIds([]);
  };

  const handlePrimaryDownload = () => {
    if (activeStep === 2) {
      downloadTextFile('tsconfig.base.json', buildTsConfigBase(normalizedScope));
      return;
    }
    downloadTextFile('PROMPT.md', promptMarkdown);
  };

  const handleSecondaryDownload = () => {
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
          {activeStep === 2 ? (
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

        <OfficialSourcesDirectory />

        <AiArchitectAssistant promptMarkdown={promptMarkdown} />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <p>
            ArchStack Studio · Repository {config.githubUsername}/{normalizedSlug} · Passo{' '}
            {activeStep} di 7
          </p>
          <p>Fonti ufficiali verificate · DDD &amp; Clean Architecture</p>
        </div>
      </footer>
    </div>
  );
}
