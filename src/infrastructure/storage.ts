import {DEFAULT_REPO_CONFIG, type RepoConfig} from '../domain/repoBlueprint';

const STORAGE_KEY = 'archstack_workspace_state_v3';

export interface PersistedWorkspaceState {
  config: RepoConfig;
  completedStepIds: string[];
  nxScope: string;
  passo2CompletedIds: string[];
  activeStep: 1 | 2;
}

const DEFAULT_WORKSPACE_STATE: PersistedWorkspaceState = {
  config: DEFAULT_REPO_CONFIG,
  completedStepIds: ['step-1-save-push'],
  nxScope: 'alai',
  passo2CompletedIds: [],
  activeStep: 2,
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
      return {
        config: {
          ...DEFAULT_REPO_CONFIG,
          ...(parsed.config ?? {}),
        },
        completedStepIds: Array.isArray(parsed.completedStepIds)
          ? parsed.completedStepIds.filter((id): id is string => typeof id === 'string')
          : DEFAULT_WORKSPACE_STATE.completedStepIds,
        nxScope: typeof parsed.nxScope === 'string' && parsed.nxScope.trim() ? parsed.nxScope : 'alai',
        passo2CompletedIds: Array.isArray(parsed.passo2CompletedIds)
          ? parsed.passo2CompletedIds.filter((id): id is string => typeof id === 'string')
          : [],
        activeStep: parsed.activeStep === 1 ? 1 : 2,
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

