import {DEFAULT_REPO_CONFIG, type RepoConfig} from '../domain/repoBlueprint';

const STORAGE_KEY = 'archstack_step1_state_v1';

export interface PersistedStep1State {
  config: RepoConfig;
  completedStepIds: string[];
}

export interface Step1StoragePort {
  load(): PersistedStep1State;
  save(state: PersistedStep1State): void;
  reset(): void;
}

export class LocalStep1Storage implements Step1StoragePort {
  load(): PersistedStep1State {
    if (typeof window === 'undefined') {
      return {config: DEFAULT_REPO_CONFIG, completedStepIds: []};
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return {config: DEFAULT_REPO_CONFIG, completedStepIds: []};
      }
      const parsed = JSON.parse(raw) as Partial<PersistedStep1State>;
      return {
        config: {
          ...DEFAULT_REPO_CONFIG,
          ...(parsed.config ?? {}),
        },
        completedStepIds: Array.isArray(parsed.completedStepIds)
          ? parsed.completedStepIds.filter((id): id is string => typeof id === 'string')
          : [],
      };
    } catch {
      return {config: DEFAULT_REPO_CONFIG, completedStepIds: []};
    }
  }

  save(state: PersistedStep1State): void {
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

export const step1Storage = new LocalStep1Storage();
