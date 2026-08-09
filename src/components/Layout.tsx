import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { BRAND, documentTitle } from '../lib/brand';
import { useAuth } from '../lib/AuthContext';
import { useProgress } from '../lib/ProgressContext';
import { useLiveData } from '../lib/rmatom/LiveDataContext';
import { setSidebarCollapsed, totals } from '../lib/progress';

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
  if (live && cloudUser) return `${BRAND.cloudLabel} · ${cloudUser}`;
  if (live) return `${BRAND.cloudLabel} connected`;
  const cloud = backend === 'supabase';
  if (cloud && !authed && status !== 'synced') return 'Sign in to sync cloud';
  if (status === 'synced') return cloud ? 'Synced to Supabase' : 'Saved to disk DB';
  if (status === 'syncing') return cloud ? 'Syncing…' : 'Saving…';
  if (status === 'offline') return 'Offline / browser only';
  if (status === 'local-only') return 'Browser only';
  if (status === 'error') return 'Sync failed';
  return 'Progress saved locally';
}

export function Layout() {
  const { progress, setDark, setProgress, saveError, clearSaveError, syncStatus, syncBackend } =
    useProgress();
  const { user } = useAuth();
  const live = useLiveData();
  const { points } = totals(progress);
  const initial = (progress.userName.trim()[0] || live.user?.name?.[0] || 'U').toUpperCase();
  const location = useLocation();
  const collapsed = progress.sidebarCollapsed;
  const inSession = location.pathname.startsWith('/session/');

  useEffect(() => {
    document.title = documentTitle();
  }, []);

  function toggleSidebar() {
    setProgress(setSidebarCollapsed(!collapsed));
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
            <NavLink to="/settings" className="avatar" title="Open settings" aria-label="Open settings">
              {initial}
            </NavLink>
          </div>
        </header>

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
