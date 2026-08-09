import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useProgress } from '../lib/ProgressContext';
import { setSidebarCollapsed, totals } from '../lib/progress';

const MAIN_NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/mocks', label: 'Mock Tests' },
  { to: '/practice', label: 'Chapterwise MCQs' },
  { to: '/performance', label: 'Performance' },
  { to: '/settings', label: 'Settings' },
] as const;

function syncLabel(status: string, backend: string) {
  const cloud = backend === 'supabase';
  if (status === 'synced') return cloud ? 'Synced to Supabase' : 'Saved to disk DB';
  if (status === 'syncing') return cloud ? 'Syncing to Supabase…' : 'Saving to disk…';
  if (status === 'offline') return cloud ? 'Offline (Supabase unreachable)' : 'Browser only (disk offline)';
  if (status === 'local-only') return 'Browser only · add Supabase for cloud';
  if (status === 'error') return cloud ? 'Supabase sync failed' : 'Disk save failed';
  return 'Progress saved locally';
}

export function Layout() {
  const { progress, setDark, setProgress, saveError, clearSaveError, syncStatus, syncBackend } =
    useProgress();
  const { points } = totals(progress);
  const initial = (progress.userName.trim()[0] || 'U').toUpperCase();
  const location = useLocation();
  const collapsed = progress.sidebarCollapsed;
  const inSession = location.pathname.startsWith('/session/');

  function toggleSidebar() {
    setProgress(setSidebarCollapsed(!collapsed));
  }

  return (
    <div className={`app-shell${collapsed ? ' sidebar-collapsed' : ''}${inSession ? ' in-session' : ''}`}>
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand-row">
          <div className="brand">
            <div className="brand-name">CFA Forge</div>
            {!collapsed && <div className="brand-sub">CFA Workspace</div>}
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
          <details className="soon-details">
            <summary className="nav-section-label soon-summary">More (soon)</summary>
            {['Workspace', 'Study Plan', 'Video Lectures', 'Plans', 'Rewards'].map((label) => (
              <button key={label} type="button" className="nav-item" disabled title="Coming soon">
                <span className="nav-icon">•</span>
                {label}
              </button>
            ))}
            <div className="nav-section-label">AI Tools</div>
            {['Flashcards', 'Summary', 'Revision Sheet', 'Knowledge Graph'].map((label) => (
              <button key={label} type="button" className="nav-item" disabled title="Coming soon">
                <span className="nav-icon">•</span>
                {label}
              </button>
            ))}
          </details>
        )}
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="level-pill" title="CFA Level I">
            Level 1
          </div>
          <div className="topbar-status" aria-live="polite">
            {progress.activeSession
              ? `Session in progress · ${syncLabel(syncStatus, syncBackend)}`
              : syncLabel(syncStatus, syncBackend)}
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
