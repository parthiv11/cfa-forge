import type { CuratedTest, SubjectId } from '../types';

/** Hand-picked multi-subject presets (original bank — not third-party). */
export const CURATED_TESTS: CuratedTest[] = [
  {
    id: 'curated-ethics-quant',
    name: 'Ethics + Quant Sprint',
    description: 'Foundations combo — standards and quantitative tools.',
    subjectIds: ['ethics', 'quant'],
    questionCount: 30,
    minutes: 45,
  },
  {
    id: 'curated-fsa-corp',
    name: 'FSA + Corporate Issuers',
    description: 'Reporting quality meets capital structure and NPV.',
    subjectIds: ['fsa', 'corporate'],
    questionCount: 30,
    minutes: 45,
  },
  {
    id: 'curated-markets',
    name: 'Markets Bundle',
    description: 'Equity, fixed income, and derivatives in one set.',
    subjectIds: ['equity', 'fixed-income', 'derivatives'],
    questionCount: 36,
    minutes: 55,
  },
  {
    id: 'curated-alts-pm',
    name: 'Alts + Portfolio',
    description: 'Alternatives structures with IPS and risk budgeting.',
    subjectIds: ['alt-investments', 'portfolio'],
    questionCount: 24,
    minutes: 40,
  },
  {
    id: 'curated-econ-macro',
    name: 'Economics Focus',
    description: 'Macro, FX, and market structures under time pressure.',
    subjectIds: ['economics'],
    questionCount: 20,
    minutes: 30,
  },
  {
    id: 'curated-full-mix',
    name: 'Ten-Topic Sampler',
    description: 'Light coverage across every Level I subject.',
    subjectIds: [
      'ethics',
      'quant',
      'economics',
      'fsa',
      'corporate',
      'equity',
      'fixed-income',
      'derivatives',
      'alt-investments',
      'portfolio',
    ] as SubjectId[],
    questionCount: 40,
    minutes: 60,
  },
];

export function getCuratedTest(id: string) {
  return CURATED_TESTS.find((t) => t.id === id);
}
