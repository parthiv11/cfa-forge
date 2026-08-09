import { SUBJECTS } from '../data/curriculum';
import { getAllQuestions } from '../data/questions';
import { VIDEOS } from '../data/videos';
import type { ProgressState, SubjectId } from '../types';
import { domainReadiness } from './progress';

/** Mirror of Prepnovate `/analytics/me` — computed from CFA Forge owned progress only. */
export interface AnalyticsMe {
  totalQuestionsAttempted: number;
  totalCorrectAnswers: number;
  overallAccuracy: number;
  totalStudyTimeSeconds: number;
  totalMocksCompleted: number;
  totalVideosWatched: number;
  totalFlashcardsReviewed: number;
  subjectPerformance: {
    subjectId: SubjectId;
    name: string;
    accuracy: number;
    questionsAttempted: number;
    band: string;
  }[];
  quizHistory: {
    id: string;
    type: string;
    score: number;
    total: number;
    accuracy: number;
    completedAt: string;
  }[];
  videoWatchHistory: {
    videoId: string;
    title: string;
    completed: boolean;
    positionSec: number;
    updatedAt: string;
  }[];
  studySessions: {
    id: string;
    type: string;
    durationSec: number;
    completedAt: string;
  }[];
  curriculumProgress: {
    subjectId: SubjectId;
    name: string;
    chaptersTotal: number;
    questionsInBank: number;
    attempted: number;
    coveragePct: number;
  }[];
  dailyActivity: {
    date: string;
    questionsAttempted: number;
    questionsCorrect: number;
    studyTimeSeconds: number;
    videosWatched: number;
    flashcardsReviewed: number;
    loginCount: number;
  }[];
  scoreTrend: { date: string; accuracy: number }[];
  weakestTopics: { topic: string; subjectId: SubjectId; misses: number }[];
  bookmarkedQuestions: string[];
  studiedReadings: { id: string; name: string; updatedAt: string }[];
  notes: { id: string; name: string; updatedAt: string }[];
}

function dayKey(iso: string) {
  return iso.slice(0, 10);
}

