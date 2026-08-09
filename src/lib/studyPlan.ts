import type { DomainReadiness, ProgressState, StudyTask, SubjectId } from '../types';
import { SUBJECTS } from '../data/curriculum';
import { daysUntilExam, domainReadiness } from './progress';

function isoPlus(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function generateStudyPlan(state: ProgressState): StudyTask[] {
  const days = daysUntilExam(state.examDate);
  const domains = domainReadiness(state);
  const weak = domains
    .filter((d) => d.band === 'weak' || d.band === 'none')
    .sort((a, b) => a.score - b.score);
  const focus: DomainReadiness[] = weak.length
    ? weak.slice(0, 4)
    : domains.slice().sort((a, b) => a.score - b.score).slice(0, 4);

  const tasks: StudyTask[] = [];
  let i = 0;
  const horizon = Math.min(28, Math.max(7, Math.ceil(days / 4) || 14));

  for (let day = 0; day < horizon; day++) {
    const d = focus[day % focus.length];
    const dueDate = isoPlus(day);
    tasks.push({
      id: `task-${Date.now()}-${i++}`,
      title: `Practice ${d.name} (chapterwise)`,
      dueDate,
      done: false,
      subjectId: d.subjectId,
      kind: 'practice',
    });
    if (day % 3 === 2) {
      tasks.push({
        id: `task-${Date.now()}-${i++}`,
        title: `Flashcards · ${d.name}`,
        dueDate,
        done: false,
        subjectId: d.subjectId,
        kind: 'flashcards',
      });
    }
    if (day % 5 === 4) {
      tasks.push({
        id: `task-${Date.now()}-${i++}`,
        title: `Subject mock · ${d.name}`,
        dueDate,
        done: false,
        subjectId: d.subjectId,
        kind: 'mock',
      });
    }
  }

  tasks.push({
    id: `task-${Date.now()}-${i++}`,
    title: 'Weekly mixed mock',
    dueDate: isoPlus(6),
    done: false,
    subjectId: null,
    kind: 'mock',
  });

  return tasks.slice(0, 60);
}

export function subjectName(id: SubjectId | null | undefined) {
  if (!id) return 'Mixed';
  return SUBJECTS.find((s) => s.id === id)?.shortName || id;
}
