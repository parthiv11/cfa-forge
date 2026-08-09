import type {
  ActiveSession,
  Attempt,
  AttemptAnswer,
  AttemptType,
  ChatMessage,
  DomainReadiness,
  FlashcardSRS,
  PracticeConfig,
  ProgressState,
  StudyTask,
  SubjectId,
  VideoProgressEntry,
  WorkspaceDoc,
} from '../types';
import { SUBJECTS } from '../data/curriculum';
import { DEFAULT_PRACTICE_CONFIG, normalizePracticeConfig } from './config';

export const STORAGE_KEY = 'cfa-workspace-progress-v1';
export const PROGRESS_VERSION = 3;

const SUBJECT_IDS = new Set(SUBJECTS.map((s) => s.id));

export type SaveResult = { ok: true } | { ok: false; error: string };

const defaultState = (): ProgressState => ({
  version: PROGRESS_VERSION,
  updatedAt: new Date().toISOString(),
  userName: 'Learner',
  examDate: '2027-02-01',
  streak: 0,
  lastStudyDate: null,
  studyMinutesByDay: {},
  attempts: [],
  activeSession: null,
  dark: false,
  practiceConfig: { ...DEFAULT_PRACTICE_CONFIG },
  lastPracticeSubjects: [],
  lastPracticeChapters: [],
  lastMockSubjectId: null,
  lastCuratedId: null,
  sidebarCollapsed: false,
  flashcards: {},
  workspaceDocs: [],
  videoProgress: {},
  studyTasks: [],
  chatMessages: [],
});

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayISO() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function isSubjectId(v: unknown): v is SubjectId {
  return typeof v === 'string' && SUBJECT_IDS.has(v as SubjectId);
}

function sanitizeStudyMinutes(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) out[k] = Math.round(n);
  }
  return out;
}

function sanitizeAnswer(raw: unknown): AttemptAnswer | null {
  if (!raw || typeof raw !== 'object') return null;
  const a = raw as Record<string, unknown>;
  if (typeof a.questionId !== 'string') return null;
  const selected =
    a.selected === null || a.selected === 0 || a.selected === 1 || a.selected === 2 || a.selected === 3
      ? (a.selected as 0 | 1 | 2 | 3 | null)
      : null;
  const correct =
    a.correct === 0 || a.correct === 1 || a.correct === 2 || a.correct === 3
      ? a.correct
      : null;
  if (correct === null) return null;
  return {
    questionId: a.questionId,
    selected,
    correct,
    flagged: Boolean(a.flagged),
  };
}

function sanitizeAttempt(raw: unknown): Attempt | null {
  if (!raw || typeof raw !== 'object') return null;
  const a = raw as Record<string, unknown>;
  if (typeof a.id !== 'string') return null;
  if (
    a.type !== 'chapterwise' &&
    a.type !== 'subject_mock' &&
    a.type !== 'weekly' &&
    a.type !== 'full_mock' &&
    a.type !== 'curated'
  )
    return null;
  const subjectIds = Array.isArray(a.subjectIds) ? a.subjectIds.filter(isSubjectId) : [];
  const chapterIds = Array.isArray(a.chapterIds)
    ? a.chapterIds.filter((c): c is string => typeof c === 'string')
    : [];
  const questionIds = Array.isArray(a.questionIds)
    ? a.questionIds.filter((c): c is string => typeof c === 'string')
    : [];
  const answers = Array.isArray(a.answers)
    ? a.answers.map(sanitizeAnswer).filter((x): x is AttemptAnswer => !!x)
    : [];
  const score = Number(a.score);
  const total = Number(a.total);
  const accuracy = Number(a.accuracy);
  const durationSec = Number(a.durationSec);
  if (!Number.isFinite(score) || !Number.isFinite(total)) return null;
  return {
    id: a.id,
    type: a.type,
    subjectIds,
    chapterIds,
    questionIds,
    answers,
    score: Math.max(0, Math.round(score)),
    total: Math.max(0, Math.round(total)),
    accuracy: Number.isFinite(accuracy) ? Math.min(100, Math.max(0, Math.round(accuracy))) : 0,
    durationSec: Number.isFinite(durationSec) ? Math.max(0, Math.round(durationSec)) : 0,
    timed: Boolean(a.timed),
    timeLimitSec: typeof a.timeLimitSec === 'number' ? a.timeLimitSec : undefined,
    startedAt: typeof a.startedAt === 'string' ? a.startedAt : new Date().toISOString(),
    completedAt: typeof a.completedAt === 'string' ? a.completedAt : new Date().toISOString(),
    curatedId: typeof a.curatedId === 'string' ? a.curatedId : undefined,
  };
}

