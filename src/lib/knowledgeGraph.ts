import { SUBJECTS } from '../data/curriculum';
import { getAllQuestions } from '../data/questions';

export interface GraphNode {
  id: string;
  label: string;
  group: 'subject' | 'chapter' | 'topic';
  subjectId?: string;
}

export interface GraphEdge {
  from: string;
  to: string;
}

export function buildKnowledgeGraph() {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const topicSeen = new Set<string>();

  for (const s of SUBJECTS) {
    nodes.push({ id: `sub-${s.id}`, label: s.shortName, group: 'subject', subjectId: s.id });
    for (const ch of s.chapters) {
      nodes.push({ id: `ch-${ch.id}`, label: ch.title.slice(0, 42), group: 'chapter', subjectId: s.id });
      edges.push({ from: `sub-${s.id}`, to: `ch-${ch.id}` });
    }
  }

  for (const q of getAllQuestions()) {
    const topic = (q.topic || q.subjectId).slice(0, 40);
    const tid = `topic-${q.subjectId}-${topic.toLowerCase().replace(/\W+/g, '-')}`;
    if (!topicSeen.has(tid)) {
      topicSeen.add(tid);
      nodes.push({ id: tid, label: topic, group: 'topic', subjectId: q.subjectId });
      edges.push({ from: `sub-${q.subjectId}`, to: tid });
      const ch = `ch-${q.chapterId}`;
      if (nodes.some((n) => n.id === ch)) edges.push({ from: ch, to: tid });
    }
  }

  return { nodes, edges };
}
