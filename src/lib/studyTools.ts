import type { ProgressState, SubjectId } from '../types';
import { getAllQuestions } from '../data/questions';
import { SUBJECTS } from '../data/curriculum';

export function summaryForSubject(subjectId: SubjectId) {
  const subject = SUBJECTS.find((s) => s.id === subjectId);
  const qs = getAllQuestions().filter((q) => q.subjectId === subjectId && q.explanation);
  const byTopic = new Map<string, string[]>();
  for (const q of qs) {
    const t = q.topic || 'General';
    const list = byTopic.get(t) || [];
    if (list.length < 3) list.push(`• ${q.options[q.correct]} — ${q.explanation}`);
    byTopic.set(t, list);
  }
  return {
    title: subject?.name || subjectId,
    chapters: subject?.chapters.map((c) => c.title) || [],
    topics: [...byTopic.entries()].map(([topic, bullets]) => ({ topic, bullets })),
  };
}

export function revisionSheet(subjectId: SubjectId, state: ProgressState) {
  const summary = summaryForSubject(subjectId);
  const related = state.attempts.filter((a) => a.subjectIds.includes(subjectId)).slice(0, 5);
  const weakFlags = related.filter((a) => a.accuracy < 60);
  return {
    ...summary,
    recentAccuracy: related.length
      ? Math.round(related.reduce((n, a) => n + a.accuracy, 0) / related.length)
      : null,
    focusNote: weakFlags.length
      ? `Recent attempts under 60%: ${weakFlags.length}. Revisit flashcards and chapterwise drills.`
      : 'Keep rotating timed sets to lock retention.',
  };
}
