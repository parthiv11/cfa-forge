import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Question } from '../types';
import {
  getCachedCustomQuestions,
  getCustomBankUpdatedAt,
  hydrateCustomBank,
  persistCustomQuestions,
} from './customBank';
import { activeBackend, type RemoteBackend } from './remoteSync';

type Ctx = {
  questions: Question[];
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
  backend: RemoteBackend;
  refresh: () => Promise<void>;
  replaceAll: (questions: Question[]) => Promise<void>;
};

const CustomBankContext = createContext<Ctx | null>(null);

export function CustomBankProvider({ children }: { children: ReactNode }) {
  const [questions, setQuestions] = useState<Question[]>(() => getCachedCustomQuestions());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(() => getCustomBankUpdatedAt());
  const [backend, setBackend] = useState<RemoteBackend>(() => activeBackend());

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await hydrateCustomBank();
    setQuestions(result.questions);
    setUpdatedAt(result.updatedAt);
    setBackend(result.backend);
    setError(result.ok ? null : result.error || 'Could not load question bank');
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
    const onChange = () => {
      setQuestions(getCachedCustomQuestions());
      setUpdatedAt(getCustomBankUpdatedAt());
    };
    window.addEventListener('cfa-custom-bank-changed', onChange);
    return () => window.removeEventListener('cfa-custom-bank-changed', onChange);
  }, [refresh]);

  const replaceAll = useCallback(async (next: Question[]) => {
    const result = await persistCustomQuestions(next);
    if (!result.ok) throw new Error(result.error);
    setQuestions(getCachedCustomQuestions());
    setUpdatedAt(result.updatedAt || getCustomBankUpdatedAt());
    setBackend(result.backend);
  }, []);

  const value = useMemo(
    () => ({ questions, loading, error, updatedAt, backend, refresh, replaceAll }),
    [questions, loading, error, updatedAt, backend, refresh, replaceAll],
  );

  return <CustomBankContext.Provider value={value}>{children}</CustomBankContext.Provider>;
}

export function useCustomBank() {
  const ctx = useContext(CustomBankContext);
  if (!ctx) throw new Error('useCustomBank must be used within CustomBankProvider');
  return ctx;
}
