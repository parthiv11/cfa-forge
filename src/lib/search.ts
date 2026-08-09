import { SUBJECTS } from '../data/curriculum';
import { getAllQuestions } from '../data/questions';

export type SearchHit =
  | { kind: 'question'; id: string; title: string; subtitle: string; path: string }
  | { kind: 'chapter'; id: string; title: string; subtitle: string; path: string }
  | { kind: 'subject'; id: string; title: string; subtitle: string; path: string };

export function searchContent(query: string, limit = 40): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const hits: SearchHit[] = [];

  for (const s of SUBJECTS) {
    if (s.name.toLowerCase().includes(q) || s.shortName.toLowerCase().includes(q)) {
      hits.push({
        kind: 'subject',
        id: s.id,
        title: s.name,
        subtitle: `${s.chapters.length} chapters`,
        path: `/practice?subject=${s.id}`,
      });
    }
    for (const ch of s.chapters) {
      if (ch.title.toLowerCase().includes(q)) {
        hits.push({
          kind: 'chapter',
          id: ch.id,
          title: ch.title,
          subtitle: s.shortName,
          path: `/practice?subject=${s.id}&chapter=${ch.id}`,
        });
      }
    }
  }

  for (const quest of getAllQuestions()) {
    const hay = `${quest.text} ${quest.topic || ''} ${quest.explanation || ''}`.toLowerCase();
    if (!hay.includes(q)) continue;
    const sub = SUBJECTS.find((s) => s.id === quest.subjectId);
    hits.push({
      kind: 'question',
      id: quest.id,
      title: quest.text.slice(0, 120),
      subtitle: `${sub?.shortName || quest.subjectId} · ${quest.topic || 'MCQ'}`,
      path: `/practice?subject=${quest.subjectId}`,
    });
    if (hits.length >= limit) break;
  }

  return hits.slice(0, limit);
}
