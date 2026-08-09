import type { Subject } from '../types';

export const SUBJECTS: Subject[] = [
  {
    id: 'ethics',
    name: 'Ethical and Professional Standards',
    shortName: 'Ethics',
    chapters: [
      { id: 'ethics-1', number: 1, title: 'Ethics and Trust in the Investment Profession' },
      { id: 'ethics-2', number: 2, title: 'Code of Ethics and Standards of Professional Conduct' },
      { id: 'ethics-3', number: 3, title: 'Guidance for Standards I–VII' },
      { id: 'ethics-4', number: 4, title: 'Introduction to the Global Investment Performance Standards' },
    ],
  },
  {
    id: 'quant',
    name: 'Quantitative Methods',
    shortName: 'Quant',
    chapters: [
      { id: 'quant-1', number: 1, title: 'Interest Rates, Time Value of Money' },
      { id: 'quant-2', number: 2, title: 'Organizing, Visualizing, and Describing Data' },
      { id: 'quant-3', number: 3, title: 'Probability Concepts' },
      { id: 'quant-4', number: 4, title: 'Common Probability Distributions' },
      { id: 'quant-5', number: 5, title: 'Sampling and Estimation' },
      { id: 'quant-6', number: 6, title: 'Hypothesis Testing' },
    ],
  },
  {
    id: 'economics',
    name: 'Economics',
    shortName: 'Economics',
    chapters: [
      { id: 'econ-1', number: 1, title: 'Topics in Demand and Supply Analysis' },
      { id: 'econ-2', number: 2, title: 'The Firm and Market Structures' },
      { id: 'econ-3', number: 3, title: 'Aggregate Output, Prices, and Economic Growth' },
      { id: 'econ-4', number: 4, title: 'Understanding Business Cycles' },
      { id: 'econ-5', number: 5, title: 'Monetary and Fiscal Policy' },
      { id: 'econ-6', number: 6, title: 'International Trade and Capital Flows' },
    ],
  },
  {
    id: 'fsa',
    name: 'Financial Statement Analysis',
    shortName: 'FSA',
    chapters: [
      { id: 'fsa-1', number: 1, title: 'Introduction to Financial Statement Analysis' },
      { id: 'fsa-2', number: 2, title: 'Financial Reporting Standards' },
      { id: 'fsa-3', number: 3, title: 'Understanding Income Statements' },
      { id: 'fsa-4', number: 4, title: 'Understanding Balance Sheets' },
      { id: 'fsa-5', number: 5, title: 'Understanding Cash Flow Statements' },
      { id: 'fsa-6', number: 6, title: 'Financial Analysis Techniques' },
      { id: 'fsa-7', number: 7, title: 'Inventories' },
      { id: 'fsa-8', number: 8, title: 'Long-Lived Assets' },
    ],
  },
  {
    id: 'corporate',
    name: 'Corporate Issuers',
    shortName: 'Corp. Issuers',
    chapters: [
      { id: 'corp-1', number: 1, title: 'Corporate Structures and Ownership' },
      { id: 'corp-2', number: 2, title: 'Capital Investments and Capital Allocation' },
      { id: 'corp-3', number: 3, title: 'Working Capital and Liquidity' },
      { id: 'corp-4', number: 4, title: 'Capital Structure' },
      { id: 'corp-5', number: 5, title: 'Measures of Leverage' },
    ],
  },
  {
    id: 'equity',
    name: 'Equity Investments',
    shortName: 'Equity',
    chapters: [
      { id: 'eq-1', number: 1, title: 'Market Organization and Structure' },
      { id: 'eq-2', number: 2, title: 'Security Market Indexes' },
      { id: 'eq-3', number: 3, title: 'Market Efficiency' },
      { id: 'eq-4', number: 4, title: 'Overview of Equity Securities' },
      { id: 'eq-5', number: 5, title: 'Introduction to Industry and Company Analysis' },
      { id: 'eq-6', number: 6, title: 'Equity Valuation: Concepts and Basic Tools' },
    ],
  },
  {
    id: 'fixed-income',
    name: 'Fixed Income',
    shortName: 'Fixed Income',
    chapters: [
      { id: 'fi-1', number: 1, title: 'Fixed-Income Securities: Defining Elements' },
      { id: 'fi-2', number: 2, title: 'Fixed-Income Markets: Issuance, Trading, and Funding' },
      { id: 'fi-3', number: 3, title: 'Introduction to Fixed-Income Valuation' },
      { id: 'fi-4', number: 4, title: 'Introduction to Asset-Backed Securities' },
      { id: 'fi-5', number: 5, title: 'Understanding Fixed-Income Risk and Return' },
      { id: 'fi-6', number: 6, title: 'Fundamentals of Credit Analysis' },
    ],
  },
  {
    id: 'derivatives',
    name: 'Derivatives',
    shortName: 'Derivatives',
    chapters: [
      { id: 'der-1', number: 1, title: 'Derivative Markets and Instruments' },
      { id: 'der-2', number: 2, title: 'Basics of Derivative Pricing and Valuation' },
      { id: 'der-3', number: 3, title: 'Pricing and Valuation of Forward Commitments' },
      { id: 'der-4', number: 4, title: 'Valuation of Contingent Claims' },
      { id: 'der-5', number: 5, title: 'Risk Management Applications of Option Strategies' },
    ],
  },
  {
    id: 'alt-investments',
    name: 'Alternative Investments',
    shortName: 'Alt. Invest.',
    chapters: [
      { id: 'alt-1', number: 1, title: 'Alternative Investment Features, Methods, and Structures' },
      { id: 'alt-2', number: 2, title: 'Alternative Investment Performance and Returns' },
      { id: 'alt-3', number: 3, title: 'Hedge Funds' },
      { id: 'alt-4', number: 4, title: 'Introduction to Digital Assets' },
      { id: 'alt-5', number: 5, title: 'Investments in Private Capital: Equity and Debt' },
      { id: 'alt-6', number: 6, title: 'Natural Resources' },
      { id: 'alt-7', number: 7, title: 'Real Estate and Infrastructure' },
    ],
  },
  {
    id: 'portfolio',
    name: 'Portfolio Management',
    shortName: 'Portfolio',
    chapters: [
      { id: 'pm-1', number: 1, title: 'Portfolio Management: An Overview' },
      { id: 'pm-2', number: 2, title: 'Portfolio Risk and Return: Part I' },
      { id: 'pm-3', number: 3, title: 'Portfolio Risk and Return: Part II' },
      { id: 'pm-4', number: 4, title: 'Basics of Portfolio Planning and Construction' },
      { id: 'pm-5', number: 5, title: 'The Behavioral Biases of Individuals' },
      { id: 'pm-6', number: 6, title: 'Introduction to Risk Management' },
    ],
  },
];

export function getSubject(id: string) {
  return SUBJECTS.find((s) => s.id === id);
}

export function getChapter(chapterId: string) {
  for (const s of SUBJECTS) {
    const ch = s.chapters.find((c) => c.id === chapterId);
    if (ch) return { subject: s, chapter: ch };
  }
  return null;
}
