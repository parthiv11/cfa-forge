import { getCfaLevel, getExamSlug } from './config';
import { rmatomFetch, rmatomGetData } from './http';
import type {
  RmatomAnalyticsMe,
  RmatomDomainReadiness,
  RmatomMockStats,
  RmatomPracticeSubject,
  RmatomQuestion,
  RmatomSearchResults,
  RmatomSubject,
  RmatomUser,
  RmatomVideo,
} from './types';
import { setTokens, clearTokens } from './config';

function qs(params: Record<string, string | number | undefined | null>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

const levelExam = () => ({ level: getCfaLevel(), examSlug: getExamSlug() });

export async function login(email: string, password: string) {
  const body = await rmatomFetch<{
    success: boolean;
    data?: { token?: string; refreshToken?: string; user?: RmatomUser };
    error?: string;
  }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (!body.success || !body.data?.token) throw new Error(body.error || 'Login failed');
  setTokens(body.data.token, body.data.refreshToken);
  return body.data;
}

export async function logout() {
  try {
    await rmatomFetch('/auth/logout', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ refreshToken: localStorage.getItem('rmatom_refresh_token') }),
    });
  } catch {
    /* ignore */
  } finally {
    clearTokens();
  }
}

export async function fetchMe() {
  return rmatomGetData<RmatomUser>('/auth/me', true);
}

export async function fetchExams() {
  return rmatomGetData<unknown[]>('/exams');
}

export async function fetchCurriculumSubjects() {
  return rmatomGetData<RmatomSubject[]>(`/curriculum/subjects${qs(levelExam())}`);
}

export async function fetchCurriculumToc() {
  return rmatomGetData<{
    totalSubjects: number;
    totalReadings: number;
    subjects: unknown[];
  }>(`/curriculum/toc${qs(levelExam())}`);
}

export async function fetchPracticeSubjects() {
  return rmatomGetData<RmatomPracticeSubject[]>(`/practice/subjects${qs(levelExam())}`);
}

export async function fetchPracticeQuestions(opts: {
  subject?: string;
  chapter?: string;
  limit?: number;
  offset?: number;
  difficulty?: string;
  topic?: string;
}) {
  const body = await rmatomFetch<{
    success: boolean;
    data: RmatomQuestion[];
    pagination?: { total: number; limit: number; offset: number; hasMore: boolean };
  }>(
    `/practice/questions${qs({
      ...levelExam(),
      subject: opts.subject,
      chapter: opts.chapter,
      limit: opts.limit ?? 20,
      offset: opts.offset ?? 0,
      difficulty: opts.difficulty,
      topic: opts.topic,
    })}`,
  );
  return { data: body.data || [], pagination: body.pagination };
}

export async function fetchMockStats() {
  return rmatomGetData<RmatomMockStats>(`/mocks/stats${qs(levelExam())}`);
}

export async function fetchMockSession(mockNumber: number, session: number) {
  return rmatomGetData<{
    mockNumber: number;
    session: number;
    mockName: string;
    totalQuestions: number;
    questions: RmatomQuestion[];
  }>(`/mocks/${mockNumber}/${session}${qs(levelExam())}`);
}

export async function fetchSubjectMockSubjects() {
  return rmatomGetData<{ subjectName: string; totalMocks: number; totalQuestions: number }[]>(
    `/subject-mocks/subjects${qs(levelExam())}`,
  );
}

export async function fetchSubjectMocks(subjectName: string) {
  return rmatomGetData<unknown[]>(
    `/subject-mocks/${encodeURIComponent(subjectName)}${qs(levelExam())}`,
  );
}

export async function fetchSubjectMockSession(subjectName: string, mockNumber: number) {
  return rmatomGetData<{ questions?: RmatomQuestion[]; totalQuestions?: number }>(
    `/subject-mocks/${encodeURIComponent(subjectName)}/${mockNumber}${qs(levelExam())}`,
  );
}

export async function fetchFlashcardSubjects() {
  return rmatomGetData<
    { subject: string; totalModules: number; totalCards: number; modules: unknown[] }[]
  >(`/study-tools/flashcards/subjects${qs(levelExam())}`);
}

