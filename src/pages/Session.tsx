import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { getQuestion as getLocalQuestion } from '../data/questions';
import { getRemoteQuestion } from '../lib/rmatom/adapters';

function getQuestion(id: string) {
  return getLocalQuestion(id) || getRemoteQuestion(id);
}
import {
  clearActiveSession,
  completeSession,
  loadProgress,
  patchActiveSession,
} from '../lib/progress';
import { useProgress } from '../lib/ProgressContext';
import { formatDuration } from '../lib/session';

const KEYS = ['A', 'B', 'C', 'D'] as const;

export function Session() {
  const { id } = useParams();
  const { progress, setProgress } = useProgress();
  const navigate = useNavigate();
  const session = progress.activeSession;
  const stemRef = useRef<HTMLParagraphElement>(null);

  const [now, setNow] = useState(Date.now());
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const finishingRef = useRef(false);

  useEffect(() => {
    if (!session?.timed) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [session?.timed]);

  // Warn on tab close / refresh during an active session
  useEffect(() => {
    if (!session || session.id !== id) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [session, id]);

  const remaining = useMemo(() => {
    if (!session?.expiresAt) return null;
    return Math.max(0, Math.floor((new Date(session.expiresAt).getTime() - now) / 1000));
  }, [session?.expiresAt, now]);

  function finishFromSession(active = session) {
    if (!active || finishingRef.current) return;
    finishingRef.current = true;
    const started = new Date(active.startedAt).getTime();
    const durationSec = Math.max(1, Math.round((Date.now() - started) / 1000));
    const attempt = completeSession({
      type: active.type,
      subjectIds: active.subjectIds,
      chapterIds: active.chapterIds,
      questionIds: active.questionIds,
      answers: active.questionIds.map((questionId) => {
        const q = getQuestion(questionId)!;
        return {
          questionId,
          selected: active.answers[questionId] ?? null,
          correct: q.correct,
          flagged: !!active.flagged[questionId],
        };
      }),
      durationSec,
      timed: active.timed,
      timeLimitSec: active.timeLimitSec,
      startedAt: active.startedAt,
      curatedId: active.curatedId,
    });
    // Navigate before clearing so Session's missing-session redirect doesn't win the race.
    navigate(`/results/${attempt.id}`, { replace: true });
    setProgress(loadProgress());
  }

  useEffect(() => {
    if (remaining !== 0 || !session || session.id !== id) return;
    finishFromSession(session);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  useEffect(() => {
    if (!session || session.id !== id) return;

    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (confirmSubmit || confirmAbandon) return;
      const currentId = session!.questionIds[session!.currentIndex];

      if (e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        const idx = (Number(e.key) - 1) as 0 | 1 | 2 | 3;
        setProgress(patchActiveSession({ answers: { ...session!.answers, [currentId]: idx } }));
      } else if (['a', 'b', 'c', 'd', 'A', 'B', 'C', 'D'].includes(e.key)) {
        e.preventDefault();
        const idx = KEYS.indexOf(e.key.toUpperCase() as (typeof KEYS)[number]) as 0 | 1 | 2 | 3;
        setProgress(patchActiveSession({ answers: { ...session!.answers, [currentId]: idx } }));
      } else if ((e.key === 'ArrowRight' || e.key === 'j') && session!.currentIndex < session!.questionIds.length - 1) {
        e.preventDefault();
        setProgress(patchActiveSession({ currentIndex: session!.currentIndex + 1 }));
      } else if ((e.key === 'ArrowLeft' || e.key === 'k') && session!.currentIndex > 0) {
        e.preventDefault();
        setProgress(patchActiveSession({ currentIndex: session!.currentIndex - 1 }));
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setProgress(
          patchActiveSession({
            flagged: { ...session!.flagged, [currentId]: !session!.flagged[currentId] },
          }),
        );
      } else if (e.key === 'Enter' && session!.currentIndex === session!.questionIds.length - 1) {
        setConfirmSubmit(true);
      }
    }

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, id, setProgress, confirmSubmit, confirmAbandon]);

  useEffect(() => {
    stemRef.current?.focus({ preventScroll: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [session?.currentIndex]);

  if ((!session || session.id !== id) && !finishingRef.current) {
    return <Navigate to="/" replace />;
  }

  if (!session || session.id !== id) {
    return (
      <div className="page">
        <p className="muted">Saving your results…</p>
      </div>
    );
  }

  const qid = session.questionIds[session.currentIndex];
  const question = getQuestion(qid);
  if (!question) {
    return (
      <div className="page">
        <div className="card">
          Question missing from the bank (it may have been removed).{' '}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setProgress(clearActiveSession())}>
            Clear session
          </button>{' '}
          <Link to="/">Go home</Link>
        </div>
      </div>
    );
  }

  const answeredCount = Object.values(session.answers).filter((a) => a !== null).length;
  const flaggedCount = Object.values(session.flagged).filter(Boolean).length;
  const progressPct = Math.round(((session.currentIndex + 1) / session.questionIds.length) * 100);
  const timerUrgent = remaining !== null && remaining <= 60;

  function selectOption(idx: 0 | 1 | 2 | 3) {
    setProgress(patchActiveSession({ answers: { ...session!.answers, [qid]: idx } }));
  }

  function go(index: number) {
    setProgress(patchActiveSession({ currentIndex: index }));
  }

  function toggleFlag() {
    setProgress(
      patchActiveSession({
        flagged: { ...session!.flagged, [qid]: !session!.flagged[qid] },
      }),
    );
  }

  function finish() {
    finishFromSession(session);
  }

  function abandon() {
    setProgress(clearActiveSession());
    navigate('/');
  }

  return (
    <div className="page">
      <div className="session-progress-track" aria-hidden>
        <div className="session-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="q-meta" style={{ marginBottom: 12 }}>
        <div>
          <strong>
            {session.type === 'subject_mock'
              ? 'Subject Mock'
              : session.type === 'weekly'
                ? 'Weekly Test'
                : session.type === 'full_mock'
                  ? 'Full Mock'
                  : 'Chapterwise Practice'}
          </strong>
          <span className="muted">
            {' '}
            · Question {session.currentIndex + 1} of {session.questionIds.length}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <span className="muted">
            {answeredCount} answered
            {flaggedCount ? ` · ${flaggedCount} flagged` : ''}
          </span>
          {remaining !== null && (
            <span className={`timer${timerUrgent ? ' urgent' : ''}`} aria-live="polite">
              {formatDuration(remaining)}
            </span>
          )}
        </div>
      </div>

      <div className="session-layout">
        <div className="card q-card">
          {question.topic && (
            <div className="muted" style={{ marginBottom: 8 }}>
              {question.topic}
            </div>
          )}
          <p className="q-text" ref={stemRef} tabIndex={-1}>
            {question.text}
          </p>
          <div className="options" role="radiogroup" aria-label="Answer choices">
            {question.options.map((opt, i) => (
              <button
                key={`${qid}-${i}`}
                type="button"
                role="radio"
                aria-checked={session.answers[qid] === i}
                className={`option${session.answers[qid] === i ? ' selected' : ''}`}
                onClick={() => selectOption(i as 0 | 1 | 2 | 3)}
              >
                <span className="option-key">{KEYS[i]}</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>

          <div className="session-nav">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={session.currentIndex === 0}
              onClick={() => go(session.currentIndex - 1)}
            >
              ← Prev
            </button>
            <button type="button" className="btn btn-ghost" onClick={toggleFlag}>
              {session.flagged[qid] ? 'Unflag' : 'Flag'}
            </button>
            {session.currentIndex < session.questionIds.length - 1 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => go(session.currentIndex + 1)}
              >
                Next →
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => setConfirmSubmit(true)}>
                Submit
              </button>
            )}
          </div>
          <p className="muted" style={{ marginTop: 12 }}>
            Shortcuts: A–D / 1–4 answer · ← → navigate · F flag · answers auto-save
          </p>
        </div>

        <div className="card">
          <h3 className="card-title">Navigator</h3>
          <div className="nav-grid">
            {session.questionIds.map((qidItem, i) => (
              <button
                key={`${qidItem}-${i}`}
                type="button"
                aria-label={`Question ${i + 1}${session.answers[qidItem] !== null ? ', answered' : ''}${session.flagged[qidItem] ? ', flagged' : ''}`}
                className={`nav-q${i === session.currentIndex ? ' current' : ''}${session.answers[qidItem] !== null ? ' answered' : ''}${session.flagged[qidItem] ? ' flagged' : ''}`}
                onClick={() => go(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 14 }}
            onClick={() => setConfirmSubmit(true)}
          >
            Submit test
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ width: '100%', marginTop: 8 }}
            onClick={() => setConfirmAbandon(true)}
          >
            Exit without scoring
          </button>
        </div>
      </div>

      {confirmSubmit && (
        <div className="sticky-bar" style={{ marginTop: 16 }} role="dialog" aria-modal="true">
          <div>
            <strong>Submit this session?</strong>
            <div className="muted">
              {answeredCount}/{session.questionIds.length} answered
              {session.questionIds.length - answeredCount > 0
                ? ` · ${session.questionIds.length - answeredCount} blank count as incorrect`
                : ''}
              .
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmSubmit(false)}>
              Keep practicing
            </button>
            <button type="button" className="btn btn-primary" onClick={finish}>
              Confirm submit
            </button>
          </div>
        </div>
      )}

      {confirmAbandon && (
        <div className="sticky-bar" style={{ marginTop: 16 }} role="dialog" aria-modal="true">
          <div>
            <strong>Exit without saving a score?</strong>
            <div className="muted">Answers in this session will be discarded (history is kept).</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmAbandon(false)}>
              Stay
            </button>
            <button type="button" className="btn btn-primary" onClick={abandon}>
              Discard session
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
