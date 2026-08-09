import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { allowOfflineBrowse } from '../pages/Login';

/** Soft gate: when Supabase is configured, require sign-in (or explicit offline). */
export function RequireAuth() {
  const { loading, user } = useAuth();
  const location = useLocation();
  const configured = isSupabaseConfigured();

  if (!configured) return <Outlet />;
  if (loading) {
    return (
      <div className="auth-shell auth-shell-loading">
        <p className="muted">Checking your session…</p>
      </div>
    );
  }
  if (user || allowOfflineBrowse()) return <Outlet />;

  return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
}
