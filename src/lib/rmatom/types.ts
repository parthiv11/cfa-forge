/** Live Prepnovate / RM Atom response shapes (subset used by CFA Forge). */

export interface RmatomUser {
  _id: string;
  name: string;
  email: string;
  role?: string;
  phone?: string;
  isVerified?: boolean;
  streak?: { current: number; longest: number; lastActiveDate?: string };
  access?: Record<string, unknown>;
  preferences?: Record<string, unknown>;
  cfaLevel?: number;
}

export interface RmatomSubject {
  _id?: string;
  subjectId: string;
  name: string;
  accent?: string;
  chapters?: string[];
  readingCount?: number;
  level?: number;
  examSlug?: string;
}

export interface RmatomPracticeSubject {
  subjectName: string;
  totalQuestions: number;
  chapterCount: number;
  chapters: { chapterName: string; questionCount?: number; topics?: unknown[] }[];
}

export interface RmatomQuestion {
  _id?: string;
  level?: number;
  subjectName?: string;
  chapterName?: string;
  topicName?: string;
  questionText: string;
  options: string[] | { text?: string; label?: string }[];
  correctAnswer: string | number;
  solutionText?: string;
  questionType?: string;
  difficulty?: string | number;
  estimatedTimeSeconds?: number;
}

export interface RmatomAnalyticsMe {
  totalQuestionsAttempted: number;
  totalCorrectAnswers: number;
  overallAccuracy: number;
  totalStudyTimeSeconds: number;
  totalMocksCompleted: number;
  totalVideosWatched: number;
  totalFlashcardsReviewed: number;
  subjectPerformance: unknown[];
  quizHistory: unknown[];
  dailyActivity: {
    date: string;
    questionsAttempted: number;
    questionsCorrect: number;
    studyTimeSeconds: number;
    videosWatched: number;
    flashcardsReviewed: number;
    loginCount: number;
  }[];
  scoreTrend: unknown[];
  weakestTopics: unknown[];
  bookmarkedQuestions: unknown[];
  studiedReadings: unknown[];
  notes: unknown[];
}

export interface RmatomVideo {
  _id: string;
  title?: string;
  subjectId?: string;
  subjectName?: string;
  chapterName?: string;
  youtubeVideoId?: string;
  url?: string;
  durationSeconds?: number;
  level?: number;
}

export interface RmatomMockStats {
  totalMocks: number;
  mocks: {
    mockNumber: number;
    sessions: number;
    totalQuestions: number;
    status: string;
  }[];
}

export interface RmatomDomainReadiness {
  subjectName: string;
  readiness: number;
  components?: unknown;
  details?: unknown;
}

export interface RmatomSearchResults {
  questions?: unknown[];
  videos?: unknown[];
  flashcards?: unknown[];
  summaries?: unknown[];
  revision?: unknown[];
  readings?: unknown[];
  subjects?: unknown[];
  mocks?: unknown[];
}
