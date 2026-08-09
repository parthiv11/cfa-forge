import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';

/** Enterprise gate: when Supabase is configured, an account session is required. */
export function RequireAuth() {
  const { loading, user } = useAuth();
  const location = useLocation();
  const configured = isSupabaseConfigured();

  if (!configured) return <Outlet />;

  if (loading) {
    return (
      <div className="auth-shell auth-shell-loading">
        <p className="muted">Connecting to your account…</p>
      </div>
    );
  }

  if (user) return <Outlet />;

  return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
}
