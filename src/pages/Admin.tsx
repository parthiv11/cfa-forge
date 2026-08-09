import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SUBJECTS } from '../data/curriculum';
import { questionBankStats } from '../data/questions';
import { useCustomBank } from '../lib/CustomBankContext';
import {
  QUESTION_JSON_EXAMPLE,
  deleteCustomQuestion,
  exportCustomQuestionsJson,
  importCustomQuestionsJson,
  nextCustomQuestionId,
  upsertCustomQuestion,
} from '../lib/customBank';
import type { Question, SubjectId } from '../types';

type Draft = {
  id: string;
  subjectId: SubjectId;
  chapterId: string;
  text: string;
  options: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
  difficulty: 1 | 2 | 3;
  explanation: string;
  topic: string;
};

function emptyDraft(existing: Question[]): Draft {
  const subject = SUBJECTS[0];
  return {
    id: nextCustomQuestionId(existing),
    subjectId: subject.id,
    chapterId: subject.chapters[0]?.id || '',
    text: '',
    options: ['', '', '', ''],
    correct: 0,
    difficulty: 2,
    explanation: '',
    topic: '',
  };
}

function fromQuestion(q: Question): Draft {
  return {
    id: q.id,
    subjectId: q.subjectId,
    chapterId: q.chapterId,
    text: q.text,
    options: [...q.options] as [string, string, string, string],
    correct: q.correct,
    difficulty: q.difficulty,
    explanation: q.explanation || '',
    topic: q.topic || '',
  };
}

