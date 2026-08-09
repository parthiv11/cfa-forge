import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { BRAND } from '../brand';
import {
  clearTokens,
  getCfaLevel,
  getExamSlug,
  getStoredToken,
  isRmatomConfigured,
  setCfaLevel,
  setExamSlug,
  setTokens,
} from './config';
import * as api from './api';
import type {
  RmatomAnalyticsMe,
  RmatomDomainReadiness,
  RmatomMockStats,
  RmatomPracticeSubject,
  RmatomSubject,
  RmatomUser,
  RmatomVideo,
} from './types';

type LiveCtx = {
  brand: typeof BRAND;
  liveEnabled: boolean;
  connecting: boolean;
  user: RmatomUser | null;
  error: string | null;
  level: number;
  examSlug: string;
  subjects: RmatomSubject[];
  practiceSubjects: RmatomPracticeSubject[];
  mockStats: RmatomMockStats | null;
  subjectMockSubjects: { subjectName: string; totalMocks: number; totalQuestions: number }[];
  videos: RmatomVideo[];
  analytics: RmatomAnalyticsMe | null;
  domainReadiness: RmatomDomainReadiness[];
  flashcardSubjects: { subject: string; totalModules: number; totalCards: number }[];
  refresh: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signInWithToken: (token: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  setLevel: (n: number) => void;
  setExam: (slug: string) => void;
  api: typeof api;
};

const LiveDataContext = createContext<LiveCtx | null>(null);

export function LiveDataProvider({ children }: { children: ReactNode }) {
  const [liveEnabled, setLiveEnabled] = useState(() => isRmatomConfigured());
  const [connecting, setConnecting] = useState(false);
  const [user, setUser] = useState<RmatomUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevelState] = useState(getCfaLevel);
  const [examSlug, setExamState] = useState(getExamSlug);
  const [subjects, setSubjects] = useState<RmatomSubject[]>([]);
  const [practiceSubjects, setPracticeSubjects] = useState<RmatomPracticeSubject[]>([]);
  const [mockStats, setMockStats] = useState<RmatomMockStats | null>(null);
  const [subjectMockSubjects, setSubjectMockSubjects] = useState<
    { subjectName: string; totalMocks: number; totalQuestions: number }[]
  >([]);
  const [videos, setVideos] = useState<RmatomVideo[]>([]);
  const [analytics, setAnalytics] = useState<RmatomAnalyticsMe | null>(null);
  const [domainReadiness, setDomainReadiness] = useState<RmatomDomainReadiness[]>([]);
  const [flashcardSubjects, setFlashcardSubjects] = useState<
    { subject: string; totalModules: number; totalCards: number }[]
  >([]);

  const refresh = useCallback(async () => {
    const token = getStoredToken();
    setLiveEnabled(Boolean(token));
    if (!token) {
      setUser(null);
      setAnalytics(null);
      return;
    }
    setConnecting(true);
    setError(null);
    try {
      const [me, curSub, prac, mocks, smocks, vids, flash] = await Promise.all([
        api.fetchMe().catch(() => null),
        api.fetchCurriculumSubjects().catch(() => []),
        api.fetchPracticeSubjects().catch(() => []),
        api.fetchMockStats().catch(() => null),
        api.fetchSubjectMockSubjects().catch(() => []),
        api.fetchVideos(1, 50).then((r) => r.data).catch(() => []),
        api.fetchFlashcardSubjects().catch(() => []),
      ]);
      setUser(me);
      setSubjects(curSub || []);
      setPracticeSubjects(prac || []);
      setMockStats(mocks);
      setSubjectMockSubjects(smocks || []);
      setVideos(vids || []);
      setFlashcardSubjects(
        (flash || []).map((f) => ({
          subject: f.subject,
          totalModules: f.totalModules,
          totalCards: f.totalCards,
        })),
      );

      if (me) {
        const [an, dom] = await Promise.all([
          api.fetchAnalyticsMe().catch(() => null),
          api.fetchDomainReadiness().catch(() => []),
        ]);
        setAnalytics(an);
        setDomainReadiness(dom || []);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Cloud sync failed');
    } finally {
      setConnecting(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh, level, examSlug]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      try {
        await api.login(email, password);
        await refresh();
        return {};
      } catch (e) {
        return { error: e instanceof Error ? e.message : 'Sign-in failed' };
      }
    },
    [refresh],
  );

  const signInWithToken = useCallback(
    async (token: string) => {
      if (!token.trim()) return { error: 'Token required' };
      setTokens(token.trim());
      try {
        await api.fetchMe();
        await refresh();
        return {};
      } catch (e) {
        clearTokens();
        setLiveEnabled(false);
        return { error: e instanceof Error ? e.message : 'Invalid token' };
      }
    },
    [refresh],
  );

  const signOut = useCallback(async () => {
    await api.logout();
    setUser(null);
    setAnalytics(null);
    setLiveEnabled(false);
  }, []);

  const setLevel = useCallback((n: number) => {
    setCfaLevel(n);
    setLevelState(n);
  }, []);

  const setExam = useCallback((slug: string) => {
    setExamSlug(slug);
    setExamState(slug);
  }, []);

  const value = useMemo(
    () => ({
      brand: BRAND,
      liveEnabled,
      connecting,
      user,
      error,
      level,
      examSlug,
      subjects,
      practiceSubjects,
      mockStats,
      subjectMockSubjects,
      videos,
      analytics,
      domainReadiness,
      flashcardSubjects,
      refresh,
      signIn,
      signInWithToken,
      signOut,
      setLevel,
      setExam,
      api,
    }),
    [
      liveEnabled,
      connecting,
      user,
      error,
      level,
      examSlug,
      subjects,
      practiceSubjects,
      mockStats,
      subjectMockSubjects,
      videos,
      analytics,
      domainReadiness,
      flashcardSubjects,
      refresh,
      signIn,
      signInWithToken,
      signOut,
      setLevel,
      setExam,
    ],
  );

  return <LiveDataContext.Provider value={value}>{children}</LiveDataContext.Provider>;
}

export function useLiveData() {
  const ctx = useContext(LiveDataContext);
  if (!ctx) throw new Error('useLiveData must be used within LiveDataProvider');
  return ctx;
}
