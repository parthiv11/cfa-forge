import type { ActiveSession, AttemptType, PracticeConfig, SubjectId } from '../types';
import { questionsForChapters, questionsForSubject } from '../data/questions';
import { SUBJECTS } from '../data/curriculum';
import type { Question } from '../types';
import { DEFAULT_PRACTICE_CONFIG } from './config';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Sample `count` questions; with replacement if the pool is smaller. */
export function sampleQuestions(pool: Question[], count: number): Question[] {
  if (pool.length === 0) return [];
  if (pool.length >= count) return shuffle(pool).slice(0, count);
  const out: Question[] = [];
  while (out.length < count) {
    out.push(...shuffle(pool));
  }
  return out.slice(0, count);
}

function pickQuestions(pool: Question[], count: number, allowReuse: boolean) {
  if (pool.length === 0) return [];
  if (allowReuse) return sampleQuestions(pool, count);
  return shuffle(pool).slice(0, Math.min(count, pool.length));
}

export function resolveSessionSize(
  available: number,
  requested: number,
  allowReuse: boolean,
) {
  if (available <= 0) return 0;
  if (allowReuse) return requested;
  return Math.min(requested, available);
}

export function buildChapterwiseSession(
  chapterIds: string[],
  config: Partial<PracticeConfig> = {},
): ActiveSession {
  const cfg = { ...DEFAULT_PRACTICE_CONFIG, ...config };
  const pool = questionsForChapters(chapterIds);
  const count = resolveSessionSize(
    pool.length,
    cfg.chapterwiseQuestionCount,
    cfg.allowQuestionReuse,
  );
  const picked = pickQuestions(pool, count, cfg.allowQuestionReuse);
  const subjectIds = [...new Set(picked.map((q) => q.subjectId))] as SubjectId[];
  const now = Date.now();
  const timed = cfg.chapterwiseTimed;
  const timeLimitSec = timed ? cfg.chapterwiseMinutes * 60 : undefined;
  return {
    id: `ses-${now}`,
    type: 'chapterwise' as AttemptType,
    subjectIds,
    chapterIds,
    questionIds: picked.map((q) => q.id),
    answers: Object.fromEntries(picked.map((q) => [q.id, null])),
    flagged: {},
    currentIndex: 0,
    timed,
    timeLimitSec,
    startedAt: new Date(now).toISOString(),
    expiresAt: timeLimitSec ? new Date(now + timeLimitSec * 1000).toISOString() : undefined,
  };
}

export function buildSubjectMockSession(
  subjectId: SubjectId,
  config: Partial<PracticeConfig> = {},
): ActiveSession {
  const cfg = { ...DEFAULT_PRACTICE_CONFIG, ...config };
  const pool = questionsForSubject(subjectId);
  const count = resolveSessionSize(
    pool.length,
    cfg.subjectMockQuestionCount,
    cfg.allowQuestionReuse,
  );
  const picked = pickQuestions(pool, count, cfg.allowQuestionReuse);
  const now = Date.now();
  const timeLimitSec = cfg.subjectMockMinutes * 60;
  return {
    id: `ses-${now}`,
    type: 'subject_mock',
    subjectIds: [subjectId],
    chapterIds: [...new Set(picked.map((q) => q.chapterId))],
    questionIds: picked.map((q) => q.id),
    answers: Object.fromEntries(picked.map((q) => [q.id, null])),
    flagged: {},
    currentIndex: 0,
    timed: true,
    timeLimitSec,
    startedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + timeLimitSec * 1000).toISOString(),
  };
}

