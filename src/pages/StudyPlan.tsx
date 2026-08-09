import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { generateStudyPlan, subjectName } from '../lib/studyPlan';
import { daysUntilExam } from '../lib/progress';
import { useProgress } from '../lib/ProgressContext';

export function StudyPlan() {
  const { progress, setProgress } = useProgress();
  const days = daysUntilExam(progress.examDate);
  const tasks = progress.studyTasks;
  const upcoming = useMemo(
    () => [...tasks].sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [tasks],
  );
  const [msg, setMsg] = useState<string | null>(null);

  function regenerate() {
    const next = generateStudyPlan(progress);
    setProgress({ ...progress, studyTasks: next });
    setMsg(`Generated ${next.length} tasks from exam date and weak domains.`);
  }

  function toggle(id: string) {
    setProgress({
      ...progress,
      studyTasks: progress.studyTasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    });
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">Plan</div>
        <h1 className="page-title">Study Plan</h1>
        <p className="page-sub">
          Exam target <strong>{progress.examDate}</strong> · {days} days left. Tasks prioritize weak
          domains from your performance data.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary" onClick={regenerate}>
          Generate / refresh plan
        </button>
        <Link className="btn btn-ghost" to="/settings">
          Edit exam date
        </Link>
      </div>
      {msg && <p className="muted">{msg}</p>}

      {!upcoming.length ? (
        <div className="card">
          <p className="muted">No tasks yet — generate a plan to get a weekly queue.</p>
        </div>
      ) : (
        <div className="card">
          <ul className="task-list">
            {upcoming.map((t) => (
              <li key={t.id} className={t.done ? 'done' : ''}>
                <label>
                  <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />{' '}
                  <span>
                    <strong>{t.title}</strong>
                    <span className="muted">
                      {' '}
                      · {t.dueDate} · {subjectName(t.subjectId)} · {t.kind}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