function sanitizeActiveSession(raw: unknown): ActiveSession | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Record<string, unknown>;
  if (typeof s.id !== 'string') return null;
  if (
    s.type !== 'chapterwise' &&
    s.type !== 'subject_mock' &&
    s.type !== 'weekly' &&
    s.type !== 'full_mock' &&
    s.type !== 'curated'
  )
    return null;
  const questionIds = Array.isArray(s.questionIds)
    ? s.questionIds.filter((c): c is string => typeof c === 'string')
    : [];
  if (!questionIds.length) return null;
  const answersRaw =
    s.answers && typeof s.answers === 'object' ? (s.answers as Record<string, unknown>) : {};
  const answers: Record<string, 0 | 1 | 2 | 3 | null> = {};
  for (const id of questionIds) {
    const v = answersRaw[id];
    answers[id] =
      v === 0 || v === 1 || v === 2 || v === 3 || v === null ? (v as 0 | 1 | 2 | 3 | null) : null;
  }
  const flaggedRaw =
    s.flagged && typeof s.flagged === 'object' ? (s.flagged as Record<string, unknown>) : {};
  const flagged: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(flaggedRaw)) flagged[k] = Boolean(v);

  const currentIndex = Number(s.currentIndex);
  return {
    id: s.id,
    type: s.type as AttemptType,
    subjectIds: Array.isArray(s.subjectIds) ? s.subjectIds.filter(isSubjectId) : [],
    chapterIds: Array.isArray(s.chapterIds)
      ? s.chapterIds.filter((c): c is string => typeof c === 'string')
      : [],
    questionIds,
    answers,
    flagged,
    currentIndex: Number.isFinite(currentIndex)
      ? Math.min(questionIds.length - 1, Math.max(0, Math.round(currentIndex)))
      : 0,
    timed: Boolean(s.timed),
    timeLimitSec: typeof s.timeLimitSec === 'number' ? s.timeLimitSec : undefined,
    startedAt: typeof s.startedAt === 'string' ? s.startedAt : new Date().toISOString(),
    expiresAt: typeof s.expiresAt === 'string' ? s.expiresAt : undefined,
    curatedId: typeof s.curatedId === 'string' ? s.curatedId : undefined,
  };
}

function sanitizeFlashcards(raw: unknown): Record<string, FlashcardSRS> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, FlashcardSRS> = {};
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue;
    const f = v as Record<string, unknown>;
    const due = typeof f.due === 'string' ? f.due : new Date().toISOString().slice(0, 10);
    const intervalDays = Math.max(0, Number(f.intervalDays) || 0);
    const ease = Math.min(3.5, Math.max(1.3, Number(f.ease) || 2.5));
    const reps = Math.max(0, Math.round(Number(f.reps) || 0));
    const lapses = Math.max(0, Math.round(Number(f.lapses) || 0));
    out[id] = { due, intervalDays, ease, reps, lapses };
  }
  return out;
}

function sanitizeWorkspaceDocs(raw: unknown): WorkspaceDoc[] {
  if (!Array.isArray(raw)) return [];
  const out: WorkspaceDoc[] = [];
  for (const d of raw) {
    if (!d || typeof d !== 'object') continue;
    const x = d as Record<string, unknown>;
    if (typeof x.id !== 'string' || typeof x.name !== 'string' || typeof x.text !== 'string')
      continue;
    out.push({
      id: x.id,
      name: x.name.slice(0, 120),
      text: x.text.slice(0, 200_000),
      subjectId: isSubjectId(x.subjectId) ? x.subjectId : null,
      createdAt: typeof x.createdAt === 'string' ? x.createdAt : new Date().toISOString(),
      updatedAt: typeof x.updatedAt === 'string' ? x.updatedAt : new Date().toISOString(),
    });
    if (out.length >= 50) break;
  }
  return out;
}

function sanitizeVideoProgress(raw: unknown): Record<string, VideoProgressEntry> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, VideoProgressEntry> = {};
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue;
    const x = v as Record<string, unknown>;
    out[id] = {
      positionSec: Math.max(0, Math.round(Number(x.positionSec) || 0)),
      completed: Boolean(x.completed),
      updatedAt: typeof x.updatedAt === 'string' ? x.updatedAt : new Date().toISOString(),
    };
  }
  return out;
}