export async function fetchFlashcards(subject: string) {
  return rmatomGetData<unknown[]>(
    `/study-tools/flashcards${qs({ ...levelExam(), subject })}`,
  );
}

export async function fetchSummarySubjects() {
  return rmatomGetData<unknown[]>(`/study-tools/summaries/subjects${qs(levelExam())}`);
}

export async function fetchSummaries(subject: string) {
  return rmatomGetData<unknown[]>(
    `/study-tools/summaries${qs({ ...levelExam(), subject })}`,
  );
}

export async function fetchRevisionSubjects() {
  return rmatomGetData<unknown[]>(`/study-tools/revision/subjects${qs(levelExam())}`);
}

export async function fetchRevision(subject: string) {
  return rmatomGetData<unknown[]>(
    `/study-tools/revision${qs({ ...levelExam(), subject })}`,
  );
}

export async function fetchVideos(page = 1, limit = 50) {
  const body = await rmatomFetch<{
    success: boolean;
    data: RmatomVideo[];
    pagination?: { total: number; page: number; totalPages: number };
  }>(`/videos${qs({ ...levelExam(), page, limit })}`);
  return { data: body.data || [], pagination: body.pagination };
}

export async function fetchVideoProgressAll() {
  return rmatomGetData<unknown[]>('/videos/progress/all', true);
}

export async function putVideoProgress(videoId: string, payload: Record<string, unknown>) {
  return rmatomFetch(`/videos/progress/${encodeURIComponent(videoId)}`, {
    method: 'PUT',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export async function fetchAnalyticsMe() {
  return rmatomGetData<RmatomAnalyticsMe>(`/analytics/me?cfaLevel=${getCfaLevel()}`, true);
}

export async function fetchDomainReadiness() {
  return rmatomGetData<RmatomDomainReadiness[]>(
    `/analytics/domain-readiness?cfaLevel=${getCfaLevel()}`,
    true,
  );
}

export async function fetchLeaderboard() {
  return rmatomGetData<unknown[]>(`/analytics/leaderboard?cfaLevel=${getCfaLevel()}`, true);
}

export async function fetchQuizHistory(page = 1, limit = 20) {
  return rmatomFetch<{
    success: boolean;
    data: unknown[];
    pagination?: { total: number; page: number; limit: number };
  }>(`/analytics/quiz-history?page=${page}&limit=${limit}`, { auth: true });
}

export async function postStudySession(payload: Record<string, unknown>) {
  return rmatomFetch('/analytics/study-session', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export async function fetchStudyPlan() {
  return rmatomGetData<unknown | null>('/study-plan/my', true);
}

export async function searchAll(query: string) {
  const body = await rmatomFetch<{
    success: boolean;
    query: string;
    total: number;
    results: RmatomSearchResults;
  }>(`/search${qs({ q: query, ...levelExam() })}`);
  return body;
}

export async function fetchMindmap(subject: string) {
  return rmatomFetch<{
    success: boolean;
    treeData?: unknown;
    subject?: string;
    status?: string;
  }>(`/mindmaps${qs({ subject, level: getCfaLevel(), examSlug: getExamSlug() })}`);
}

export async function fetchReadingQuiz(readingId: string) {
  return rmatomGetData<unknown[]>(
    `/curriculum/readings/${encodeURIComponent(readingId)}/quiz`,
    true,
  );
}

export async function fetchReadingSummary(readingId: string) {
  return rmatomGetData<unknown>(
    `/curriculum/readings/${encodeURIComponent(readingId)}/summary`,
    true,
  );
}

export async function fetchReadingPdfs(readingId: string) {
  return rmatomGetData<unknown[]>(
    `/curriculum/readings/${encodeURIComponent(readingId)}/pdfs`,
    true,
  );
}

export async function postAiChat(message: string, context?: unknown, history?: unknown[]) {
  const body = await rmatomFetch<{
    success: boolean;
    data?: { reply?: string; content?: string; message?: string; answer?: string } | string;
    error?: string;
  }>('/ai/chat', {
    method: 'POST',
    auth: true,
    body: JSON.stringify({ message, context: context ?? null, history: history ?? [] }),
  });
  return body.data;
}