export function Admin() {
  const { questions: custom, loading, error: loadError, updatedAt, backend, refresh, replaceAll } =
    useCustomBank();
  const [draft, setDraft] = useState<Draft>(() => emptyDraft([]));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterSubject, setFilterSubject] = useState<SubjectId | 'all'>('all');
  const [filterChapter, setFilterChapter] = useState<string>('all');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [jsonText, setJsonText] = useState(QUESTION_JSON_EXAMPLE);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const bank = questionBankStats();

  useEffect(() => {
    if (!editingId) setDraft(emptyDraft(custom));
  }, [custom, editingId]);

  const chapters = useMemo(() => {
    const subject = SUBJECTS.find((s) => s.id === draft.subjectId);
    return subject?.chapters || [];
  }, [draft.subjectId]);

  const filterChapters = useMemo(() => {
    if (filterSubject === 'all') return SUBJECTS.flatMap((s) => s.chapters);
    return SUBJECTS.find((s) => s.id === filterSubject)?.chapters || [];
  }, [filterSubject]);

  const filtered = useMemo(() => {
    return custom.filter((q) => {
      if (filterSubject !== 'all' && q.subjectId !== filterSubject) return false;
      if (filterChapter !== 'all' && q.chapterId !== filterChapter) return false;
      return true;
    });
  }, [custom, filterSubject, filterChapter]);

  const flash = useCallback((ok: string | null, error: string | null = null) => {
    setMsg(ok);
    setErr(error);
  }, []);

  function onSubjectChange(subjectId: SubjectId) {
    const subject = SUBJECTS.find((s) => s.id === subjectId);
    setDraft((d) => ({
      ...d,
      subjectId,
      chapterId: subject?.chapters[0]?.id || '',
    }));
  }

  async function saveDraft(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (!draft.text.trim()) throw new Error('Question stem is required');
      if (draft.options.some((o) => !o.trim())) throw new Error('All four options are required');
      const question: Question = {
        id: draft.id.trim() || nextCustomQuestionId(custom),
        subjectId: draft.subjectId,
        chapterId: draft.chapterId,
        text: draft.text.trim(),
        options: draft.options.map((o) => o.trim()) as [string, string, string, string],
        correct: draft.correct,
        difficulty: draft.difficulty,
        explanation: draft.explanation.trim() || undefined,
        topic: draft.topic.trim() || undefined,
      };
      await upsertCustomQuestion(question, custom);
      setEditingId(null);
      flash(editingId ? `Updated ${question.id} · saved to ${backend} DB` : `Saved ${question.id} to ${backend} DB`);
    } catch (e) {
      flash(null, e instanceof Error ? e.message : 'Save failed');
    } finally {
      setBusy(false);
    }
  }

  function editQuestion(q: Question) {
    setEditingId(q.id);
    setDraft(fromQuestion(q));
    flash(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function removeQuestion(id: string) {
    if (!confirm(`Delete ${id}?`)) return;
    setBusy(true);
    try {
      await deleteCustomQuestion(id);
      if (editingId === id) {
        setEditingId(null);
      }
      flash(`Deleted ${id}`);
    } catch (e) {
      flash(null, e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setBusy(false);
    }
  }

  function resetForm() {
    setEditingId(null);
    setDraft(emptyDraft(custom));
    flash(null);
  }

  async function onImportJson() {
    setBusy(true);
    try {
      const result = await importCustomQuestionsJson(jsonText, importMode);
      flash(
        `Imported ${result.imported} question(s)${result.skipped ? ` · skipped ${result.skipped}` : ''} (${importMode}) → ${backend} DB`,
      );
    } catch (e) {
      flash(null, e instanceof Error ? e.message : 'Import failed');
    } finally {
      setBusy(false);
    }
  }

  function onExport() {
    const blob = new Blob([exportCustomQuestionsJson(custom)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cfa-forge-custom-questions-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash('Exported custom bank JSON');
  }

  async function clearAll() {
    if (!custom.length) return;
    if (!confirm(`Clear all ${custom.length} custom questions from the database? Seeded bank is unchanged.`))
      return;
    setBusy(true);
    try {
      await replaceAll([]);
      setEditingId(null);
      flash('Cleared custom question bank in DB');
    } catch (e) {
      flash(null, e instanceof Error ? e.message : 'Clear failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">Content</div>
        <h1 className="page-title">Question admin</h1>
        <p className="page-sub">
          Add or update chapterwise MCQs. Changes write to the durable database (
          {backend === 'supabase' ? 'Supabase custom_question_bank' : 'data/custom-questions.json'}
          ), not browser storage. Form edit or paste JSON.
        </p>
      </div>

      <div className="card config-card" style={{ marginBottom: 16 }}>
        <h3 className="card-title">Bank overview</h3>
        <p className="muted" style={{ marginTop: 0 }}>
          Total available: <strong>{bank.total}</strong> · seeded {bank.seeded} · custom in DB{' '}
          <strong>{bank.custom}</strong>
          {updatedAt ? ` · last saved ${new Date(updatedAt).toLocaleString()}` : ''}
          {loading ? ' · loading…' : ''}
        </p>
        {loadError && (
          <p className="error-text" role="alert">
            Load: {loadError}
          </p>
        )}
        {(msg || err) && (
          <p className={err ? 'error-text' : 'muted'} role="status">
            {err || msg}
          </p>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void refresh()} disabled={busy}>
            Reload from DB
          </button>
          <Link to="/practice" className="btn btn-ghost btn-sm">
            Open chapterwise practice
          </Link>
        </div>
      </div>

      <div className="card config-card" style={{ marginBottom: 16 }}>
        <h3 className="card-title">{editingId ? `Edit ${editingId}` : 'Add question'}</h3>
        <form onSubmit={(e) => void saveDraft(e)}>
          <div className="config-row">
            <label className="config-label" htmlFor="admin-id">
              ID
            </label>
            <input
              id="admin-id"
              className="config-input"
              value={draft.id}
              onChange={(e) => setDraft((d) => ({ ...d, id: e.target.value }))}
              placeholder="custom-001"
              required
            />
          </div>
          <div className="config-row">
            <label className="config-label" htmlFor="admin-subject">
              Subject
            </label>
            <select
              id="admin-subject"
              className="config-input"
              value={draft.subjectId}
              onChange={(e) => onSubjectChange(e.target.value as SubjectId)}
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortName}
                </option>
              ))}
            </select>
          </div>
          <div className="config-row">
            <label className="config-label" htmlFor="admin-chapter">
              Chapter
            </label>
            <select
              id="admin-chapter"
              className="config-input"
              value={draft.chapterId}
              onChange={(e) => setDraft((d) => ({ ...d, chapterId: e.target.value }))}
              required
            >
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.number}. {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="config-row" style={{ alignItems: 'flex-start' }}>
            <label className="config-label" htmlFor="admin-stem">
              Stem
            </label>
            <textarea
              id="admin-stem"
              className="config-input"
              rows={4}
              value={draft.text}
              onChange={(e) => setDraft((d) => ({ ...d, text: e.target.value }))}
              required
            />
          </div>
          {([0, 1, 2, 3] as const).map((i) => (
            <div className="config-row" key={i}>
              <label className="config-label" htmlFor={`admin-opt-${i}`}>
                Option {String.fromCharCode(65 + i)}
              </label>
              <div style={{ display: 'flex', gap: 8, flex: 1, alignItems: 'center' }}>
                <input
                  id={`admin-opt-${i}`}
                  className="config-input"
                  style={{ flex: 1 }}
                  value={draft.options[i]}
                  onChange={(e) =>
                    setDraft((d) => {
                      const options = [...d.options] as [string, string, string, string];
                      options[i] = e.target.value;
                      return { ...d, options };
                    })
                  }
                  required
                />
                <label className="muted" style={{ whiteSpace: 'nowrap' }}>
                  <input
                    type="radio"
                    name="admin-correct"
                    checked={draft.correct === i}
                    onChange={() => setDraft((d) => ({ ...d, correct: i }))}
                  />{' '}
                  Correct
                </label>
              </div>
            </div>
          ))}
          <div className="config-row">
            <label className="config-label" htmlFor="admin-diff">
              Difficulty
            </label>
            <select
              id="admin-diff"
              className="config-input"
              value={draft.difficulty}
              onChange={(e) =>
                setDraft((d) => ({ ...d, difficulty: Number(e.target.value) as 1 | 2 | 3 }))
              }
            >
              <option value={1}>1 · Easy</option>
              <option value={2}>2 · Medium</option>
              <option value={3}>3 · Hard</option>
            </select>
          </div>
          <div className="config-row">
            <label className="config-label" htmlFor="admin-topic">
              Topic
            </label>
            <input
              id="admin-topic"
              className="config-input"
              value={draft.topic}
              onChange={(e) => setDraft((d) => ({ ...d, topic: e.target.value }))}
              placeholder="Optional topic tag"
            />
          </div>
          <div className="config-row" style={{ alignItems: 'flex-start' }}>
            <label className="config-label" htmlFor="admin-expl">
              Explanation
            </label>
            <textarea
              id="admin-expl"
              className="config-input"
              rows={3}
              value={draft.explanation}
              onChange={(e) => setDraft((d) => ({ ...d, explanation: e.target.value }))}
              placeholder="Optional rationale"
            />
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {editingId ? 'Update in DB' : 'Add to DB'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-ghost" onClick={resetForm} disabled={busy}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card config-card" style={{ marginBottom: 16 }}>
        <h3 className="card-title">Paste / import JSON</h3>
        <p className="muted" style={{ marginTop: 0 }}>
          Accepts an array of questions or{' '}
          <code>{'{ "version": 1, "questions": [...] }'}</code>. Writes straight to the DB.
        </p>
        <div className="config-row">
          <label className="config-label" htmlFor="admin-import-mode">
            Mode
          </label>
          <select
            id="admin-import-mode"
            className="config-input"
            value={importMode}
            onChange={(e) => setImportMode(e.target.value as 'merge' | 'replace')}
          >
            <option value="merge">Merge (upsert by id)</option>
            <option value="replace">Replace entire custom bank</option>
          </select>
        </div>
        <textarea
          className="config-input"
          rows={14}
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          spellCheck={false}
          style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12 }}
        />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          <button type="button" className="btn btn-primary" onClick={() => void onImportJson()} disabled={busy}>
            Import to DB
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setJsonText(QUESTION_JSON_EXAMPLE)}
            disabled={busy}
          >
            Load example
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setJsonText(exportCustomQuestionsJson(custom))}
            disabled={busy}
          >
            Load current bank
          </button>
          <button type="button" className="btn btn-ghost" onClick={onExport} disabled={busy}>
            Download JSON
          </button>
        </div>
      </div>

      <div className="card config-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <h3 className="card-title" style={{ margin: 0 }}>
            Custom questions ({filtered.length}
            {filtered.length !== custom.length ? ` / ${custom.length}` : ''})
          </h3>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => void clearAll()}
            disabled={!custom.length || busy}
          >
            Clear all custom
          </button>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0' }}>
          <select
            className="config-input"
            style={{ maxWidth: 220 }}
            value={filterSubject}
            onChange={(e) => {
              setFilterSubject(e.target.value as SubjectId | 'all');
              setFilterChapter('all');
            }}
          >
            <option value="all">All subjects</option>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.shortName}
              </option>
            ))}
          </select>
          <select
            className="config-input"
            style={{ maxWidth: 320 }}
            value={filterChapter}
            onChange={(e) => setFilterChapter(e.target.value)}
          >
            <option value="all">All chapters</option>
            {filterChapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
        {!filtered.length ? (
          <p className="muted">No custom questions in the database yet. Add one above or paste JSON.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {filtered.map((q) => {
              const subject = SUBJECTS.find((s) => s.id === q.subjectId);
              const chapter = subject?.chapters.find((c) => c.id === q.chapterId);
              return (
                <li
                  key={q.id}
                  style={{
                    borderTop: '1px solid var(--border, #e5e5e5)',
                    padding: '12px 0',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div className="muted" style={{ fontSize: 12 }}>
                        {q.id} · {subject?.shortName} · Ch {chapter?.number ?? '?'} · difficulty{' '}
                        {q.difficulty}
                      </div>
                      <div style={{ marginTop: 4 }}>{q.text}</div>
                      <div className="muted" style={{ marginTop: 6, fontSize: 13 }}>
                        Correct: {String.fromCharCode(65 + q.correct)}. {q.options[q.correct]}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => editQuestion(q)}
                        disabled={busy}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => void removeQuestion(q.id)}
                        disabled={busy}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