function sanitizeStudyTasks(raw: unknown): StudyTask[] {
  if (!Array.isArray(raw)) return [];
  const kinds = new Set(['practice', 'mock', 'flashcards', 'reading', 'video', 'other']);
  const out: StudyTask[] = [];
  for (const t of raw) {
    if (!t || typeof t !== 'object') continue;
    const x = t as Record<string, unknown>;
    if (typeof x.id !== 'string' || typeof x.title !== 'string') continue;
    const kind =
      typeof x.kind === 'string' && kinds.has(x.kind) ? (x.kind as StudyTask['kind']) : 'other';
    out.push({
      id: x.id,
      title: x.title.slice(0, 160),
      dueDate:
        typeof x.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.dueDate)
          ? x.dueDate
          : new Date().toISOString().slice(0, 10),
      done: Boolean(x.done),
      subjectId: isSubjectId(x.subjectId) ? x.subjectId : null,
      kind,
    });
    if (out.length >= 200) break;
  }
  return out;
}

function sanitizeChatMessages(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  const out: ChatMessage[] = [];
  for (const m of raw) {
    if (!m || typeof m !== 'object') continue;
    const x = m as Record<string, unknown>;
    if (typeof x.id !== 'string' || typeof x.content !== 'string') continue;
    if (x.role !== 'user' && x.role !== 'assistant' && x.role !== 'system') continue;
    const msg: ChatMessage = {
      id: x.id,
      role: x.role,
      content: x.content.slice(0, 20_000),
      createdAt: typeof x.createdAt === 'string' ? x.createdAt : new Date().toISOString(),
    };
    if (Array.isArray(x.citations)) {
      msg.citations = x.citations.filter((c): c is string => typeof c === 'string').slice(0, 10);
    }
    out.push(msg);
  }
  return out.slice(-80);
}

export function normalizeProgress(raw: unknown): ProgressState {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  const p = raw as Partial<ProgressState> & Record<string, unknown>;

  const userName =
    typeof p.userName === 'string' && p.userName.length
      ? p.userName.slice(0, 40)
      : base.userName;
  const examDate =
    typeof p.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.examDate)
      ? p.examDate
      : base.examDate;

  const attempts = Array.isArray(p.attempts)
    ? p.attempts.map(sanitizeAttempt).filter((a): a is Attempt => !!a).slice(0, 100)
    : [];

  const lastPracticeSubjects = Array.isArray(p.lastPracticeSubjects)
    ? p.lastPracticeSubjects.filter(isSubjectId)
    : [];
  const lastPracticeChapters = Array.isArray(p.lastPracticeChapters)
    ? p.lastPracticeChapters.filter((c): c is string => typeof c === 'string')
    : [];

  return {
    ...base,
    version: PROGRESS_VERSION,
    updatedAt:
      typeof p.updatedAt === 'string' && p.updatedAt ? p.updatedAt : base.updatedAt,
    userName,
    examDate,
    streak: Math.max(0, Math.round(Number(p.streak) || 0)),
    lastStudyDate:
      typeof p.lastStudyDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.lastStudyDate)
        ? p.lastStudyDate
        : null,
    studyMinutesByDay: sanitizeStudyMinutes(p.studyMinutesByDay),
    attempts,
    activeSession: sanitizeActiveSession(p.activeSession),
    dark: Boolean(p.dark),
    practiceConfig: normalizePracticeConfig(p.practiceConfig),
    lastPracticeSubjects,
    lastPracticeChapters,
    lastMockSubjectId: isSubjectId(p.lastMockSubjectId) ? p.lastMockSubjectId : null,
    lastCuratedId: typeof p.lastCuratedId === 'string' ? p.lastCuratedId : null,
    sidebarCollapsed: Boolean(p.sidebarCollapsed),
    flashcards: sanitizeFlashcards(p.flashcards),
    workspaceDocs: sanitizeWorkspaceDocs(p.workspaceDocs),
    videoProgress: sanitizeVideoProgress(p.videoProgress),
    studyTasks: sanitizeStudyTasks(p.studyTasks),
    chatMessages: sanitizeChatMessages(p.chatMessages),
  };
}

