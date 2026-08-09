import { useState } from 'react';
import { SUBJECTS } from '../data/curriculum';
import { useProgress } from '../lib/ProgressContext';
import type { SubjectId, WorkspaceDoc } from '../types';

export function Workspace() {
  const { progress, setProgress } = useProgress();
  const [name, setName] = useState('Reading notes');
  const [text, setText] = useState('');
  const [subjectId, setSubjectId] = useState<SubjectId | ''>('');
  const [activeId, setActiveId] = useState<string | null>(progress.workspaceDocs[0]?.id ?? null);
  const active = progress.workspaceDocs.find((d) => d.id === activeId) || null;

  function addDoc() {
    if (!text.trim()) return;
    const now = new Date().toISOString();
    const doc: WorkspaceDoc = {
      id: `doc-${Date.now()}`,
      name: name.trim() || 'Untitled',
      text: text.trim(),
      subjectId: subjectId || null,
      createdAt: now,
      updatedAt: now,
    };
    setProgress({ ...progress, workspaceDocs: [doc, ...progress.workspaceDocs].slice(0, 50) });
    setActiveId(doc.id);
    setText('');
  }

  function removeDoc(id: string) {
    const next = progress.workspaceDocs.filter((d) => d.id !== id);
    setProgress({ ...progress, workspaceDocs: next });
    setActiveId(next[0]?.id ?? null);
  }

  function onFile(file: File) {
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      setName(file.name);
      setText(
        `[PDF uploaded: ${file.name}]\nPaste extracted text here for search & AI tutor grounding.\n\n(Browser cannot OCR PDFs offline; paste text or use a text export.)`,
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setName(file.name);
      setText(String(reader.result || '').slice(0, 200_000));
    };
    reader.readAsText(file);
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">Workspace</div>
        <h1 className="page-title">Readings & notes</h1>
        <p className="page-sub">
          Store your own notes or pasted PDF text. Used by Search and the AI tutor — never third-party
          curriculum dumps.
        </p>
      </div>

      <div className="grid-2">
        <div className="card config-card">
          <h3 className="card-title">Add document</h3>
          <input
            className="config-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Title"
          />
          <select
            className="config-input"
            style={{ marginTop: 8 }}
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value as SubjectId | '')}
          >
            <option value="">No subject</option>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <textarea
            className="config-input"
            style={{ marginTop: 8, minHeight: 160, width: '100%' }}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste notes or extracted PDF text…"
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={addDoc}>
              Save to workspace
            </button>
            <label className="btn btn-ghost" style={{ cursor: 'pointer' }}>
              Upload .txt / .md / .pdf
              <input
                type="file"
                accept=".txt,.md,text/plain,application/pdf"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onFile(f);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Library ({progress.workspaceDocs.length})</h3>
          {!progress.workspaceDocs.length ? (
            <p className="muted">No documents yet.</p>
          ) : (
            <ul className="doc-list">
              {progress.workspaceDocs.map((d) => (
                <li key={d.id}>
                  <button type="button" className="linkish" onClick={() => setActiveId(d.id)}>
                    {d.name}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeDoc(d.id)}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
          {active && (
            <div style={{ marginTop: 16 }}>
              <h4>{active.name}</h4>
              <pre className="doc-preview">{active.text.slice(0, 4000)}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