export function buildAnalyticsMe(state: ProgressState): AnalyticsMe {
  const totalQuestionsAttempted = state.attempts.reduce((n, a) => n + a.total, 0);
  const totalCorrectAnswers = state.attempts.reduce((n, a) => n + a.score, 0);
  const overallAccuracy = totalQuestionsAttempted
    ? Math.round((totalCorrectAnswers / totalQuestionsAttempted) * 100)
    : 0;
  const totalStudyTimeSeconds =
    Object.values(state.studyMinutesByDay).reduce((n, m) => n + m, 0) * 60;

  const mockTypes = new Set(['subject_mock', 'weekly', 'full_mock', 'curated']);
  const totalMocksCompleted = state.attempts.filter((a) => mockTypes.has(a.type)).length;
  const totalVideosWatched = Object.values(state.videoProgress).filter((v) => v.completed).length;
  const totalFlashcardsReviewed = Object.values(state.flashcards).reduce(
    (n, f) => n + (f.reps || 0),
    0,
  );

  const domains = domainReadiness(state);
  const subjectPerformance = domains.map((d) => ({
    subjectId: d.subjectId,
    name: d.name,
    accuracy: d.score,
    questionsAttempted: d.answered,
    band: d.band,
  }));

  const quizHistory = state.attempts.slice(0, 40).map((a) => ({
    id: a.id,
    type: a.type,
    score: a.score,
    total: a.total,
    accuracy: a.accuracy,
    completedAt: a.completedAt,
  }));

  const videoWatchHistory = Object.entries(state.videoProgress).map(([videoId, v]) => {
    const meta = VIDEOS.find((x) => x.id === videoId);
    return {
      videoId,
      title: meta?.title || videoId,
      completed: v.completed,
      positionSec: v.positionSec,
      updatedAt: v.updatedAt,
    };
  });

  const studySessions = state.attempts.slice(0, 40).map((a) => ({
    id: a.id,
    type: a.type,
    durationSec: a.durationSec,
    completedAt: a.completedAt,
  }));

  const curriculumProgress = SUBJECTS.map((s) => {
    const bank = getAllQuestions().filter((q) => q.subjectId === s.id);
    const attemptedIds = new Set<string>();
    for (const a of state.attempts) {
      if (!a.subjectIds.includes(s.id)) continue;
      for (const id of a.questionIds) attemptedIds.add(id);
    }
    const attempted = [...attemptedIds].filter((id) => bank.some((q) => q.id === id)).length;
    return {
      subjectId: s.id,
      name: s.name,
      chaptersTotal: s.chapters.length,
      questionsInBank: bank.length,
      attempted,
      coveragePct: bank.length ? Math.round((attempted / bank.length) * 100) : 0,
    };
  });

  // dailyActivity: merge study minutes + attempt aggregates
  const dailyMap = new Map<
    string,
    {
      questionsAttempted: number;
      questionsCorrect: number;
      studyTimeSeconds: number;
      videosWatched: number;
      flashcardsReviewed: number;
      loginCount: number;
    }
  >();

  for (const [date, minutes] of Object.entries(state.studyMinutesByDay)) {
    dailyMap.set(date, {
      questionsAttempted: 0,
      questionsCorrect: 0,
      studyTimeSeconds: minutes * 60,
      videosWatched: 0,
      flashcardsReviewed: 0,
      loginCount: 0,
    });
  }

  for (const a of state.attempts) {
    const date = dayKey(a.completedAt);
    const row = dailyMap.get(date) || {
      questionsAttempted: 0,
      questionsCorrect: 0,
      studyTimeSeconds: 0,
      videosWatched: 0,
      flashcardsReviewed: 0,
      loginCount: 0,
    };
    row.questionsAttempted += a.total;
    row.questionsCorrect += a.score;
    dailyMap.set(date, row);
  }

  for (const v of Object.values(state.videoProgress)) {
    const date = dayKey(v.updatedAt);
    const row = dailyMap.get(date) || {
      questionsAttempted: 0,
      questionsCorrect: 0,
      studyTimeSeconds: 0,
      videosWatched: 0,
      flashcardsReviewed: 0,
      loginCount: 0,
    };
    if (v.completed) row.videosWatched += 1;
    dailyMap.set(date, row);
  }

  const dailyActivity = [...dailyMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30)
    .map(([date, row]) => ({ date, ...row }));

  const scoreTrend = [...state.attempts]
    .reverse()
    .slice(-20)
    .map((a) => ({ date: dayKey(a.completedAt), accuracy: a.accuracy }));

  const missByTopic = new Map<string, { topic: string; subjectId: SubjectId; misses: number }>();
  for (const a of state.attempts) {
    for (const ans of a.answers) {
      if (ans.selected === ans.correct) continue;
      const q = getAllQuestions().find((x) => x.id === ans.questionId);
      if (!q) continue;
      const topic = q.topic || q.chapterId;
      const key = `${q.subjectId}:${topic}`;
      const prev = missByTopic.get(key) || { topic, subjectId: q.subjectId, misses: 0 };
      prev.misses += 1;
      missByTopic.set(key, prev);
    }
  }
  const weakestTopics = [...missByTopic.values()]
    .sort((a, b) => b.misses - a.misses)
    .slice(0, 10);

  const bookmarkedQuestions = Object.entries(state.activeSession?.flagged || {})
    .filter(([, f]) => f)
    .map(([id]) => id);

  // Also collect flags from recent attempts
  const flags = new Set(bookmarkedQuestions);
  for (const a of state.attempts.slice(0, 10)) {
    for (const ans of a.answers) {
      if (ans.flagged) flags.add(ans.questionId);
    }
  }

  const studiedReadings = state.workspaceDocs.map((d) => ({
    id: d.id,
    name: d.name,
    updatedAt: d.updatedAt,
  }));

  const notes = studiedReadings;

  return {
    totalQuestionsAttempted,
    totalCorrectAnswers,
    overallAccuracy,
    totalStudyTimeSeconds,
    totalMocksCompleted,
    totalVideosWatched,
    totalFlashcardsReviewed,
    subjectPerformance,
    quizHistory,
    videoWatchHistory,
    studySessions,
    curriculumProgress,
    dailyActivity,
    scoreTrend,
    weakestTopics,
    bookmarkedQuestions: [...flags].slice(0, 50),
    studiedReadings,
    notes,
  };
}
