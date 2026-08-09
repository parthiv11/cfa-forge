import type { FlashcardSRS, ProgressState, Question } from '../types';
import { getAllQuestions } from '../data/questions';

function today() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(isoDate: string, days: number) {
  const d = new Date(isoDate + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function defaultSRS(): FlashcardSRS {
  return { due: today(), intervalDays: 0, ease: 2.5, reps: 0, lapses: 0 };
}

export function cardsFromQuestions(subjectId?: string): Question[] {
  const all = getAllQuestions();
  const pool = subjectId ? all.filter((q) => q.subjectId === subjectId) : all;
  return pool.filter((q) => q.explanation || q.options[q.correct]);
}

export function dueCards(state: ProgressState, subjectId?: string): Question[] {
  const t = today();
  return cardsFromQuestions(subjectId).filter((q) => {
    const srs = state.flashcards[q.id];
    if (!srs) return true;
    return srs.due <= t;
  });
}

/** SM-2–ish grade: 1 again, 2 hard, 3 good, 4 easy */
export function reviewCard(prev: FlashcardSRS | undefined, grade: 1 | 2 | 3 | 4): FlashcardSRS {
  const s = prev ? { ...prev } : defaultSRS();
  if (grade === 1) {
    s.reps = 0;
    s.lapses += 1;
    s.intervalDays = 0;
    s.due = today();
    s.ease = Math.max(1.3, s.ease - 0.2);
    return s;
  }
  if (s.reps === 0) s.intervalDays = grade === 2 ? 1 : grade === 3 ? 1 : 2;
  else if (s.reps === 1) s.intervalDays = grade === 2 ? 3 : grade === 3 ? 6 : 8;
  else s.intervalDays = Math.max(1, Math.round(s.intervalDays * s.ease * (grade === 2 ? 0.9 : grade === 4 ? 1.3 : 1)));
  s.reps += 1;
  if (grade === 2) s.ease = Math.max(1.3, s.ease - 0.05);
  if (grade === 4) s.ease = Math.min(3.5, s.ease + 0.05);
  s.due = addDays(today(), s.intervalDays);
  return s;
}

export function cardFront(q: Question) {
  return q.text;
}

export function cardBack(q: Question) {
  const ans = q.options[q.correct];
  return q.explanation ? `${ans}\n\n${q.explanation}` : ans;
}
