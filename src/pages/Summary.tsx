import { useMemo, useState } from 'react';
import { SUBJECTS } from '../data/curriculum';
import { useProgress } from '../lib/ProgressContext';
import { revisionSheet, summaryForSubject } from '../lib/studyTools';
import type { SubjectId } from '../types';

export function SummaryPage() {
  const [subjectId, setSubjectId] = useState<SubjectId>('ethics');
  const summary = useMemo(() => summaryForSubject(subjectId), [subjectId]);

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">AI Tools</div>
        <h1 className="page-title">Summary</h1>
        <p className="page-sub">
          Topic bullets distilled from explanations in your original question bank.
        </p>
      </div>
      <SubjectPicker subjectId={subjectId} setSubjectId={setSubjectId} />
      <div className="card">
        <h3 className="card-title">{summary.title}</h3>
        <p className="muted">Chapters: {summary.chapters.join(' · ')}</p>
        {summary.topics.map((t) => (
          <div key={t.topic} style={{ marginTop: 16 }}>
            <strong>{t.topic}</strong>
            {t.bullets.map((b) => (
              <p key={b} className="muted" style={{ margin: '4px 0' }}>
                {b}
              </p>
            ))}
          </div>
        ))}
      </div>
      <RevisionInline subjectId={subjectId} />
    </div>
  );
}

export function RevisionPage() {
  const { progress } = useProgress();
  const [subjectId, setSubjectId] = useState<SubjectId>('quant');
  const sheet = useMemo(() => revisionSheet(subjectId, progress), [subjectId, progress]);

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">AI Tools</div>
        <h1 className="page-title">Revision Sheet</h1>
        <p className="page-sub">One-pager combining bank summaries with your recent attempt stats.</p>
      </div>
      <SubjectPicker subjectId={subjectId} setSubjectId={setSubjectId} />
      <div className="card">
        <h3 className="card-title">{sheet.title}</h3>
        <p>
          Recent accuracy:{' '}
          <strong>{sheet.recentAccuracy == null ? '—' : `${sheet.recentAccuracy}%`}</strong>
        </p>
        <p className="muted">{sheet.focusNote}</p>
        {sheet.topics.map((t) => (
          <div key={t.topic} style={{ marginTop: 14 }}>
            <strong>{t.topic}</strong>
            {t.bullets.map((b) => (
              <p key={b} className="muted" style={{ margin: '4px 0' }}>
                {b}
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function RevisionInline({ subjectId }: { subjectId: SubjectId }) {
  const { progress } = useProgress();
  const sheet = revisionSheet(subjectId, progress);
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <h3 className="card-title">Quick revision cue</h3>
      <p className="muted">{sheet.focusNote}</p>
    </div>
  );
}

function SubjectPicker({
  subjectId,
  setSubjectId,
}: {
  subjectId: SubjectId;
  setSubjectId: (id: SubjectId) => void;
}) {
  return (
    <div className="card config-card" style={{ marginBottom: 16 }}>
      <select
        className="config-input"
        value={subjectId}
        onChange={(e) => setSubjectId(e.target.value as SubjectId)}
      >
        {SUBJECTS.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </div>
  );
}
