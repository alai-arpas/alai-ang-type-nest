import {useEffect, useMemo, useState} from 'react';
import {
  DEFAULT_REPO_CONFIG,
  type RepoConfig,
  buildGitSteps,
  buildMasterPromptMarkdown,
  buildReadmeMarkdown,
  calculateStepCompletion,
} from './domain/repoBlueprint';
import {downloadTextFile} from './infrastructure/architectClient';
import {step1Storage} from './infrastructure/storage';
import {AiArchitectAssistant} from './presentation/components/AiArchitectAssistant';
import {GitStepChecklist} from './presentation/components/GitStepChecklist';
import {HeroSection} from './presentation/components/HeroSection';
import {OfficialSourcesDirectory} from './presentation/components/OfficialSourcesDirectory';
import {RepoFilesStudio} from './presentation/components/RepoFilesStudio';
import {TopBar} from './presentation/components/TopBar';

export default function App() {
  const [config, setConfig] = useState<RepoConfig>(() => step1Storage.load().config);
  const [completedStepIds, setCompletedStepIds] = useState<string[]>(
    () => step1Storage.load().completedStepIds,
  );

  useEffect(() => {
    step1Storage.save({config, completedStepIds});
  }, [config, completedStepIds]);

  const promptMarkdown = useMemo(() => buildMasterPromptMarkdown(config), [config]);
  const readmeMarkdown = useMemo(() => buildReadmeMarkdown(config), [config]);
  const gitSteps = useMemo(() => buildGitSteps(config), [config]);
  const progress = useMemo(
    () => calculateStepCompletion(completedStepIds, gitSteps),
    [completedStepIds, gitSteps],
  );

  const handleToggleStep = (stepId: string) => {
    setCompletedStepIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  };

  const handleReset = () => {
    step1Storage.reset();
    setConfig(DEFAULT_REPO_CONFIG);
    setCompletedStepIds([]);
  };

  const handleDownloadPrompt = () => {
    downloadTextFile('PROMPT.md', promptMarkdown);
  };

  const handleDownloadBoth = () => {
    downloadTextFile('PROMPT.md', promptMarkdown);
    window.setTimeout(() => {
      downloadTextFile('README.md', readmeMarkdown);
    }, 150);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar onDownloadPrompt={handleDownloadPrompt} />

      <main>
        <HeroSection
          completedCount={progress.completedCount}
          totalCount={progress.totalCount}
          percentage={progress.percentage}
          onDownloadBoth={handleDownloadBoth}
        />

        <RepoFilesStudio
          config={config}
          promptMarkdown={promptMarkdown}
          readmeMarkdown={readmeMarkdown}
          onConfigChange={setConfig}
          onReset={handleReset}
        />

        <GitStepChecklist
          steps={gitSteps}
          completedStepIds={completedStepIds}
          percentage={progress.percentage}
          allDone={progress.allDone}
          onToggleStep={handleToggleStep}
        />

        <OfficialSourcesDirectory />

        <AiArchitectAssistant promptMarkdown={promptMarkdown} />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-6 py-8 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>ArchStack Studio · Passo 1: Repository Base (PROMPT.md + README.md)</p>
          <p>Fonti ufficiali verificate · DDD &amp; Clean Architecture</p>
        </div>
      </footer>
    </div>
  );
}
