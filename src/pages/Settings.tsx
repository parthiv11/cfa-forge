import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../lib/brand';
import { DEFAULT_PRACTICE_CONFIG, clampInt } from '../lib/config';
import { questionBankStats } from '../data/questions';
import {
  clearHistory,
  exportProgressJson,
  importProgressJson,
  updatePracticeConfig,
  updateProfile,
  updateProfileDraft,
} from '../lib/progress';
import { useAuth } from '../lib/AuthContext';
import { useProgress } from '../lib/ProgressContext';
import { useLiveData } from '../lib/rmatom/LiveDataContext';

export function Settings() {
  const { progress, setProgress, syncStatus, syncUpdatedAt, syncBackend, syncNow } = useProgress();
  const { configured, user, loading: authLoading, signIn, signUp, signOut } = useAuth();
  const live = useLiveData();
  const cfg = progress.practiceConfig;
  const bank = questionBankStats();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [cloudEmail, setCloudEmail] = useState('');
  const [cloudPassword, setCloudPassword] = useState('');
  const [cloudToken, setCloudToken] = useState('');
  const [cloudMsg, setCloudMsg] = useState<string | null>(null);

  function patch(patch: Partial<typeof cfg>) {
    setProgress(updatePracticeConfig(patch));
  }

  function reset() {
    setProgress(updatePracticeConfig(DEFAULT_PRACTICE_CONFIG));
  }

  function downloadBackup() {
    const blob = new Blob([exportProgressJson(progress)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cfa-forge-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onImportFile(file: File) {
    try {
      const text = await file.text();
      const next = importProgressJson(text);
      setProgress(next);
      await syncNow();
      setImportMsg(
        `Imported ${next.attempts.length} attempts · restored and synced to ${syncBackend === 'supabase' ? 'Supabase' : 'disk'}.`,
      );
    } catch {
      setImportMsg('Import failed — choose a valid CFA Forge backup JSON file.');
    }
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">Preferences</div>
        <h1 className="page-title">Settings</h1>
        <p className="page-sub">
          {BRAND.name} preferences, {BRAND.cloudLabel} login, progress backups, and practice defaults.
        </p>
      </div>

      <div className="card config-card" style={{ marginBottom: 16 }}>
        <h3 className="card-title">{BRAND.cloudLabel}</h3>
        <p className="muted" style={{ marginTop: 0 }}>
          Connect your study account to load live subjects, mocks, videos, analytics, and AI inside{' '}
          {BRAND.name}. Branding stays white-labeled — only your curriculum data is synced.
        </p>
        {live.liveEnabled && live.user ? (
          <div>
            <p>
              Connected as <strong>{live.user.name}</strong> ({live.user.email})
            </p>
            <p className="muted">
              Level {live.level} · exam {live.examSlug} · {live.subjects.length} subjects ·{' '}
              {live.videos.length} videos loaded
            </p>
            <div className="config-row" style={{ marginTop: 10 }}>
              <label className="config-label" htmlFor="cfa-level">
                CFA level
              </label>
              <select
                id="cfa-level"
                className="config-input"
                value={live.level}
                onChange={(e) => live.setLevel(Number(e.target.value))}
              >
                <option value={1}>Level 1</option>
                <option value={2}>Level 2</option>
                <option value={3}>Level 3</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-ghost" onClick={() => void live.refresh()}>
                Refresh data
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => void live.signOut().then(() => setCloudMsg('Disconnected'))}
              >
                Disconnect
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="config-row">
              <label className="config-label" htmlFor="cloud-email">
                Email
              </label>
              <input
                id="cloud-email"
                className="config-input"
                type="email"
                value={cloudEmail}
                onChange={(e) => setCloudEmail(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div className="config-row">
              <label className="config-label" htmlFor="cloud-pass">
                Password
              </label>
              <input
                id="cloud-pass"
                className="config-input"
                type="password"
                value={cloudPassword}
                onChange={(e) => setCloudPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                void live.signIn(cloudEmail, cloudPassword).then((r) =>
                  setCloudMsg(r.error || `Connected to ${BRAND.cloudLabel}`),
                )
              }
            >
              Connect account
            </button>
            <details style={{ marginTop: 14 }}>
              <summary className="muted">Advanced: paste access token</summary>
              <textarea
                className="config-input"
                style={{ width: '100%', minHeight: 70, marginTop: 8 }}
                value={cloudToken}
                onChange={(e) => setCloudToken(e.target.value)}
                placeholder="Bearer JWT from your study session"
              />
              <button
                type="button"
                className="btn btn-ghost"
                style={{ marginTop: 8 }}
                onClick={() =>
                  void live.signInWithToken(cloudToken).then((r) =>
                    setCloudMsg(r.error || 'Token accepted'),
                  )
                }
              >
                Use token
              </button>
            </details>
          </div>
        )}
        {live.connecting && <p className="muted">Loading curriculum…</p>}
        {live.error && <p className="muted">{live.error}</p>}
        {cloudMsg && <p className="muted">{cloudMsg}</p>}
      </div>

      <div className="card config-card" style={{ marginBottom: 16 }}>
        <h3 className="card-title">Account (Supabase Auth)</h3>
        {!configured ? (
          <p className="muted">
            Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>, then run{' '}
            <code>supabase/schema.sql</code> in the SQL editor.
          </p>
        ) : authLoading ? (
          <p className="muted">Checking session…</p>
        ) : user ? (
          <div>
            <p>
              Signed in as <strong>{user.email}</strong>
            </p>
            <p className="muted">Progress row id = your user id (RLS).</p>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ marginTop: 8 }}
              onClick={() => void signOut().then(() => setAuthMsg('Signed out'))}
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="config-card">
            <div className="config-row">
              <label className="config-label" htmlFor="auth-email">
                Email
              </label>
              <input
                id="auth-email"
                className="config-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div className="config-row">
              <label className="config-label" htmlFor="auth-pass">
                Password
              </label>
              <input
                id="auth-pass"
                className="config-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  void signIn(email, password).then(async (r) => {
                    setAuthMsg(r.error || 'Signed in');
                    if (!r.error) await syncNow();
                  })
                }
              >
                Sign in
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() =>
                  void signUp(email, password, progress.userName).then((r) =>
                    setAuthMsg(r.error || 'Check email to confirm (if enabled), then sign in.'),
                  )
                }
              >
                Create account
              </button>
            </div>
          </div>
        )}
        {authMsg && <p className="muted">{authMsg}</p>}
      </div>

      <div className="card config-card" style={{ marginBottom: 16 }}>
        <h3 className="card-title">Profile</h3>
        <div className="config-row">
          <label className="config-label" htmlFor="user-name">
            Display name
          </label>
          <input
            id="user-name"
            className="config-input"
            style={{ width: 220 }}
            value={progress.userName}
            onChange={(e) => setProgress(updateProfileDraft({ userName: e.target.value }))}
            onBlur={(e) => setProgress(updateProfile({ userName: e.target.value }))}
            autoComplete="nickname"
          />
        </div>
        <div className="config-row">
          <label className="config-label" htmlFor="exam-date">
            Target exam date
          </label>
          <input
            id="exam-date"
            className="config-input"
            style={{ width: 220 }}
            type="date"
            value={progress.examDate}
            onChange={(e) => setProgress(updateProfile({ examDate: e.target.value }))}
          />
        </div>
      </div>

      <div className="grid-2">
        <div className="card config-card">
          <h3 className="card-title">Chapterwise MCQs</h3>
          <div className="config-row">
            <label className="config-label" htmlFor="set-cw-count">
              Default questions
            </label>
            <input
              id="set-cw-count"
              className="config-input"
              type="number"
              min={1}
              max={100}
              value={cfg.chapterwiseQuestionCount}
              onChange={(e) =>
                patch({ chapterwiseQuestionCount: clampInt(Number(e.target.value), 1, 100) })
              }
            />
          </div>
          <div className="config-row">
            <label className="config-label">
              <input
                type="checkbox"
                checked={cfg.chapterwiseTimed}
                onChange={(e) => patch({ chapterwiseTimed: e.target.checked })}
              />{' '}
              Timed by default
            </label>
            <div className="config-controls">
              <input
                className="config-input"
                type="number"
                min={1}
                max={180}
                disabled={!cfg.chapterwiseTimed}
                value={cfg.chapterwiseMinutes}
                onChange={(e) =>
                  patch({ chapterwiseMinutes: clampInt(Number(e.target.value), 1, 180) })
                }
              />
              <span className="muted">minutes</span>
            </div>
          </div>
        </div>

        <div className="card config-card">
          <h3 className="card-title">Subject Mock</h3>
          <div className="config-row">
            <label className="config-label" htmlFor="set-mock-count">
              Default questions
            </label>
            <input
              id="set-mock-count"
              className="config-input"
              type="number"
              min={1}
              max={100}
              value={cfg.subjectMockQuestionCount}
              onChange={(e) =>
                patch({ subjectMockQuestionCount: clampInt(Number(e.target.value), 1, 100) })
              }
            />
          </div>
          <div className="config-row">
            <label className="config-label" htmlFor="set-mock-mins">
              Default time limit
            </label>
            <div className="config-controls">
              <input
                id="set-mock-mins"
                className="config-input"
                type="number"
                min={1}
                max={180}
                value={cfg.subjectMockMinutes}
                onChange={(e) =>
                  patch({ subjectMockMinutes: clampInt(Number(e.target.value), 1, 180) })
                }
              />
              <span className="muted">minutes</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card config-card" style={{ marginTop: 16 }}>
        <h3 className="card-title">Question bank</h3>
        <p className="muted" style={{ margin: 0 }}>
          {bank.total} MCQs available ({bank.seeded} seeded · {bank.custom} custom in DB) across 10
          subjects. Manage custom chapterwise items in Admin — stored in{' '}
          {syncBackend === 'supabase' ? (
            <code>custom_question_bank</code>
          ) : (
            <code>data/custom-questions.json</code>
          )}
          , not localStorage.
        </p>
        <label className="config-label" style={{ marginTop: 12 }}>
          <input
            type="checkbox"
            checked={cfg.allowQuestionReuse}
            onChange={(e) => patch({ allowQuestionReuse: e.target.checked })}
          />{' '}
          Reuse questions when the bank is smaller than the requested count
        </label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          <Link to="/admin" className="btn btn-ghost">
            Open question admin
          </Link>
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset practice defaults
          </button>
        </div>
      </div>

      <div className="card config-card" style={{ marginTop: 16 }}>
        <h3 className="card-title">Backup &amp; data</h3>
        <p className="muted" style={{ margin: 0 }}>
          {syncBackend === 'supabase' ? (
            <>
              Progress is written to the browser <strong>and</strong> Supabase (
              <code>user_progress</code>). Survives clearing site data and works on Vercel.
            </>
          ) : (
            <>
              Progress is written to the browser <strong>and</strong> (in local dev){' '}
              <code>data/progress.json</code>. For Vercel, set{' '}
              <code>VITE_SUPABASE_URL</code> + <code>VITE_SUPABASE_ANON_KEY</code> (see{' '}
              <code>.env.example</code>).
            </>
          )}{' '}
          Export a JSON backup for other machines.
        </p>
        <p className="muted" style={{ margin: '8px 0 0' }}>
          Sync: <strong>{syncStatus}</strong> · backend <strong>{syncBackend}</strong>
          {syncUpdatedAt ? ` · last write ${new Date(syncUpdatedAt).toLocaleString()}` : ''}
        </p>
        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => void syncNow()}>
            Sync to {syncBackend === 'supabase' ? 'Supabase' : 'disk'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={downloadBackup}>
            Export backup JSON
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
            Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void onImportFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              if (confirm('Clear all attempt history, streak, and study hours?')) {
                setProgress(clearHistory());
              }
            }}
          >
            Clear progress history
          </button>
        </div>
        {importMsg && (
          <p className="muted" style={{ marginTop: 12 }} role="status">
            {importMsg}
          </p>
        )}
      </div>
    </div>
  );
}
