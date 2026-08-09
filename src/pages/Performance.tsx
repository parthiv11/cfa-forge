import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { BRAND } from '../lib/brand';
import { questionBankStats } from '../data/questions';
import { buildAnalyticsMe } from '../lib/analytics';
import { useProgress } from '../lib/ProgressContext';
import { useLiveData } from '../lib/rmatom/LiveDataContext';
import { formatAttemptLabel } from '../lib/progress';
import { formatDuration } from '../lib/session';

export function Performance() {
  const { progress } = useProgress();
  const live = useLiveData();
  const local = useMemo(() => buildAnalyticsMe(progress), [progress]);
  const bank = questionBankStats();
  const attempts = progress.attempts;

  const me = live.analytics;
  const useLive = Boolean(live.liveEnabled && me);

  const totals = useLive
    ? {
        attempted: me!.totalQuestionsAttempted,
        correct: me!.totalCorrectAnswers,
        accuracy: me!.overallAccuracy,
        studyMin: Math.round(me!.totalStudyTimeSeconds / 60),
        mocks: me!.totalMocksCompleted,
        videos: me!.totalVideosWatched,
        cards: me!.totalFlashcardsReviewed,
      }
    : {
        attempted: local.totalQuestionsAttempted,
        correct: local.totalCorrectAnswers,
        accuracy: local.overallAccuracy,
        studyMin: Math.round(local.totalStudyTimeSeconds / 60),
        mocks: local.totalMocksCompleted,
        videos: local.totalVideosWatched,
        cards: local.totalFlashcardsReviewed,
      };

  const daily = useLive ? me!.dailyActivity : local.dailyActivity;
  const last7 = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    const day = daily.find((x) => x.date === key);
    return {
      key,
      minutes: Math.round((day?.studyTimeSeconds || 0) / 60),
      questions: day?.questionsAttempted || 0,
    };
  });
  const maxMin = Math.max(1, ...last7.map((d) => d.minutes));

  const domains = useLive
    ? live.domainReadiness.map((d) => ({
        name: d.subjectName,
        score: Math.round(Number(d.readiness) || 0),
        band:
          Number(d.readiness) >= 70 ? 'strong' : Number(d.readiness) >= 45 ? 'average' : 'weak',
        answered: 0,
      }))
    : local.subjectPerformance.map((d) => ({
        name: d.name,
        score: d.accuracy,
        band: d.band,
        answered: d.questionsAttempted,
      }));

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">Analytics</div>
        <h1 className="page-title">Performance</h1>
        <p className="page-sub">
          {useLive
            ? `Live ${BRAND.cloudLabel} analytics for ${live.user?.name || 'you'}.`
            : `Local ${BRAND.name} analytics — connect ${BRAND.cloudLabel} in Settings for account stats.`}
        </p>
      </div>

      <div className="results-summary">
        <div className="metric">
          <strong>{totals.attempted}</strong>
          <span className="muted">Questions attempted</span>
        </div>
        <div className="metric">
          <strong>{totals.accuracy}%</strong>
          <span className="muted">Overall accuracy</span>
        </div>
        <div className="metric">
          <strong>{totals.correct}</strong>
          <span className="muted">Correct answers</span>
        </div>
        <div className="metric">
          <strong>{totals.studyMin}</strong>
          <span className="muted">Study minutes</span>
        </div>
      </div>

      <div className="results-summary" style={{ marginTop: 12 }}>
        <div className="metric">
          <strong>{totals.mocks}</strong>
          <span className="muted">Mocks completed</span>
        </div>
        <div className="metric">
          <strong>{totals.videos}</strong>
          <span className="muted">Videos completed</span>
        </div>
        <div className="metric">
          <strong>{totals.cards}</strong>
          <span className="muted">Flashcard reviews</span>
        </div>
        <div className="metric">
          <strong>{progress.streak}</strong>
          <span className="muted">Day streak</span>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, marginTop: 16 }}>
        <h3 className="card-title">Daily activity</h3>
        <div className="study-bars">
          {last7.map((d) => (
            <div key={d.key} className="study-bar-col">
              <div className="study-bar-track">
                <div
                  className="study-bar-fill"
                  style={{ height: `${Math.round((d.minutes / maxMin) * 100)}%` }}
                />
              </div>
              <span className="muted">{d.key.slice(5)}</span>
              <span className="muted">{d.minutes}m</span>
              <span className="muted">{d.questions}q</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Subject performance</h3>
          <div className="domain-list">
            {domains.map((d) => (
              <div className="domain-row" key={d.name}>
                <div>
                  <div className="domain-name">{d.name}</div>
                  <div className="track">
                    <div className={`fill ${d.band}`} style={{ width: `${d.score}%` }} />
                  </div>
                </div>
                <strong style={{ textAlign: 'right', fontSize: 13 }}>{d.score}%</strong>
              </div>
            ))}
            {!domains.length && <p className="muted">No subject data yet.</p>}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Coverage</h3>
          <ul className="muted" style={{ lineHeight: 1.8, margin: 0, paddingLeft: 18 }}>
            <li>
              {BRAND.cloudLabel}: {live.subjects.length} subjects · {live.videos.length}+ videos
            </li>
            <li>
              Local bank fallback: {bank.total} MCQs
            </li>
          </ul>
          <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
            <Link className="btn btn-ghost btn-sm" to="/practice">
              Practice
            </Link>
            <Link className="btn btn-ghost btn-sm" to="/mocks">
              Mocks
            </Link>
            <Link className="btn btn-ghost btn-sm" to="/settings">
              Connect cloud
            </Link>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 className="card-title">Local quiz history ({BRAND.short})</h3>
        {!attempts.length ? (
          <p className="muted">No local attempts yet.</p>
        ) : (
          <div className="history-list">
            {attempts.map((a) => (
              <Link key={a.id} className="history-row" to={`/results/${a.id}`}>
                <div>
                  <strong>{formatAttemptLabel(a)}</strong>
                  <div className="muted">
                    {new Date(a.completedAt).toLocaleString()} · {formatDuration(a.durationSec)}
                  </div>
                </div>
                <strong>
                  {a.score}/{a.total} · {a.accuracy}%
                </strong>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
