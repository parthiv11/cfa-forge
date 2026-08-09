import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { useProgress } from '../lib/ProgressContext';
import {
  clearActiveSession,
  continueTarget,
  daysUntilExam,
  domainReadiness,
  recentTopics,
  totals,
  weeklyHours,
} from '../lib/progress';

function streakCells(studyMinutesByDay: Record<string, number>) {
  const cells: boolean[] = [];
  const now = new Date();
  for (let i = 27; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    cells.push((studyMinutesByDay[key] || 0) > 0);
  }
  return cells;
}

export function Dashboard() {
  const { progress, setProgress, syncStatus } = useProgress();
  const { user } = useAuth();
  const navigate = useNavigate();
  const welcomeName =
    progress.userName?.trim() ||
    String(user?.user_metadata?.display_name || '').trim() ||
    user?.email?.split('@')[0] ||
    'Learner';
  const daysLeft = daysUntilExam(progress.examDate);
  const { questionsSolved, accuracy } = totals(progress);
  const week = weeklyHours(progress);
  const totalWeek = week.reduce((n, d) => n + d.hours, 0);
  const avg = Math.round((totalWeek / 7) * 10) / 10;
  const best = [...week].sort((a, b) => b.hours - a.hours)[0];
  const maxBar = Math.max(1, ...week.map((d) => d.hours));
  const domains = domainReadiness(progress);
  const recent = recentTopics(progress);
  const cont = continueTarget(progress);
  const examLabel = new Date(progress.examDate + 'T00:00:00').toLocaleString('en-US', {
    month: 'short',
    year: 'numeric',
  });
  const yearProgress = Math.min(100, Math.max(4, 100 - (daysLeft / 365) * 100));
  const cells = streakCells(progress.studyMinutesByDay);

  return (
    <div className="page">
      {progress.activeSession && (
        <div className="resume-banner">
          <div>
            <strong>Session in progress</strong>
            <div className="muted">
              {progress.activeSession.type === 'subject_mock'
                ? 'Subject Mock'
                : progress.activeSession.type === 'weekly'
                  ? 'Weekly Test'
                  : progress.activeSession.type === 'full_mock'
                    ? 'Full Mock'
                    : 'Chapterwise'} ·
              question {progress.activeSession.currentIndex + 1} of{' '}
              {progress.activeSession.questionIds.length}
              {' · '}answers are saved automatically
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                if (confirm('Discard the in-progress session without scoring?')) {
                  setProgress(clearActiveSession());
                }
              }}
            >
              Discard
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(`/session/${progress.activeSession!.id}`)}
            >
              Resume →
            </button>
          </div>
        </div>
      )}

      <div className="welcome-row">
        <div>
          <h1>Welcome back, {welcomeName}</h1>
          <p className="muted">
            CFA — Level 1
            {user?.email ? ` · ${user.email}` : ''}
            {user && syncStatus === 'synced' ? ' · synced' : ''}
          </p>
        </div>
        <div className="stat-row">
          <div className="stat">
            <strong>{daysLeft}</strong>
            <span>Days Left</span>
          </div>
          <div className="stat">
            <strong>{questionsSolved}</strong>
            <span>Questions Solved</span>
          </div>
          <div className="stat">
            <strong>{accuracy}%</strong>
            <span>Accuracy</span>
          </div>
        </div>
      </div>

      <div className="grid-dashboard">
        <div>
          <div className="card card-dark profile-card">
            <div>
              <span className="badge">{examLabel}</span>
              <h2 className="profile-name" style={{ marginTop: 10 }}>
                {welcomeName}
              </h2>
              <p className="muted" style={{ color: '#a8a39a', margin: '4px 0 0' }}>
                CFA — Level 1{user ? ' · account synced' : ''}
              </p>
              <div className="streak-row">
                <div>
                  <div className="streak-num">{progress.streak} Day Streak</div>
                  <div style={{ fontSize: 12, color: '#a8a39a' }}>Study calendar</div>
                </div>
                <div className="cal-grid" aria-hidden>
                  {cells.map((on, i) => (
                    <div key={i} className={`cal-cell${on ? ' on' : ''}`} />
                  ))}
                </div>
              </div>
            </div>
            <div className="countdown">
              <div className="ring" style={{ ['--p' as string]: `${yearProgress}%` }}>
                <div className="ring-inner">
                  <strong>{daysLeft}</strong>
                  <span>days</span>
                </div>
              </div>
              <div style={{ marginTop: 10, fontSize: 12, color: '#a8a39a' }}>Until {examLabel}</div>
            </div>
          </div>

          <div className="action-grid">
            <button type="button" className="action-card" onClick={() => navigate(cont.path)}>
              <span className="label">Continue Studying</span>
              <span className="desc">{cont.label}</span>
              <span className="arrow">→</span>
            </button>
            <button type="button" className="action-card" onClick={() => navigate('/mocks')}>
              <span className="label">Mock Test</span>
              <span className="desc">Simulate exam conditions.</span>
              <span className="arrow">→</span>
            </button>
            <button type="button" className="action-card" disabled>
              <span className="label">Review Flashcards</span>
              <span className="desc">Coming soon</span>
              <span className="arrow">→</span>
            </button>
            <button type="button" className="action-card" onClick={() => navigate('/practice')}>
              <span className="label">Chapterwise MCQs</span>
              <span className="desc">Mix any chapters to practice.</span>
              <span className="arrow">→</span>
            </button>
            <button type="button" className="action-card" disabled>
              <span className="label">Summary</span>
              <span className="desc">Coming soon</span>
              <span className="arrow">→</span>
            </button>
            <button type="button" className="action-card" disabled>
              <span className="label">Revision Sheet</span>
              <span className="desc">Coming soon</span>
              <span className="arrow">→</span>
            </button>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h3 className="card-title" style={{ margin: 0 }}>
                Weekly Study Hours
              </h3>
              <strong>{totalWeek.toFixed(1)}h</strong>
            </div>
            <div className="bars">
              {week.map((d, i) => (
                <div className="bar-col" key={`${d.day}-${i}`}>
                  {d.hours > 0 && <span className="bar-val">{d.hours}h</span>}
                  <div
                    className="bar"
                    style={{ height: `${Math.max(4, (d.hours / maxBar) * 100)}%` }}
                  />
                  <span className={`bar-day${d.isToday ? ' today' : ''}`}>
                    {d.isToday ? 'TODAY' : d.day}
                  </span>
                </div>
              ))}
            </div>
            <div className="mini-stats">
              <span>
                Avg. Daily: <strong>{avg}h</strong>
              </span>
              <span>
                Best Day: <strong>{best.day} — {best.hours}h</strong>
              </span>
              <span>
                Goal: <strong>25h / week</strong>
              </span>
            </div>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <h3 className="card-title">Domain Readiness</h3>
            <div className="domain-list">
              {domains.map((d) => (
                <div className="domain-row" key={d.subjectId}>
                  <div>
                    <div className="domain-name">{d.name}</div>
                    <div className="track">
                      <div
                        className={`fill ${d.band}`}
                        style={{ width: `${d.score}%` }}
                      />
                    </div>
                  </div>
                  <strong style={{ textAlign: 'right', fontSize: 13 }}>{d.score}%</strong>
                </div>
              ))}
            </div>
            <div className="legend">
              <span>
                <i className="dot" style={{ background: 'var(--strong)' }} /> Strong
              </span>
              <span>
                <i className="dot" style={{ background: 'var(--average)' }} /> Average
              </span>
              <span>
                <i className="dot" style={{ background: 'var(--weak)' }} /> Weak
              </span>
            </div>
          </div>
        </div>

        <div>
          <div className="card">
            <h3 className="card-title">Upcoming</h3>
            <div className="upcoming-item">
              <div>
                <strong>Exam Attempt: {examLabel}</strong>
              </div>
              <span className="tag">{daysLeft} days away</span>
            </div>
            <div className="upcoming-item">
              <Link to="/practice">Practice Questions</Link>
              <span className="tag">Anytime</span>
            </div>
            <div className="upcoming-item">
              <Link to="/mocks">Subject Mock Test</Link>
              <span className="tag">Recommended</span>
            </div>
            <div className="upcoming-item">
              <span>Review Flashcards</span>
              <span className="tag">Today</span>
            </div>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="card-title" style={{ margin: 0 }}>
                Recent Topics
              </h3>
              {recent[0] && (
                <Link className="btn btn-ghost btn-sm" to={`/results/${recent[0].attemptId}`}>
                  VIEW HISTORY
                </Link>
              )}
            </div>
            {recent.length === 0 ? (
              <div className="empty-state">
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--text)' }}>0%</div>
                Start practicing! No data yet
              </div>
            ) : (
              recent.map((r) => (
                <div className="upcoming-item" key={r.attemptId}>
                  <div>
                    <strong>{r.name}</strong>
                    <div className="muted">{r.domain}</div>
                  </div>
                  <strong>{r.progress}%</strong>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