/** Curated weekly mix: samples evenly across subjects when possible. */
export function buildWeeklySession(config: Partial<PracticeConfig> = {}): ActiveSession {
  const cfg = { ...DEFAULT_PRACTICE_CONFIG, ...config };
  const bySubject = SUBJECTS.map((s) => questionsForSubject(s.id)).filter((p) => p.length > 0);
  const pool: Question[] = [];
  // Round-robin one from each subject until we have enough unique items, then sample
  let i = 0;
  const cursors = bySubject.map(() => 0);
  const shuffledSubjects = bySubject.map((p) => shuffle(p));
  while (pool.length < Math.min(cfg.weeklyQuestionCount * 2, shuffledSubjects.reduce((n, p) => n + p.length, 0))) {
    let added = false;
    for (let s = 0; s < shuffledSubjects.length; s++) {
      const idx = (i + s) % shuffledSubjects.length;
      const list = shuffledSubjects[idx];
      const c = cursors[idx];
      if (c < list.length) {
        pool.push(list[c]);
        cursors[idx] = c + 1;
        added = true;
      }
    }
    if (!added) break;
    i++;
  }
  const uniquePool = pool.length ? pool : QUESTIONS_FALLBACK();
  const count = resolveSessionSize(uniquePool.length, cfg.weeklyQuestionCount, cfg.allowQuestionReuse);
  const picked = pickQuestions(uniquePool, count, cfg.allowQuestionReuse);
  const now = Date.now();
  const timeLimitSec = cfg.weeklyMinutes * 60;
  return {
    id: `ses-${now}`,
    type: 'weekly',
    subjectIds: [...new Set(picked.map((q) => q.subjectId))] as SubjectId[],
    chapterIds: [...new Set(picked.map((q) => q.chapterId))],
    questionIds: picked.map((q) => q.id),
    answers: Object.fromEntries(picked.map((q) => [q.id, null])),
    flagged: {},
    currentIndex: 0,
    timed: true,
    timeLimitSec,
    startedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + timeLimitSec * 1000).toISOString(),
  };
}

function QUESTIONS_FALLBACK() {
  return SUBJECTS.flatMap((s) => questionsForSubject(s.id));
}

/** Full exam-length mock across every subject. */
export function buildFullMockSession(config: Partial<PracticeConfig> = {}): ActiveSession {
  const cfg = { ...DEFAULT_PRACTICE_CONFIG, ...config };
  const pool = QUESTIONS_FALLBACK();
  const count = resolveSessionSize(pool.length, cfg.fullMockQuestionCount, cfg.allowQuestionReuse);
  const picked = pickQuestions(pool, count, cfg.allowQuestionReuse);
  const now = Date.now();
  const timeLimitSec = cfg.fullMockMinutes * 60;
  return {
    id: `ses-${now}`,
    type: 'full_mock',
    subjectIds: [...new Set(picked.map((q) => q.subjectId))] as SubjectId[],
    chapterIds: [...new Set(picked.map((q) => q.chapterId))],
    questionIds: picked.map((q) => q.id),
    answers: Object.fromEntries(picked.map((q) => [q.id, null])),
    flagged: {},
    currentIndex: 0,
    timed: true,
    timeLimitSec,
    startedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + timeLimitSec * 1000).toISOString(),
  };
}

export function buildCuratedSession(
  curated: {
    id: string;
    subjectIds: SubjectId[];
    questionCount: number;
    minutes: number;
  },
  config: Partial<PracticeConfig> = {},
): ActiveSession {
  const cfg = { ...DEFAULT_PRACTICE_CONFIG, ...config };
  const pool = curated.subjectIds.flatMap((id) => questionsForSubject(id));
  const count = resolveSessionSize(pool.length, curated.questionCount, cfg.allowQuestionReuse);
  const picked = pickQuestions(pool, count, cfg.allowQuestionReuse);
  const now = Date.now();
  const timeLimitSec = curated.minutes * 60;
  return {
    id: `ses-${now}`,
    type: 'curated',
    subjectIds: curated.subjectIds,
    chapterIds: [...new Set(picked.map((q) => q.chapterId))],
    questionIds: picked.map((q) => q.id),
    answers: Object.fromEntries(picked.map((q) => [q.id, null])),
    flagged: {},
    currentIndex: 0,
    timed: true,
    timeLimitSec,
    startedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + timeLimitSec * 1000).toISOString(),
    curatedId: curated.id,
  };
}

export function formatDuration(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  const h = Math.floor(m / 60);
  if (h > 0) return `${h}:${String(m % 60).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  return `${m}:${String(r).padStart(2, '0')}`;
}