export function loadProgress(): ProgressState {
  try {
    if (typeof localStorage === 'undefined') return defaultState();
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

export function saveProgress(state: ProgressState): SaveResult {
  try {
    if (typeof localStorage === 'undefined') {
      return { ok: false, error: 'Storage unavailable in this environment.' };
    }
    const stamped = {
      ...state,
      version: PROGRESS_VERSION,
      updatedAt: new Date().toISOString(),
    };
    const payload = JSON.stringify(stamped);
    localStorage.setItem(STORAGE_KEY, payload);
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof DOMException && err.name === 'QuotaExceededError'
        ? 'Storage is full. Export a backup, then clear old history in Settings.'
        : 'Could not save progress to this browser.';
    return { ok: false, error: message };
  }
}

export function updateProgress(mutator: (s: ProgressState) => ProgressState): ProgressState {
  const next = normalizeProgress({
    ...mutator(loadProgress()),
    updatedAt: new Date().toISOString(),
  });
  saveProgress(next);
  return next;
}

export function updatePracticeConfig(patch: Partial<PracticeConfig>): ProgressState {
  return updateProgress((s) => ({
    ...s,
    practiceConfig: normalizePracticeConfig({ ...s.practiceConfig, ...patch }),
  }));
}

export function setActiveSession(session: ActiveSession | null) {
  return updateProgress((s) => ({ ...s, activeSession: session }));
}

export function patchActiveSession(patch: Partial<ActiveSession>) {
  return updateProgress((s) => {
    if (!s.activeSession) return s;
    return {
      ...s,
      activeSession: sanitizeActiveSession({ ...s.activeSession, ...patch }),
    };
  });
}

export function savePracticeSelection(subjects: SubjectId[], chapters: string[]) {
  return updateProgress((s) => ({
    ...s,
    lastPracticeSubjects: subjects,
    lastPracticeChapters: chapters,
  }));
}

export function saveMockSelection(subjectId: SubjectId | null) {
  return updateProgress((s) => ({ ...s, lastMockSubjectId: subjectId }));
}

export function setSidebarCollapsed(collapsed: boolean) {
  return updateProgress((s) => ({ ...s, sidebarCollapsed: collapsed }));
}

export function completeSession(input: {
  type: AttemptType;
  subjectIds: SubjectId[];
  chapterIds: string[];
  questionIds: string[];
  answers: Attempt['answers'];
  durationSec: number;
  timed: boolean;
  timeLimitSec?: number;
  startedAt: string;
  curatedId?: string;
}): Attempt {
  const score = input.answers.filter((a) => a.selected === a.correct).length;
  const total = input.answers.length;
  const attempt: Attempt = {
    id: `att-${Date.now()}`,
    type: input.type,
    subjectIds: input.subjectIds,
    chapterIds: input.chapterIds,
    questionIds: input.questionIds,
    answers: input.answers,
    score,
    total,
    accuracy: total ? Math.round((score / total) * 100) : 0,
    durationSec: input.durationSec,
    timed: input.timed,
    timeLimitSec: input.timeLimitSec,
    startedAt: input.startedAt,
    completedAt: new Date().toISOString(),
    curatedId: input.curatedId,
  };

  updateProgress((s) => {
    const minutes = Math.max(1, Math.round(input.durationSec / 60));
    const day = todayISO();
    const studyMinutesByDay = {
      ...s.studyMinutesByDay,
      [day]: (s.studyMinutesByDay[day] || 0) + minutes,
    };

    let streak = s.streak;
    if (s.lastStudyDate === day) {
      // same day
    } else if (s.lastStudyDate === yesterdayISO()) {
      streak = Math.max(1, streak) + 1;
    } else {
      streak = 1;
    }

    return {
      ...s,
      attempts: [attempt, ...s.attempts].slice(0, 100),
      activeSession: null,
      studyMinutesByDay,
      lastStudyDate: day,
      streak,
    };
  });

  return attempt;
}

export function daysUntilExam(examDate: string) {
  const end = new Date(examDate + 'T00:00:00');
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86400000));
}

export function totals(state: ProgressState) {
  const questionsSolved = state.attempts.reduce((n, a) => n + a.total, 0);
  const correct = state.attempts.reduce((n, a) => n + a.score, 0);
  const accuracy = questionsSolved ? Math.round((correct / questionsSolved) * 100) : 0;
  const points = correct * 10;
  return { questionsSolved, correct, accuracy, points };
}

export function weeklyHours(state: ProgressState) {
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const result: { day: string; hours: number; isToday: boolean }[] = [];
  const now = new Date();
  const day = (now.getDay() + 6) % 7;
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - day + i);
    const key = d.toISOString().slice(0, 10);
    const minutes = state.studyMinutesByDay[key] || 0;
    result.push({
      day: labels[i],
      hours: Math.round((minutes / 60) * 10) / 10,
      isToday: i === day,
    });
  }
  return result;
}

