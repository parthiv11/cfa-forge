import { useEffect, useMemo, useState } from 'react';
import { SUBJECTS } from '../data/curriculum';
import { BRAND } from '../lib/brand';
import { cardBack, cardFront, dueCards, reviewCard } from '../lib/flashcards';
import { useProgress } from '../lib/ProgressContext';
import { useLiveData } from '../lib/rmatom/LiveDataContext';
import type { SubjectId } from '../types';

export function Flashcards() {
  const { progress, setProgress } = useProgress();
  const live = useLiveData();
  const [subjectId, setSubjectId] = useState<SubjectId | 'all'>('all');
  const [liveSubject, setLiveSubject] = useState('');
  const [liveCards, setLiveCards] = useState<{ front: string; back: string; id: string }[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (live.flashcardSubjects[0] && !liveSubject) {
      setLiveSubject(live.flashcardSubjects[0].subject);
    }
  }, [live.flashcardSubjects, liveSubject]);

  useEffect(() => {
    if (!live.liveEnabled || !liveSubject) {
      setLiveCards([]);
      return;
    }
    let alive = true;
    void live.api
      .fetchFlashcards(liveSubject)
      .then((rows) => {
        if (!alive) return;
        const cards = (rows || []).flatMap((mod, mi) => {
          const m = mod as { cards?: unknown[]; title?: string; module?: string };
          const list = Array.isArray(m) ? m : m.cards || [mod];
          return (list as Record<string, unknown>[]).map((c, ci) => ({
            id: String(c._id || c.id || `${mi}-${ci}`),
            front: String(c.front || c.question || c.prompt || c.term || JSON.stringify(c).slice(0, 120)),
            back: String(c.back || c.answer || c.definition || c.explanation || ''),
          }));
        });
        setLiveCards(cards.filter((c) => c.front));
        setIdx(0);
        setFlipped(false);
      })
      .catch(() => setLiveCards([]));
    return () => {
      alive = false;
    };
  }, [live, liveSubject]);

  const due = useMemo(
    () => dueCards(progress, subjectId === 'all' ? undefined : subjectId),
    [progress, subjectId],
  );
  const useLiveCards = live.liveEnabled && liveCards.length > 0;
  const card = useLiveCards ? liveCards[idx] || null : due[idx] || null;

  function grade(g: 1 | 2 | 3 | 4) {
    if (!card || useLiveCards) {
      setFlipped(false);
      setIdx((i) => (useLiveCards ? (i + 1) % Math.max(1, liveCards.length) : 0));
      return;
    }
    const q = due[idx];
    if (!q) return;
    const next = reviewCard(progress.flashcards[q.id], g);
    setProgress({
      ...progress,
      flashcards: { ...progress.flashcards, [q.id]: next },
    });
    setFlipped(false);
    setIdx(0);
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">AI Tools</div>
        <h1 className="page-title">Flashcards</h1>
        <p className="page-sub">
          {useLiveCards
            ? `Live cards from ${BRAND.cloudLabel}.`
            : `Spaced repetition from the ${BRAND.name} bank — connect cloud for full modules.`}
        </p>
      </div>

      {live.liveEnabled && live.flashcardSubjects.length > 0 && (
        <div className="card config-card" style={{ marginBottom: 16 }}>
          <label className="config-label">Cloud subject</label>
          <select
            className="config-input"
            value={liveSubject}
            onChange={(e) => setLiveSubject(e.target.value)}
          >
            {live.flashcardSubjects.map((s) => (
              <option key={s.subject} value={s.subject}>
                {s.subject} · {s.totalCards} cards
              </option>
            ))}
          </select>
        </div>
      )}

      {!useLiveCards && (
        <div className="card config-card" style={{ marginBottom: 16 }}>
          <label className="config-label" htmlFor="fc-subject">
            Local subject filter
          </label>
          <select
            id="fc-subject"
            className="config-input"
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value as SubjectId | 'all');
              setIdx(0);
              setFlipped(false);
            }}
          >
            <option value="all">All subjects</option>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <p className="muted" style={{ marginTop: 8 }}>
            {due.length} due today
          </p>
        </div>
      )}

      {!card ? (
        <div className="card">
          <p className="muted">No cards available for this filter.</p>
        </div>
      ) : (
        <div className="card flash-card" onClick={() => setFlipped((f) => !f)} role="button">
          <div className="muted" style={{ marginBottom: 8 }}>
            {idx + 1} / {useLiveCards ? liveCards.length : due.length} · click to flip
          </div>
          <div className="flash-body">
            {flipped
              ? useLiveCards
                ? (card as { back: string }).back
                : cardBack(due[idx])
              : useLiveCards
                ? (card as { front: string }).front
                : cardFront(due[idx])}
          </div>
          {flipped && (
            <div className="flash-grades" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="btn btn-ghost" onClick={() => grade(1)}>
                Again
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => grade(2)}>
                Hard
              </button>
              <button type="button" className="btn btn-primary" onClick={() => grade(3)}>
                Good
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => grade(4)}>
                Easy
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
