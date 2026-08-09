import { type FormEvent, useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { BRAND, documentTitle } from '../lib/brand';
import { useAuth } from '../lib/AuthContext';
import { useProgress } from '../lib/ProgressContext';
import { updateProfileDraft } from '../lib/progress';

const OFFLINE_KEY = 'cfa-forge-offline-ok';

export function allowOfflineBrowse() {
  try {
    return sessionStorage.getItem(OFFLINE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setOfflineBrowse(on: boolean) {
  try {
    if (on) sessionStorage.setItem(OFFLINE_KEY, '1');
    else sessionStorage.removeItem(OFFLINE_KEY);
  } catch {
    /* ignore */
  }
}

function displayNameFromEmail(email: string) {
  const local = email.split('@')[0] || 'Learner';
  return local
    .replace(/[._+-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export function LoginPage() {
  const { configured, loading, user, signIn, signUp } = useAuth();
  const { progress, setProgress, syncNow } = useProgress();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const mode = params.get('mode') === 'signup' || location.pathname.endsWith('/signup') ? 'signup' : 'login';

  const [name, setName] = useState(progress.userName || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    document.title = documentTitle(mode === 'signup' ? 'Create account' : 'Sign in');
  }, [mode]);

  useEffect(() => {
    if (!loading && user) {
      setOfflineBrowse(false);
      const from = (location.state as { from?: string } | null)?.from || '/';
      navigate(from, { replace: true });
    }
  }, [loading, user, navigate, location.state]);

  if (!configured) {
    return <Navigate to="/" replace />;
  }

  if (!loading && user) {
    return null;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      if (mode === 'signup') {
        const display = name.trim() || displayNameFromEmail(email);
        const r = await signUp(email.trim(), password, display);
        if (r.error) {
          setError(r.error);
          return;
        }
        setProgress(updateProfileDraft({ userName: display }));
        // Some projects require email confirm — try sign-in anyway
        const login = await signIn(email.trim(), password);
        if (login.error) {
          setInfo('Account created. Confirm your email if required, then sign in.');
          return;
        }
        await syncNow();
        navigate('/', { replace: true });
      } else {
        const r = await signIn(email.trim(), password);
        if (r.error) {
          setError(r.error);
          return;
        }
        const meta = undefined; // refreshed via auth listener
        void meta;
        await syncNow();
        navigate((location.state as { from?: string } | null)?.from || '/', { replace: true });
      }
    } finally {
      setBusy(false);
    }
  }

  function continueOffline() {
    setOfflineBrowse(true);
    navigate('/', { replace: true });
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <div className="auth-brand">
          <div className="auth-brand-mark">{BRAND.short.slice(0, 1)}</div>
          <div>
            <div className="auth-brand-name">{BRAND.name}</div>
            <div className="auth-brand-tag">{BRAND.tagline}</div>
          </div>
        </div>

        <h1 className="auth-title">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-sub">
          {mode === 'signup'
            ? 'Save progress, custom questions, and study history to your cloud account.'
            : 'Sign in to sync progress and continue where you left off.'}
        </p>

        <form className="auth-form" onSubmit={(e) => void onSubmit(e)}>
          {mode === 'signup' && (
            <label className="auth-field">
              <span>Display name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
              />
            </label>
          )}
          <label className="auth-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              autoComplete="email"
              required
            />
          </label>
          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              minLength={6}
              required
            />
          </label>

          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
          {info && (
            <p className="muted" role="status">
              {info}
            </p>
          )}

          <button type="submit" className="btn btn-primary auth-submit" disabled={busy || loading}>
            {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'signup' ? (
            <>
              Already have an account? <Link to="/login">Sign in</Link>
            </>
          ) : (
            <>
              New here? <Link to="/signup">Create account</Link>
            </>
          )}
        </p>

        <button type="button" className="auth-offline" onClick={continueOffline}>
          Continue without account
        </button>
      </div>
      <div className="auth-aside" aria-hidden>
        <div className="auth-aside-copy">
          <div className="auth-aside-kicker">CFA Level I</div>
          <p>Mocks, chapterwise practice, and performance — synced to your account.</p>
        </div>
      </div>
    </div>
  );
}
