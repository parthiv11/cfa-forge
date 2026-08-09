import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { ProgressState } from '../types';
import {
  STORAGE_KEY,
  loadProgress,
  normalizeProgress,
  saveProgress,
  type SaveResult,
} from './progress';
import {
  activeBackend,
  fetchRemoteProgress,
  pickNewerProgress,
  pushRemoteProgress,
  readLocalRaw,
  type RemoteBackend,
  type SyncStatus,
} from './remoteSync';
import { isSupabaseConfigured } from './supabase';

type Ctx = {
  progress: ProgressState;
  refresh: () => void;
  setDark: (dark: boolean) => void;
  setProgress: (next: ProgressState) => SaveResult;
  saveError: string | null;
  clearSaveError: () => void;
  syncStatus: SyncStatus;
  syncUpdatedAt: string | null;
  syncBackend: RemoteBackend;
  syncNow: () => Promise<void>;
};

const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgressState] = useState<ProgressState>(() => loadProgress());
  const [saveError, setSaveError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncUpdatedAt, setSyncUpdatedAt] = useState<string | null>(null);
  const [syncBackend, setSyncBackend] = useState<RemoteBackend>(() => activeBackend());
  const pushTimer = useRef<number | null>(null);
  const hydrated = useRef(false);

  const queueRemotePush = useCallback((state: ProgressState) => {
    if (pushTimer.current) window.clearTimeout(pushTimer.current);
    setSyncStatus('syncing');
    pushTimer.current = window.setTimeout(() => {
      void (async () => {
        const result = await pushRemoteProgress(state);
        setSyncBackend(result.backend);
        if (result.ok) {
          setSyncStatus('synced');
          setSyncUpdatedAt(result.updatedAt || state.updatedAt);
          setSaveError(null);
        } else if (result.needsAuth) {
          setSyncStatus('error');
          setSaveError(result.error || 'Sign in required to sync to the database');
        } else if (!isSupabaseConfigured() && result.backend === 'disk') {
          setSyncStatus('local-only');
        } else {
          setSyncStatus('error');
          setSaveError(result.error || 'Database sync failed');
        }
      })();
    }, 350);
  }, []);

  const setProgress = useCallback(
    (next: ProgressState) => {
      const normalized = normalizeProgress({
        ...next,
        updatedAt: new Date().toISOString(),
      });
      const result = saveProgress(normalized);
      if (result.ok) {
        const saved = loadProgress();
        setProgressState(saved);
        setSaveError(null);
        queueRemotePush(saved);
      } else {
        setSaveError(result.error);
      }
      return result;
    },
    [queueRemotePush],
  );

  const refresh = useCallback(() => {
    setProgressState(loadProgress());
  }, []);

  const setDark = useCallback(
    (dark: boolean) => {
      setProgress({ ...loadProgress(), dark });
    },
    [setProgress],
  );

  const clearSaveError = useCallback(() => setSaveError(null), []);

  const syncNow = useCallback(async () => {
    setSyncStatus('syncing');
    const local = readLocalRaw() || loadProgress();
    const remote = await fetchRemoteProgress();
    setSyncBackend(remote.backend);
    if (!remote.ok) {
      if (remote.needsAuth) {
        setSyncStatus('error');
        setSaveError(remote.error || 'Sign in required to use the cloud database');
      } else if (!isSupabaseConfigured()) {
        setSyncStatus('local-only');
        setSaveError(null);
      } else {
        setSyncStatus('error');
        setSaveError(remote.error || 'Database unavailable');
      }
      return;
    }
    const chosen = pickNewerProgress(local, remote.progress) || local;
    const stamped = normalizeProgress({
      ...chosen,
      updatedAt: new Date().toISOString(),
    });
    saveProgress(stamped);
    setProgressState(stamped);
    const pushed = await pushRemoteProgress(stamped);
    setSyncBackend(pushed.backend);
    if (pushed.ok) {
      setSyncStatus('synced');
      setSyncUpdatedAt(pushed.updatedAt || stamped.updatedAt);
      setSaveError(null);
    } else {
      setSyncStatus('error');
      setSaveError(pushed.error || 'Cloud sync failed');
    }
  }, []);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    void (async () => {
      setSyncStatus('syncing');
      const remote = await fetchRemoteProgress();
      setSyncBackend(remote.backend);
      if (!remote.ok) {
        if (remote.needsAuth) {
          setSyncStatus('error');
        } else if (!isSupabaseConfigured()) {
          setSyncStatus('local-only');
        } else {
          setSyncStatus('error');
        }
        return;
      }
      setSyncUpdatedAt(remote.updatedAt);
      const local = readLocalRaw();
      const chosen = pickNewerProgress(local, remote.progress);
      if (chosen) {
        saveProgress(chosen);
        setProgressState(chosen);
        if (
          !remote.progress ||
          (chosen.updatedAt && chosen.updatedAt !== remote.progress.updatedAt)
        ) {
          await pushRemoteProgress(chosen);
        }
      } else {
        await pushRemoteProgress(loadProgress());
      }
      setSyncStatus('synced');
    })();
  }, [queueRemotePush]);

  useEffect(() => {
    document.documentElement.dataset.theme = progress.dark ? 'dark' : 'light';
  }, [progress.dark]);

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key !== STORAGE_KEY) return;
      setProgressState(loadProgress());
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        void syncNow();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [syncNow]);

  useEffect(
    () => () => {
      if (pushTimer.current) window.clearTimeout(pushTimer.current);
    },
    [],
  );

  const value = useMemo(
    () => ({
      progress,
      refresh,
      setDark,
      setProgress,
      saveError,
      clearSaveError,
      syncStatus,
      syncUpdatedAt,
      syncBackend,
      syncNow,
    }),
    [
      progress,
      refresh,
      setDark,
      setProgress,
      saveError,
      clearSaveError,
      syncStatus,
      syncUpdatedAt,
      syncBackend,
      syncNow,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider');
  return ctx;
}
