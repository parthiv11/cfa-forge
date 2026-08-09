import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../lib/brand';
import { searchContent } from '../lib/search';
import { useLiveData } from '../lib/rmatom/LiveDataContext';

type Hit = { kind: string; id: string; title: string; subtitle: string; path: string };

export function SearchPage() {
  const [q, setQ] = useState('');
  const [remoteHits, setRemoteHits] = useState<Hit[]>([]);
  const [busy, setBusy] = useState(false);
  const live = useLiveData();
  const localHits = useMemo(() => searchContent(q), [q]);

  async function runRemote(query: string) {
    if (!live.liveEnabled || query.trim().length < 2) {
      setRemoteHits([]);
      return;
    }
    setBusy(true);
    try {
      const body = await live.api.searchAll(query.trim());
      const results = body.results || {};
      const hits: Hit[] = [];
      for (const [kind, list] of Object.entries(results)) {
        if (!Array.isArray(list)) continue;
        for (const item of list.slice(0, 8)) {
          const row = item as {
            id?: string;
            title?: string;
            subtitle?: string;
            href?: string;
            navTarget?: string;
          };
          hits.push({
            kind,
            id: String(row.id || `${kind}-${hits.length}`),
            title: String(row.title || 'Result'),
            subtitle: String(row.subtitle || kind),
            path: String(row.href || row.navTarget || '/practice'),
          });
        }
      }
      setRemoteHits(hits);
    } catch {
      setRemoteHits([]);
    } finally {
      setBusy(false);
    }
  }

  const hits = live.liveEnabled && remoteHits.length ? remoteHits : localHits;

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">Find</div>
        <h1 className="page-title">Search</h1>
        <p className="page-sub">
          {live.liveEnabled
            ? `Search ${BRAND.cloudLabel} (questions, videos, tools) plus local fallback.`
            : `Search ${BRAND.name} subjects and local MCQs.`}
        </p>
      </div>
      <input
        className="config-input search-input"
        placeholder="e.g. duration, GIPS, WACC…"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          void runRemote(e.target.value);
        }}
        autoFocus
      />
      <div className="card" style={{ marginTop: 16 }}>
        {busy && <p className="muted">Searching…</p>}
        {!q.trim() ? (
          <p className="muted">Type at least 2 characters.</p>
        ) : !hits.length ? (
          <p className="muted">No matches.</p>
        ) : (
          <ul className="search-hits">
            {hits.map((h) => (
              <li key={`${h.kind}-${h.id}`}>
                <Link to={h.path.startsWith('/') ? h.path : '/practice'}>
                  <span className="hit-kind">{h.kind}</span>
                  <strong>{h.title}</strong>
                  <span className="muted"> {h.subtitle}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
