import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { BRAND, documentTitle } from '../lib/brand';
import { useAuth } from '../lib/AuthContext';
import { useProgress } from '../lib/ProgressContext';
import { useLiveData } from '../lib/rmatom/LiveDataContext';
import { setSidebarCollapsed, totals, updateProfileDraft } from '../lib/progress';
import { setOfflineBrowse } from '../pages/Login';

const MAIN_NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/mocks', label: 'Mock Tests' },
  { to: '/practice', label: 'Chapterwise MCQs' },
  { to: '/performance', label: 'Performance' },
  { to: '/search', label: 'Search' },
  { to: '/admin', label: 'Admin' },
  { to: '/settings', label: 'Settings' },
] as const;

const MORE_NAV = [
  { to: '/workspace', label: 'Workspace' },
  { to: '/study-plan', label: 'Study Plan' },
  { to: '/videos', label: 'Video Lectures' },
] as const;

const AI_NAV = [
  { to: '/flashcards', label: 'Flashcards' },
  { to: '/summary', label: 'Summary' },
  { to: '/revision', label: 'Revision Sheet' },
  { to: '/knowledge-graph', label: 'Knowledge Graph' },
  { to: '/tutor', label: 'AI Tutor' },
] as const;

function syncLabel(
  status: string,
  backend: string,
  authed: boolean,
  live: boolean,
  cloudUser: string | null,
) {
  if (authed && status === 'synced') return 'Synced to your account';
  if (authed && status === 'syncing') return 'Syncing account…';
  if (!authed && backend === 'supabase') return 'Browsing offline · sign in to sync';
  if (live && cloudUser) return `${BRAND.cloudLabel} · ${cloudUser}`;
  if (live) return `${BRAND.cloudLabel} connected`;
  if (status === 'synced') return backend === 'supabase' ? 'Synced' : 'Saved to disk DB';
  if (status === 'syncing') return 'Saving…';
  if (status === 'offline') return 'Offline / browser only';
  if (status === 'local-only') return 'Browser only';
  if (status === 'error') return 'Sync failed';
  return 'Progress saved locally';
}

function accountLabel(userEmail: string | undefined, userName: string) {
  if (userName.trim()) return userName.trim();
  if (userEmail) return userEmail.split('@')[0];
  return 'Guest';
}

export function Layout() {
  const { progress, setDark, setProgress, saveError, clearSaveError, syncStatus, syncBackend, syncNow } =
    useProgress();
  const { user, configured, signOut } = useAuth();
  const live = useLiveData();
  const navigate = useNavigate();
  const { points } = totals(progress);
  const display = accountLabel(
    user?.email,
    progress.userName || String(user?.user_metadata?.display_name || ''),
  );
  const initial = (display[0] || 'U').toUpperCase();
  const location = useLocation();
  const collapsed = progress.sidebarCollapsed;
  const inSession = location.pathname.startsWith('/session/');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = documentTitle();
  }, []);

  useEffect(() => {
    if (!user) return;
    const metaName = String(user.user_metadata?.display_name || '').trim();
    const emailName = user.email?.split('@')[0] || '';
    const nextName = metaName || emailName;
    if (nextName && (!progress.userName || progress.userName === 'Dipak' || progress.userName === 'Learner')) {
      setProgress(updateProfileDraft({ userName: nextName }));
    }
    void syncNow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  function toggleSidebar() {
    setProgress(setSidebarCollapsed(!collapsed));
  }

  async function onSignOut() {
    setMenuOpen(false);
    setOfflineBrowse(false);
    await signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className={`app-shell${collapsed ? ' sidebar-collapsed' : ''}${inSession ? ' in-session' : ''}`}>
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand-row">
          <div className="brand">
            <div className="brand-name">{BRAND.name}</div>
            {!collapsed && <div className="brand-sub">{BRAND.tagline}</div>}
          </div>
          <button
            type="button"
            className="icon-btn sidebar-toggle"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={toggleSidebar}
          >
            {collapsed ? '»' : '«'}
          </button>
        </div>

        {MAIN_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={'end' in item ? item.end : false}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            title={item.label}
          >
            <span className="nav-icon">•</span>
            {!collapsed && item.label}
          </NavLink>
        ))}

        {!collapsed && (
          <details className="soon-details" open>
            <summary className="nav-section-label soon-summary">Study hub</summary>
            {MORE_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <span className="nav-icon">•</span>
                {item.label}
              </NavLink>
            ))}
            <div className="nav-section-label">AI Tools</div>
            {AI_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <span className="nav-icon">•</span>
                {item.label}
              </NavLink>
            ))}
          </details>
        )}

        {!collapsed && (
          <div className="sidebar-account">
            <div className="sidebar-account-name">{display}</div>
            <div className="sidebar-account-email">
              {user?.email || (configured ? 'Not signed in' : 'Local mode')}
            </div>
          </div>
        )}
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="level-pill" title={`Level ${live.level}`}>
            Level {live.level}
          </div>
          <div className="topbar-status" aria-live="polite">
            {progress.activeSession
              ? `Session · ${syncLabel(syncStatus, syncBackend, !!user, live.liveEnabled, live.user?.name || null)}`
              : syncLabel(syncStatus, syncBackend, !!user, live.liveEnabled, live.user?.name || null)}
          </div>
          <div className="topbar-right">
            <span className="pts" title="Points from correct answers">
              {points} pts
            </span>
            <button
              type="button"
              className="icon-btn"
              aria-label={progress.dark ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={() => setDark(!progress.dark)}
            >
              {progress.dark ? '☀' : '☾'}
            </button>
            <div className="account-menu" ref={menuRef}>
              <button
                type="button"
                className="avatar account-chip"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                title={user?.email || 'Account'}
                onClick={() => setMenuOpen((o) => !o)}
              >
                {initial}
              </button>
              {menuOpen && (
                <div className="account-dropdown" role="menu">
                  <div className="account-dropdown-head">
                    <strong>{display}</strong>
                    <div className="muted">{user?.email || 'Offline browse'}</div>
                  </div>
                  <NavLink to="/settings" role="menuitem" onClick={() => setMenuOpen(false)}>
                    Account &amp; settings
                  </NavLink>
                  {user ? (
                    <button type="button" role="menuitem" onClick={() => void onSignOut()}>
                      Sign out
                    </button>
                  ) : (
                    <NavLink to="/login" role="menuitem" onClick={() => setMenuOpen(false)}>
                      Sign in
                    </NavLink>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {!user && configured && (
          <div className="persist-banner auth-nudge" role="status">
            <div>
              <strong>Browsing offline</strong>
              <div className="muted">Sign in to sync progress and custom questions to your account.</div>
            </div>
            <NavLink to="/login" className="btn btn-primary btn-sm">
              Sign in
            </NavLink>
          </div>
        )}

        {saveError && (
          <div className="persist-banner" role="alert">
            <div>
              <strong>Couldn’t save</strong>
              <div className="muted">{saveError}</div>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearSaveError}>
              Dismiss
            </button>
          </div>
        )}

        <Outlet />
      </div>
    </div>
  );
}