export function domainReadiness(state: ProgressState): DomainReadiness[] {
  return SUBJECTS.map((subject) => {
    let answered = 0;
    let correct = 0;
    for (const a of state.attempts) {
      if (!a.subjectIds.includes(subject.id)) continue;
      for (const ans of a.answers) {
        // approximate: count answers when attempt includes subject
        answered += 1;
        if (ans.selected === ans.correct) correct += 1;
      }
    }
    // Prefer per-attempt accuracy average when subject-tagged
    const related = state.attempts.filter((a) => a.subjectIds.includes(subject.id));
    if (!related.length) {
      return {
        subjectId: subject.id,
        name: subject.name,
        score: 0,
        band: 'none' as const,
        answered: 0,
      };
    }
    const scoreSum = related.reduce((n, a) => n + a.accuracy, 0);
    const score = Math.round(scoreSum / related.length);
    const band = score >= 70 ? 'strong' : score >= 45 ? 'average' : 'weak';
    return {
      subjectId: subject.id,
      name: subject.name,
      score,
      answered: answered || related.reduce((n, a) => n + a.total, 0),
      band,
    };
  });
}

export function recentTopics(state: ProgressState) {
  return state.attempts.slice(0, 5).map((a) => {
    const subject = SUBJECTS.find((s) => s.id === a.subjectIds[0]);
    return {
      name:
        a.type === 'subject_mock'
          ? `${subject?.name || 'Subject'} Mock`
          : a.type === 'weekly'
            ? 'Weekly Test'
            : a.type === 'full_mock'
              ? 'Full Mock'
              : subject?.name || 'Practice',
      domain: subject?.shortName || '—',
      progress: a.accuracy,
      attemptId: a.id,
    };
  });
}

export function formatAttemptLabel(a: Attempt) {
  const subject = SUBJECTS.find((s) => s.id === a.subjectIds[0]);
  if (a.type === 'subject_mock') return `${subject?.name || 'Subject'} · Subject Mock`;
  if (a.type === 'weekly') return 'Weekly Test · Mixed subjects';
  if (a.type === 'full_mock') return 'Full Mock · All subjects';
  if (a.type === 'curated') return `Curated · ${a.curatedId || 'Preset'}`;
  const chapterCount = a.chapterIds.length;
  return `${subject?.name || 'Practice'} · Chapterwise (${chapterCount} ch)`;
}

export function continueTarget(state: ProgressState): { label: string; path: string } {
  if (state.activeSession) {
    return {
      label: 'Resume in-progress session',
      path: `/session/${state.activeSession.id}`,
    };
  }
  const last = state.attempts[0];
  if (!last) {
    return { label: 'Start with Quantitative Methods', path: '/practice' };
  }
  const subject = SUBJECTS.find((s) => s.id === last.subjectIds[0]);
  const toMocks =
    last.type === 'subject_mock' || last.type === 'weekly' || last.type === 'full_mock';
  return {
    label:
      last.type === 'weekly'
        ? 'Weekly Test'
        : last.type === 'full_mock'
          ? 'Full Mock'
          : subject?.chapters[0]?.title || subject?.name || 'Continue practice',
    path: toMocks ? '/mocks' : '/practice',
  };
}

export function updateProfile(patch: { userName?: string; examDate?: string }): ProgressState {
  return updateProgress((s) => ({
    ...s,
    userName:
      patch.userName !== undefined
        ? patch.userName.trim().slice(0, 40) || s.userName
        : s.userName,
    examDate: patch.examDate ?? s.examDate,
  }));
}

/** Soft update while typing — does not trim mid-edit. */
export function updateProfileDraft(patch: { userName?: string; examDate?: string }): ProgressState {
  return updateProgress((s) => ({
    ...s,
    userName: patch.userName !== undefined ? patch.userName.slice(0, 40) : s.userName,
    examDate: patch.examDate ?? s.examDate,
  }));
}

export function clearActiveSession(): ProgressState {
  return updateProgress((s) => ({ ...s, activeSession: null }));
}

export function clearHistory(): ProgressState {
  return updateProgress((s) => ({
    ...s,
    attempts: [],
    streak: 0,
    lastStudyDate: null,
    studyMinutesByDay: {},
  }));
}

export function exportProgressJson(state: ProgressState) {
  return JSON.stringify({ ...state, version: PROGRESS_VERSION, exportedAt: new Date().toISOString() }, null, 2);
}

export function importProgressJson(raw: string): ProgressState {
  const parsed = JSON.parse(raw);
  const normalized = normalizeProgress(parsed);
  saveProgress(normalized);
  return normalized;
}
