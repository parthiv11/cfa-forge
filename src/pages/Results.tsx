import { Link, Navigate, useParams } from 'react-router-dom';
import { getQuestion as getLocalQuestion } from '../data/questions';
import { getRemoteQuestion } from '../lib/rmatom/adapters';

function getQuestion(id: string) {
  return getLocalQuestion(id) || getRemoteQuestion(id);
}
import { useProgress } from '../lib/ProgressContext';
import { formatDuration } from '../lib/session';

const KEYS = ['A', 'B', 'C', 'D'];

export function Results() {
  const { id } = useParams();
  const { progress } = useProgress();
  const attempt = progress.attempts.find((a) => a.id === id);

  if (!attempt) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">Results</div>
        <h1 className="page-title">
          {attempt.type === 'subject_mock'
            ? 'Subject Mock complete'
            : attempt.type === 'weekly'
              ? 'Weekly Test complete'
              : attempt.type === 'full_mock'
                ? 'Full Mock complete'
                : 'Practice complete'}
        </h1>
        <p className="page-sub">Review your answers and explanations, then jump back into practice.</p>
      </div>

      <div className="results-summary">
        <div className="metric">
          <strong>
            {attempt.score}/{attempt.total}
          </strong>
          <span className="muted">Score</span>
        </div>
        <div className="metric">
          <strong>{attempt.accuracy}%</strong>
          <span className="muted">Accuracy</span>
        </div>
        <div className="metric">
          <strong>{formatDuration(attempt.durationSec)}</strong>
          <span className="muted">Time</span>
        </div>
        <div className="metric">
          <strong>{attempt.timed ? 'Timed' : 'Untimed'}</strong>
          <span className="muted">Mode</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <Link className="btn btn-primary" to="/">
          Back to Home
        </Link>
        <Link
          className="btn btn-ghost"
          to={
            attempt.type === 'chapterwise' ? '/practice' : '/mocks'
          }
        >
          Practice again
        </Link>
      </div>

      <div className="card">
        <h3 className="card-title">Question review</h3>
        {attempt.answers.map((a, i) => {
          const q = getQuestion(a.questionId);
          if (!q) return null;
          const ok = a.selected === a.correct;
          return (
            <div className="review-item" key={a.questionId}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <strong>
                  Q{i + 1}. {q.text}
                </strong>
                <span className={ok ? 'ok' : 'bad'}>{ok ? 'Correct' : 'Incorrect'}</span>
              </div>
              <div className="muted" style={{ marginTop: 6 }}>
                Your answer:{' '}
                {a.selected === null ? '—' : `${KEYS[a.selected]}. ${q.options[a.selected]}`}
              </div>
              {!ok && (
                <div className="muted">
                  Correct: {KEYS[a.correct]}. {q.options[a.correct]}
                </div>
              )}
              {q.explanation && (
                <div style={{ marginTop: 6, fontSize: 13.5, lineHeight: 1.45 }}>{q.explanation}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
