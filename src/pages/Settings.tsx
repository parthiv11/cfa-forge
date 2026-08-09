import { useRef, useState } from 'react';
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
import { useProgress } from '../lib/ProgressContext';

export function Settings() {
  const { progress, setProgress, syncStatus, syncUpdatedAt, syncBackend, syncNow } = useProgress();
  const cfg = progress.practiceConfig;
  const bank = questionBankStats();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);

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
          Profile, exam date, practice defaults, and durable backups. With Supabase configured,
          progress syncs to the cloud; otherwise local disk (dev) + this browser.
        </p>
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
          {bank.total} original CFA Level I–style MCQs seeded locally across 10 subjects.
        </p>
        <label className="config-label" style={{ marginTop: 12 }}>
          <input
            type="checkbox"
            checked={cfg.allowQuestionReuse}
            onChange={(e) => patch({ allowQuestionReuse: e.target.checked })}
          />{' '}
          Reuse questions when the bank is smaller than the requested count
        </label>
        <button type="button" className="btn btn-ghost" style={{ marginTop: 14 }} onClick={reset}>
          Reset practice defaults
        </button>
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
