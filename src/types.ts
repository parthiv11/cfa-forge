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

export type AttemptType =
  | 'chapterwise'
  | 'subject_mock'
  | 'weekly'
  | 'full_mock'
  | 'curated';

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
  curatedId?: string;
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
  curatedId?: string;
}

export interface PracticeConfig {
  chapterwiseQuestionCount: number;
  chapterwiseTimed: boolean;
  chapterwiseMinutes: number;
  subjectMockQuestionCount: number;
  subjectMockMinutes: number;
  weeklyQuestionCount: number;
  weeklyMinutes: number;
  fullMockQuestionCount: number;
  fullMockMinutes: number;
  allowQuestionReuse: boolean;
}

export interface FlashcardSRS {
  due: string;
  intervalDays: number;
  ease: number;
  reps: number;
  lapses: number;
}

export interface WorkspaceDoc {
  id: string;
  name: string;
  text: string;
  subjectId?: SubjectId | null;
  createdAt: string;
  updatedAt: string;
}

export interface VideoProgressEntry {
  positionSec: number;
  completed: boolean;
  updatedAt: string;
}

export interface StudyTask {
  id: string;
  title: string;
  dueDate: string;
  done: boolean;
  subjectId?: SubjectId | null;
  kind: 'practice' | 'mock' | 'flashcards' | 'reading' | 'video' | 'other';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: string;
  citations?: string[];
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
  lastPracticeSubjects: SubjectId[];
  lastPracticeChapters: string[];
  lastMockSubjectId: SubjectId | null;
  lastCuratedId: string | null;
  sidebarCollapsed: boolean;
  /** Spaced-repetition state keyed by question id */
  flashcards: Record<string, FlashcardSRS>;
  /** User notes / pasted reading text */
  workspaceDocs: WorkspaceDoc[];
  /** Video watch progress keyed by video id */
  videoProgress: Record<string, VideoProgressEntry>;
  /** Exam-date driven study plan tasks */
  studyTasks: StudyTask[];
  /** AI tutor thread */
  chatMessages: ChatMessage[];
}

export interface DomainReadiness {
  subjectId: SubjectId;
  name: string;
  score: number;
  band: 'strong' | 'average' | 'weak' | 'none';
  answered: number;
}

export interface CuratedTest {
  id: string;
  name: string;
  description: string;
  subjectIds: SubjectId[];
  questionCount: number;
  minutes: number;
}
