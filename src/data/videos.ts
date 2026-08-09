import type { SubjectId } from '../types';

export interface VideoMeta {
  id: string;
  title: string;
  subjectId: SubjectId;
  /** Self-hosted or openly linkable URL you control */
  url: string;
  durationSec: number;
  description: string;
}

/** Placeholder catalog — replace URLs with your own licensed / self-hosted videos. */
export const VIDEOS: VideoMeta[] = [
  {
    id: 'vid-ethics-intro',
    title: 'Ethics: Code & Standards overview',
    subjectId: 'ethics',
    url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    durationSec: 720,
    description: 'Replace with your own lecture URL. Track progress locally / Supabase.',
  },
  {
    id: 'vid-quant-tmv',
    title: 'Quant: Time value of money',
    subjectId: 'quant',
    url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    durationSec: 900,
    description: 'Placeholder embed — swap for your hosted lesson.',
  },
  {
    id: 'vid-fsa-statements',
    title: 'FSA: Financial statements map',
    subjectId: 'fsa',
    url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    durationSec: 840,
    description: 'Placeholder embed — swap for your hosted lesson.',
  },
  {
    id: 'vid-equity-markets',
    title: 'Equity: Market organization',
    subjectId: 'equity',
    url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    durationSec: 780,
    description: 'Placeholder embed — swap for your hosted lesson.',
  },
  {
    id: 'vid-portfolio-ips',
    title: 'Portfolio: Building an IPS',
    subjectId: 'portfolio',
    url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    durationSec: 960,
    description: 'Placeholder embed — swap for your hosted lesson.',
  },
];
