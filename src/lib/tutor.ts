import { getAllQuestions } from '../data/questions';
import { SUBJECTS } from '../data/curriculum';
import type { ProgressState, WorkspaceDoc } from '../types';
import { getSupabase, isSupabaseConfigured } from './supabase';

export type TutorReply = { content: string; citations: string[] };

function localRetrieve(query: string, docs: WorkspaceDoc[], k = 4) {
  const q = query.toLowerCase();
  const tokens = q.split(/\W+/).filter((t) => t.length > 2);
  const scored: { cite: string; text: string; score: number }[] = [];

  for (const quest of getAllQuestions()) {
    const blob = `${quest.text} ${quest.explanation || ''} ${quest.options.join(' ')}`.toLowerCase();
    const score = tokens.reduce((n, t) => n + (blob.includes(t) ? 1 : 0), 0);
    if (score > 0) {
      const sub = SUBJECTS.find((s) => s.id === quest.subjectId)?.shortName || quest.subjectId;
      scored.push({
        cite: `${quest.id} · ${sub}`,
        text: `${quest.text}\nAnswer: ${quest.options[quest.correct]}\n${quest.explanation || ''}`,
        score,
      });
    }
  }

  for (const d of docs) {
    const blob = `${d.name} ${d.text}`.toLowerCase();
    const score = tokens.reduce((n, t) => n + (blob.includes(t) ? 1 : 0), 0);
    if (score > 0) {
      scored.push({
        cite: `note:${d.name}`,
        text: d.text.slice(0, 1200),
        score: score + 0.5,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k);
}

/** Local grounded reply from owned bank + user notes (no third-party content). */
export function localTutorReply(query: string, state: ProgressState): TutorReply {
  const hits = localRetrieve(query, state.workspaceDocs);
  if (!hits.length) {
    return {
      content:
        'I could not find matching material in your CFA Forge bank or workspace notes. Try a subject keyword (e.g. duration, GIPS, WACC) or paste notes in Workspace.',
      citations: [],
    };
  }
  const lines = hits.map((h, i) => `(${i + 1}) ${h.text.slice(0, 500)}`);
  return {
    content: `Based on your owned CFA Forge materials:\n\n${lines.join('\n\n')}\n\nAsk a follow-up if you want a shorter definition or a practice angle.`,
    citations: hits.map((h) => h.cite),
  };
}

/** Prefer Supabase Edge Function when deployed; fall back to local RAG. */
export async function askTutor(query: string, state: ProgressState): Promise<TutorReply> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    if (sb) {
      try {
        const { data, error } = await sb.functions.invoke('ai-tutor', {
          body: {
            query,
            notes: state.workspaceDocs.map((d) => ({ name: d.name, text: d.text.slice(0, 4000) })),
          },
        });
        if (!error && data && typeof data === 'object') {
          const d = data as { content?: string; citations?: string[] };
          if (d.content) {
            return { content: d.content, citations: d.citations || [] };
          }
        }
      } catch {
        // fall through to local
      }
    }
  }
  return localTutorReply(query, state);
}
