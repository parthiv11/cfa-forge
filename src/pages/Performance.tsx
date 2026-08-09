import { Link } from 'react-router-dom';
import { SUBJECTS } from '../data/curriculum';
import { questionBankStats } from '../data/questions';
import { useProgress } from '../lib/ProgressContext';
import { domainReadiness, formatAttemptLabel, totals } from '../lib/progress';
import { formatDuration } from '../lib/session';

export function Performance() {
  const { progress } = useProgress();
  const { questionsSolved, correct, accuracy, points } = totals(progress);
  const domains = domainReadiness(progress);
  const bank = questionBankStats();
  const attempts = progress.attempts;

  const byType = {
    chapterwise: attempts.filter((a) => a.type === 'chapterwise').length,
    subject_mock: attempts.filter((a) => a.type === 'subject_mock').length,
    weekly: attempts.filter((a) => a.type === 'weekly').length,
    full_mock: attempts.filter((a) => a.type === 'full_mock').length,
  };

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">Analytics</div>
        <h1 className="page-title">Performance</h1>
        <p className="page-sub">
          Track attempts, accuracy by domain, and study history across chapter practice and subject
          mocks.
        </p>
      </div>

      <div className="results-summary">
        <div className="metric">
          <strong>{questionsSolved}</strong>
          <span className="muted">Questions answered</span>
        </div>
        <div className="metric">
          <strong>{accuracy}%</strong>
          <span className="muted">Overall accuracy</span>
        </div>
        <div className="metric">
          <strong>{correct}</strong>
          <span className="muted">Correct answers</span>
        </div>
        <div className="metric">
          <strong>{points}</strong>
          <span className="muted">Points</span>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Domain readiness</h3>
          <div className="domain-list">
            {domains.map((d) => (
              <div className="domain-row" key={d.subjectId}>
                <div>
                  <div className="domain-name">{d.name}</div>
                  <div className="track">
                    <div className={`fill ${d.band}`} style={{ width: `${d.score}%` }} />
                  </div>
                </div>
                <strong style={{ textAlign: 'right', fontSize: 13 }}>{d.score}%</strong>
              </div>
            ))}
          </div>
          <div className="legend">
            <span>
              <i className="dot" style={{ background: 'var(--strong)' }} /> Strong ≥70%
            </span>
            <span>
              <i className="dot" style={{ background: 'var(--average)' }} /> Average
            </span>
            <span>
              <i className="dot" style={{ background: 'var(--weak)' }} /> Weak &lt;45%
            </span>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Study mix</h3>
          <div className="upcoming-item">
            <span>Chapterwise sessions</span>
            <strong>{byType.chapterwise}</strong>
          </div>
          <div className="upcoming-item">
            <span>Subject mocks</span>
            <strong>{byType.subject_mock}</strong>
          </div>
          <div className="upcoming-item">
            <span>Weekly tests</span>
            <strong>{byType.weekly}</strong>
          </div>
          <div className="upcoming-item">
            <span>Full mocks</span>
            <strong>{byType.full_mock}</strong>
          </div>
          <div className="upcoming-item">
            <span>Current streak</span>
            <strong>{progress.streak} day{progress.streak === 1 ? '' : 's'}</strong>
          </div>
          <div className="upcoming-item">
            <span>Question bank</span>
            <strong>{bank.total} items</strong>
          </div>
          <p className="muted" style={{ marginTop: 12 }}>
            Coverage:{' '}
            {SUBJECTS.map((s) => `${s.shortName} ${bank.bySubject[s.id] || 0}`).join(' · ')}
          </p>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="card-title" style={{ margin: 0 }}>
            Attempt history
          </h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link className="btn btn-ghost btn-sm" to="/practice">
              Practice
            </Link>
            <Link className="btn btn-ghost btn-sm" to="/mocks">
              Mocks
            </Link>
          </div>
        </div>

        {attempts.length === 0 ? (
          <div className="empty-state">No attempts yet. Start a practice set or subject mock.</div>
        ) : (
          <div className="history-list">
            {attempts.map((a) => (
              <Link key={a.id} className="history-row" to={`/results/${a.id}`}>
                <div>
                  <strong>{formatAttemptLabel(a)}</strong>
                  <div className="muted">
                    {new Date(a.completedAt).toLocaleString()} · {formatDuration(a.durationSec)}
                    {a.timed ? ' · timed' : ''}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <strong>
                    {a.score}/{a.total}
                  </strong>
                  <div className="muted">{a.accuracy}%</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
