import { useState } from 'react';
import { BRAND } from '../lib/brand';
import { askTutor } from '../lib/tutor';
import { useProgress } from '../lib/ProgressContext';
import { useLiveData } from '../lib/rmatom/LiveDataContext';
import type { ChatMessage } from '../types';

export function Tutor() {
  const { progress, setProgress } = useProgress();
  const live = useLiveData();
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  async function send() {
    const q = input.trim();
    if (!q || busy) return;
    setBusy(true);
    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      role: 'user',
      content: q,
      createdAt: new Date().toISOString(),
    };
    const pending = [...progress.chatMessages, userMsg].slice(-80);
    setProgress({ ...progress, chatMessages: pending });
    setInput('');
    try {
      let content = '';
      let citations: string[] = [];
      if (live.liveEnabled) {
        try {
          const data = await live.api.postAiChat(
            q,
            { brand: BRAND.name, level: live.level },
            pending.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          );
          if (typeof data === 'string') content = data;
          else if (data && typeof data === 'object') {
            content = String(
              data.reply || data.content || data.message || data.answer || JSON.stringify(data),
            );
          }
          citations = [`${BRAND.cloudLabel} AI`];
        } catch (e) {
          content = e instanceof Error ? e.message : 'Cloud tutor unavailable';
        }
      }
      if (!content) {
        const reply = await askTutor(q, { ...progress, chatMessages: pending });
        content = reply.content;
        citations = reply.citations;
      }
      const assistant: ChatMessage = {
        id: `m-${Date.now()}-a`,
        role: 'assistant',
        content,
        createdAt: new Date().toISOString(),
        citations,
      };
      setProgress({
        ...progress,
        chatMessages: [...pending, assistant].slice(-80),
      });
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    setProgress({ ...progress, chatMessages: [] });
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">AI Tutor</div>
        <h1 className="page-title">Ask {BRAND.short}</h1>
        <p className="page-sub">
          {live.liveEnabled
            ? `Connected to ${BRAND.cloudLabel} AI when available; falls back to local notes.`
            : `Local tutor on ${BRAND.name} materials — connect ${BRAND.cloudLabel} for full AI.`}
        </p>
      </div>

      <div className="card tutor-log">
        {!progress.chatMessages.length && (
          <p className="muted">Try “What is duration?” or “Explain GIPS purpose”.</p>
        )}
        {progress.chatMessages.map((m) => (
          <div key={m.id} className={`tutor-msg ${m.role}`}>
            <strong>{m.role === 'user' ? 'You' : BRAND.short}</strong>
            <pre>{m.content}</pre>
            {m.citations?.length ? (
              <p className="muted">Sources: {m.citations.join(' · ')}</p>
            ) : null}
          </div>
        ))}
      </div>

      <div className="tutor-compose">
        <textarea
          className="config-input"
          rows={3}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about a Level I concept…"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
        />
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void send()}>
            {busy ? 'Thinking…' : 'Send'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={clear}>
            Clear thread
          </button>
        </div>
      </div>
    </div>
  );
}
