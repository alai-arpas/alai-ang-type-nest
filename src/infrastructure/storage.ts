/**
 * Layer: Infrastructure (Adapter di persistenza browser)
 *
 * Implementa `WorkspaceStoragePort` su `window.localStorage` per ricordare
 * passo attivo e checklist completate tra una sessione e l'altra senza database esterno.
 */
import {DEFAULT_REPO_CONFIG, type RepoConfig} from '../domain/repoBlueprint';

const STORAGE_KEY = 'archstack_workspace_state_v9';

export type ActiveStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface PersistedWorkspaceState {
  config: RepoConfig;
  completedStepIds: string[];
  nxScope: string;
  passo2CompletedIds: string[];
  passo3CompletedIds: string[];
  passo4CompletedIds: string[];
  passo5CompletedIds: string[];
  passo6CompletedIds: string[];
  passo7CompletedIds: string[];
  passo8CompletedIds: string[];
  activeStep: ActiveStep;
}

const DEFAULT_WORKSPACE_STATE: PersistedWorkspaceState = {
  config: DEFAULT_REPO_CONFIG,
  completedStepIds: ['step-1-save-push'],
  nxScope: 'alai',
  passo2CompletedIds: ['p2-step-1-nx-init', 'p2-step-2-ddd-libs', 'p2-step-3-strict-boundaries', 'p2-step-4-graph-commit'],
  passo3CompletedIds: ['p3-step-1-nx-angular', 'p3-step-2-material', 'p3-step-3-first-feature', 'p3-step-4-test-commit'],
  passo4CompletedIds: ['p4-step-1-nx-nest', 'p4-step-2-shared-domain', 'p4-step-3-di-validation', 'p4-step-4-test-commit'],
  passo5CompletedIds: ['p5-step-1-env-vars', 'p5-step-2-sql-migrations', 'p5-step-3-rls-policies', 'p5-step-4-repository-adapter'],
  passo6CompletedIds: ['p6-step-1-zod-schema', 'p6-step-2-mock-repo', 'p6-step-3-di-provider', 'p6-step-4-contract-tests'],
  passo7CompletedIds: ['p7-step-1-interop-store', 'p7-step-2-operators', 'p7-step-3-rx-resource', 'p7-step-4-marble-tests'],
  passo8CompletedIds: [],
  activeStep: 8,
};

export interface WorkspaceStoragePort {
  load(): PersistedWorkspaceState;
  save(state: PersistedWorkspaceState): void;
  reset(): void;
}

export class LocalWorkspaceStorage implements WorkspaceStoragePort {
  load(): PersistedWorkspaceState {
    if (typeof window === 'undefined') {
      return DEFAULT_WORKSPACE_STATE;
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return DEFAULT_WORKSPACE_STATE;
      }
      const parsed = JSON.parse(raw) as Partial<PersistedWorkspaceState>;
      const validStep: ActiveStep =
        parsed.activeStep === 1 ||
        parsed.activeStep === 2 ||
        parsed.activeStep === 3 ||
        parsed.activeStep === 4 ||
        parsed.activeStep === 5 ||
        parsed.activeStep === 6 ||
        parsed.activeStep === 7 ||
        parsed.activeStep === 8
          ? parsed.activeStep
          : 8;
      const mergedConfig: RepoConfig = {
        ...DEFAULT_REPO_CONFIG,
        ...(parsed.config ?? {}),
      };
      if (mergedConfig.repoSlug.trim() === 'alai-ang-type-nest') {
        mergedConfig.repoSlug = DEFAULT_REPO_CONFIG.repoSlug;
      }
      return {
        config: mergedConfig,
        completedStepIds: Array.isArray(parsed.completedStepIds)
          ? parsed.completedStepIds.filter((id): id is string => typeof id === 'string')
          : DEFAULT_WORKSPACE_STATE.completedStepIds,
        nxScope: typeof parsed.nxScope === 'string' && parsed.nxScope.trim() ? parsed.nxScope : 'alai',
        passo2CompletedIds: Array.isArray(parsed.passo2CompletedIds)
          ? parsed.passo2CompletedIds.filter((id): id is string => typeof id === 'string')
          : DEFAULT_WORKSPACE_STATE.passo2CompletedIds,
        passo3CompletedIds: Array.isArray(parsed.passo3CompletedIds)
          ? parsed.passo3CompletedIds.filter((id): id is string => typeof id === 'string')
          : DEFAULT_WORKSPACE_STATE.passo3CompletedIds,
        passo4CompletedIds: Array.isArray(parsed.passo4CompletedIds)
          ? parsed.passo4CompletedIds.filter((id): id is string => typeof id === 'string')
          : DEFAULT_WORKSPACE_STATE.passo4CompletedIds,
        passo5CompletedIds: Array.isArray(parsed.passo5CompletedIds)
          ? parsed.passo5CompletedIds.filter((id): id is string => typeof id === 'string')
          : DEFAULT_WORKSPACE_STATE.passo5CompletedIds,
        passo6CompletedIds: Array.isArray(parsed.passo6CompletedIds)
          ? parsed.passo6CompletedIds.filter((id): id is string => typeof id === 'string')
          : DEFAULT_WORKSPACE_STATE.passo6CompletedIds,
        passo7CompletedIds: Array.isArray(parsed.passo7CompletedIds)
          ? parsed.passo7CompletedIds.filter((id): id is string => typeof id === 'string')
          : DEFAULT_WORKSPACE_STATE.passo7CompletedIds,
        passo8CompletedIds: Array.isArray(parsed.passo8CompletedIds)
          ? parsed.passo8CompletedIds.filter((id): id is string => typeof id === 'string')
          : [],
        activeStep: validStep,
      };
    } catch {
      return DEFAULT_WORKSPACE_STATE;
    }
  }

  save(state: PersistedWorkspaceState): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  reset(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}

export const workspaceStorage = new LocalWorkspaceStorage();

