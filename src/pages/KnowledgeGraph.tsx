import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../lib/brand';
import { buildKnowledgeGraph } from '../lib/knowledgeGraph';
import { useLiveData } from '../lib/rmatom/LiveDataContext';

export function KnowledgeGraph() {
  const live = useLiveData();
  const local = useMemo(() => buildKnowledgeGraph(), []);
  const [subject, setSubject] = useState('');
  const [tree, setTree] = useState<{
    label?: string;
    children?: { id: string; label: string; type?: string }[];
  } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (live.subjects[0] && !subject) setSubject(live.subjects[0].subjectId);
  }, [live.subjects, subject]);

  useEffect(() => {
    if (!live.liveEnabled || !subject) {
      setTree(null);
      return;
    }
    let alive = true;
    void live.api
      .fetchMindmap(subject)
      .then((body) => {
        if (!alive) return;
        const root = (body.treeData as { root?: typeof tree })?.root || null;
        setTree(root);
        setErr(null);
      })
      .catch((e) => {
        if (!alive) return;
        setErr(e instanceof Error ? e.message : 'Mindmap failed');
        setTree(null);
      });
    return () => {
      alive = false;
    };
  }, [live, subject]);

  const subjects = live.subjects.length
    ? live.subjects.map((s) => ({ subjectId: s.subjectId, name: s.name }))
    : local.nodes
        .filter((n) => n.group === 'subject')
        .map((n) => ({
          subjectId: n.subjectId || n.id,
          name: n.label,
        }));

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">AI Tools</div>
        <h1 className="page-title">Knowledge Graph</h1>
        <p className="page-sub">
          {live.liveEnabled
            ? `Live mindmap from ${BRAND.cloudLabel}.`
            : `Local chapter graph — connect ${BRAND.cloudLabel} for full mindmaps.`}
        </p>
      </div>

      <div className="card config-card" style={{ marginBottom: 16 }}>
        <select
          className="config-input"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        >
          {subjects.map((s) => (
            <option key={s.subjectId} value={s.subjectId}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {err && <p className="muted">{err}</p>}

      {tree ? (
        <div className="card">
          <h3 className="card-title">{tree.label}</h3>
          <ul className="muted" style={{ lineHeight: 1.7 }}>
            {(tree.children || []).map((ch) => (
              <li key={ch.id}>
                <strong>{ch.label}</strong>
                {ch.type ? ` · ${ch.type}` : ''}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="kg-wrap card">
          <svg viewBox="0 0 900 520" className="kg-svg" role="img" aria-label="Knowledge graph">
            {local.nodes
              .filter((n) => n.group === 'subject')
              .map((s, i) => {
                const cx = 80 + (i % 5) * 170;
                const cy = 80 + Math.floor(i / 5) * 220;
                return (
                  <g key={s.id}>
                    <circle cx={cx} cy={cy} r={18} className="kg-node subject" />
                    <text x={cx} y={cy + 4} textAnchor="middle" className="kg-label strong">
                      {s.label}
                    </text>
                  </g>
                );
              })}
          </svg>
        </div>
      )}

      <p className="muted" style={{ marginTop: 12 }}>
        Jump to <Link to="/practice">Practice</Link> or <Link to="/flashcards">Flashcards</Link>.
      </p>
    </div>
  );
}
