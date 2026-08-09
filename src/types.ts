export type SubjectId =
  | 'ethics'
  | 'quant'
  | 'economics'
  | 'fsa'
  | 'corporate'
  | 'equity'
  | 'fixed-income'
  | 'derivatives'
  | 'alt-investments'
  | 'portfolio';

export interface Chapter {
  id: string;
  number: number;
  title: string;
}

export interface Subject {
  id: SubjectId;
  name: string;
  shortName: string;
  chapters: Chapter[];
}

export interface Question {
  id: string;
  subjectId: SubjectId;
  chapterId: string;
  text: string;
  options: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
  difficulty: 1 | 2 | 3;
  explanation?: string;
  topic?: string;
}

export type AttemptType = 'chapterwise' | 'subject_mock' | 'weekly' | 'full_mock';

export interface AttemptAnswer {
  questionId: string;
  selected: 0 | 1 | 2 | 3 | null;
  correct: 0 | 1 | 2 | 3;
  flagged?: boolean;
}

export interface Attempt {
  id: string;
  type: AttemptType;
  subjectIds: SubjectId[];
  chapterIds: string[];
  questionIds: string[];
  answers: AttemptAnswer[];
  score: number;
  total: number;
  accuracy: number;
  durationSec: number;
  timed: boolean;
  timeLimitSec?: number;
  startedAt: string;
  completedAt: string;
}

export interface ActiveSession {
  id: string;
  type: AttemptType;
  subjectIds: SubjectId[];
  chapterIds: string[];
  questionIds: string[];
  answers: Record<string, 0 | 1 | 2 | 3 | null>;
  flagged: Record<string, boolean>;
  currentIndex: number;
  timed: boolean;
  timeLimitSec?: number;
  startedAt: string;
  expiresAt?: string;
}

export interface PracticeConfig {
  /** Questions per chapterwise practice set */
  chapterwiseQuestionCount: number;
  /** Whether chapterwise sessions are timed */
  chapterwiseTimed: boolean;
  /** Total minutes when chapterwise is timed */
  chapterwiseMinutes: number;
  /** Questions per subject mock */
  subjectMockQuestionCount: number;
  /** Total minutes for a subject mock */
  subjectMockMinutes: number;
  /** Weekly curated test questions */
  weeklyQuestionCount: number;
  /** Weekly curated test minutes */
  weeklyMinutes: number;
  /** Full mock questions */
  fullMockQuestionCount: number;
  /** Full mock minutes */
  fullMockMinutes: number;
  /** If true, sample with replacement when bank is smaller than requested count */
  allowQuestionReuse: boolean;
}

export interface ProgressState {
  version: number;
  updatedAt: string;
  userName: string;
  examDate: string;
  streak: number;
  lastStudyDate: string | null;
  studyMinutesByDay: Record<string, number>;
  attempts: Attempt[];
  activeSession: ActiveSession | null;
  dark: boolean;
  practiceConfig: PracticeConfig;
  /** Last chapterwise subject/chapter picks */
  lastPracticeSubjects: SubjectId[];
  lastPracticeChapters: string[];
  /** Last subject mock selection */
  lastMockSubjectId: SubjectId | null;
  sidebarCollapsed: boolean;
}

export interface DomainReadiness {
  subjectId: SubjectId;
  name: string;
  score: number;
  band: 'strong' | 'average' | 'weak' | 'none';
}
