import type { PracticeConfig } from '../types';

export const DEFAULT_PRACTICE_CONFIG: PracticeConfig = {
  chapterwiseQuestionCount: 20,
  chapterwiseTimed: false,
  chapterwiseMinutes: 30,
  subjectMockQuestionCount: 50,
  subjectMockMinutes: 50,
  weeklyQuestionCount: 25,
  weeklyMinutes: 40,
  fullMockQuestionCount: 90,
  fullMockMinutes: 180,
  allowQuestionReuse: true,
};

export const CHAPTERWISE_COUNT_PRESETS = [5, 10, 15, 20, 30, 40] as const;
export const MOCK_COUNT_PRESETS = [10, 20, 30, 40, 50, 60] as const;
export const MOCK_MINUTE_PRESETS = [15, 30, 45, 50, 60, 90] as const;
export const WEEKLY_COUNT_PRESETS = [15, 20, 25, 30, 40] as const;
export const WEEKLY_MINUTE_PRESETS = [20, 30, 40, 50, 60] as const;
export const FULL_COUNT_PRESETS = [45, 60, 75, 90] as const;
export const FULL_MINUTE_PRESETS = [90, 120, 150, 180] as const;

export function clampInt(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function normalizePracticeConfig(
  partial?: Partial<PracticeConfig> | null,
): PracticeConfig {
  const merged = { ...DEFAULT_PRACTICE_CONFIG, ...partial };
  return {
    chapterwiseQuestionCount: clampInt(merged.chapterwiseQuestionCount, 1, 100),
    chapterwiseTimed: Boolean(merged.chapterwiseTimed),
    chapterwiseMinutes: clampInt(merged.chapterwiseMinutes, 1, 180),
    subjectMockQuestionCount: clampInt(merged.subjectMockQuestionCount, 1, 100),
    subjectMockMinutes: clampInt(merged.subjectMockMinutes, 1, 180),
    weeklyQuestionCount: clampInt(merged.weeklyQuestionCount, 1, 100),
    weeklyMinutes: clampInt(merged.weeklyMinutes, 1, 180),
    fullMockQuestionCount: clampInt(merged.fullMockQuestionCount, 1, 180),
    fullMockMinutes: clampInt(merged.fullMockMinutes, 1, 300),
    allowQuestionReuse: Boolean(merged.allowQuestionReuse),
  };
}
