import type { ActiveSession, Question, SubjectId } from '../../types';
import type { RmatomQuestion } from './types';

function normalizeOptions(raw: RmatomQuestion['options']): [string, string, string, string] {
  const texts = (raw || []).map((o) => {
    if (typeof o === 'string') return o;
    if (o && typeof o === 'object') return String(o.text || o.label || '');
    return String(o ?? '');
  });
  while (texts.length < 4) texts.push('');
  return [texts[0], texts[1], texts[2], texts[3]];
}

function resolveCorrectIndex(q: RmatomQuestion, options: string[]): 0 | 1 | 2 | 3 {
  const ans = q.correctAnswer;
  if (typeof ans === 'number' && ans >= 0 && ans <= 3) return ans as 0 | 1 | 2 | 3;
  if (typeof ans === 'string') {
    const letter = ans.trim().toUpperCase();
    if (['A', 'B', 'C', 'D'].includes(letter)) {
      return (letter.charCodeAt(0) - 65) as 0 | 1 | 2 | 3;
    }
    const idx = options.findIndex((o) => o.trim().toLowerCase() === ans.trim().toLowerCase());
    if (idx >= 0 && idx <= 3) return idx as 0 | 1 | 2 | 3;
    const asNum = Number(ans);
    if (asNum >= 0 && asNum <= 3) return asNum as 0 | 1 | 2 | 3;
    if (asNum >= 1 && asNum <= 4) return (asNum - 1) as 0 | 1 | 2 | 3;
  }
  return 0;
}

function mapDifficulty(d: unknown): 1 | 2 | 3 {
  if (typeof d === 'number' && d >= 1 && d <= 3) return d as 1 | 2 | 3;
  const s = String(d || '').toLowerCase();
  if (s.includes('hard') || s === '3') return 3;
  if (s.includes('easy') || s === '1') return 1;
  return 2;
}

/** Map live API question → CFA Forge Question (white-label session engine). */
export function adaptRemoteQuestion(q: RmatomQuestion, index = 0): Question {
  const options = normalizeOptions(q.options);
  const id = String(q._id || `remote-${index}-${(q.questionText || '').slice(0, 24)}`);
  // Use ethics as placeholder subjectId when unknown — session stores subject names separately
  const subjectId = 'ethics' as SubjectId;
  return {
    id,
    subjectId,
    chapterId: (q.chapterName || 'remote').toLowerCase().replace(/\W+/g, '-').slice(0, 48),
    text: q.questionText || '',
    options,
    correct: resolveCorrectIndex(q, options),
    difficulty: mapDifficulty(q.difficulty),
    explanation: q.solutionText || (q as { solution_text?: string }).solution_text,
    topic: q.topicName || q.subjectName,
  };
}

export function adaptReadingQuizItem(raw: Record<string, unknown>, index: number): Question {
  const q: RmatomQuestion = {
    _id: String(raw._id || `rq-${index}`),
    questionText: String(raw.question_text || raw.questionText || ''),
    options: (raw.options as RmatomQuestion['options']) || [],
    correctAnswer: (raw.correct_answer ?? raw.correctAnswer ?? 0) as string | number,
    solutionText: String(raw.solution_text || raw.solutionText || ''),
    topicName: String(raw.topic_name || raw.topicName || ''),
    subjectName: String(raw.subjectName || ''),
    chapterName: String(raw.chapterName || ''),
    difficulty: raw.difficulty as string | number | undefined,
  };
  return adaptRemoteQuestion(q, index);
}

const remoteBank = new Map<string, Question>();

export function registerRemoteQuestions(questions: Question[]) {
  for (const q of questions) remoteBank.set(q.id, q);
  try {
    const existing = JSON.parse(sessionStorage.getItem('cfa-forge-remote-bank') || '{}') as Record<
      string,
      Question
    >;
    for (const q of questions) existing[q.id] = q;
    sessionStorage.setItem('cfa-forge-remote-bank', JSON.stringify(existing));
  } catch {
    /* ignore */
  }
}

export function getRemoteQuestion(id: string) {
  if (remoteBank.has(id)) return remoteBank.get(id);
  try {
    const existing = JSON.parse(sessionStorage.getItem('cfa-forge-remote-bank') || '{}') as Record<
      string,
      Question
    >;
    const q = existing[id];
    if (q) remoteBank.set(id, q);
    return q;
  } catch {
    return undefined;
  }
}

export function buildRemoteSession(
  questions: Question[],
  opts: {
    type: ActiveSession['type'];
    timed?: boolean;
    minutes?: number;
    curatedId?: string;
  },
): ActiveSession {
  registerRemoteQuestions(questions);
  const now = Date.now();
  const timeLimitSec = opts.timed === false ? undefined : (opts.minutes || 90) * 60;
  return {
    id: `ses-live-${now}`,
    type: opts.type,
    subjectIds: [],
    chapterIds: [...new Set(questions.map((q) => q.chapterId))],
    questionIds: questions.map((q) => q.id),
    answers: Object.fromEntries(questions.map((q) => [q.id, null])),
    flagged: {},
    currentIndex: 0,
    timed: opts.timed !== false,
    timeLimitSec,
    startedAt: new Date(now).toISOString(),
    expiresAt: timeLimitSec ? new Date(now + timeLimitSec * 1000).toISOString() : undefined,
    curatedId: opts.curatedId,
  };
}
