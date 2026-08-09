import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SUBJECTS } from '../data/curriculum';
import { questionsForChapters } from '../data/questions';
import {
  CHAPTERWISE_COUNT_PRESETS,
  clampInt,
} from '../lib/config';
import {
  savePracticeSelection,
  setActiveSession,
  updatePracticeConfig,
} from '../lib/progress';
import { useProgress } from '../lib/ProgressContext';
import { buildChapterwiseSession, resolveSessionSize } from '../lib/session';
import type { SubjectId } from '../types';

export function Practice() {
  const { progress, setProgress } = useProgress();
  const cfg = progress.practiceConfig;
  const [selectedSubjects, setSelectedSubjects] = useState<Set<SubjectId>>(
    () => new Set(progress.lastPracticeSubjects),
  );
  const [selectedChapters, setSelectedChapters] = useState<Set<string>>(
    () => new Set(progress.lastPracticeChapters),
  );
  const navigate = useNavigate();

  useEffect(() => {
    const subjects = [...selectedSubjects].sort().join(',');
    const chapters = [...selectedChapters].sort().join(',');
    const prevSubjects = [...progress.lastPracticeSubjects].sort().join(',');
    const prevChapters = [...progress.lastPracticeChapters].sort().join(',');
    if (subjects === prevSubjects && chapters === prevChapters) return;
    setProgress(savePracticeSelection([...selectedSubjects], [...selectedChapters]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSubjects, selectedChapters, setProgress]);

  const available = useMemo(
    () => SUBJECTS.filter((s) => selectedSubjects.has(s.id)),
    [selectedSubjects],
  );

  const availableCount = questionsForChapters([...selectedChapters]).length;
  const sessionSize = resolveSessionSize(
    availableCount,
    cfg.chapterwiseQuestionCount,
    cfg.allowQuestionReuse,
  );

  function patchConfig(patch: Partial<typeof cfg>) {
    setProgress(updatePracticeConfig(patch));
  }

  function toggleSubject(id: SubjectId) {
    setSelectedSubjects((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        const subject = SUBJECTS.find((s) => s.id === id);
        setSelectedChapters((chs) => {
          const c = new Set(chs);
          subject?.chapters.forEach((ch) => c.delete(ch.id));
          return c;
        });
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function selectAllSubjects() {
    setSelectedSubjects(new Set(SUBJECTS.map((s) => s.id)));
  }

  function clearSubjects() {
    setSelectedSubjects(new Set());
    setSelectedChapters(new Set());
  }

  function toggleChapter(id: string) {
    setSelectedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAllChapters(subjectId: SubjectId) {
    const subject = SUBJECTS.find((s) => s.id === subjectId);
    if (!subject) return;
    setSelectedChapters((prev) => {
      const next = new Set(prev);
      subject.chapters.forEach((c) => next.add(c.id));
      return next;
    });
  }

  function start() {
    if (!selectedChapters.size || sessionSize === 0) return;
    if (progress.activeSession) {
      const ok = confirm(
        'You already have a session in progress. Starting a new one will discard it. Continue?',
      );
      if (!ok) return;
    }
    const session = buildChapterwiseSession([...selectedChapters], cfg);
    setProgress(setActiveSession(session));
    navigate(`/session/${session.id}`);
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">Practice on Demand</div>
        <h1 className="page-title">Chapterwise MCQs</h1>
        <p className="page-sub">
          Mix and match any subjects and chapters into one focused practice set — short, sharp, and
          exam-styled.
        </p>
      </div>

      <div className="step-head">
        <div className="step-num">1</div>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <strong>Select subjects</strong>
            <div className="muted">Choose which CFA topics to include.</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={selectAllSubjects}>
              Select all
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearSubjects}>
              Clear
            </button>
          </div>
        </div>
      </div>

      <div className="subject-chips">
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`chip${selectedSubjects.has(s.id) ? ' selected' : ''}`}
            onClick={() => toggleSubject(s.id)}
          >
            {selectedSubjects.has(s.id) ? '✓ ' : ''}
            {s.name}
            <span className="muted" style={{ fontWeight: 500, marginLeft: 6 }}>
              {s.chapters.length} chapters
            </span>
          </button>
        ))}
      </div>

      <div className="step-head">
        <div className="step-num">2</div>
        <div>
          <strong>Select chapters</strong>
          <div className="muted">Pick the chapters you want to practice.</div>
        </div>
      </div>

      {available.length === 0 ? (
        <div className="card empty-state">Select at least one subject to see chapters.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {available.map((s) => {
            const selectedCount = s.chapters.filter((c) => selectedChapters.has(c.id)).length;
            return (
              <div className="chapter-panel" key={s.id}>
                <div className="chapter-panel-head">
                  <div>
                    <strong>{s.name}</strong>
                    <div className="muted">
                      {selectedCount} / {s.chapters.length} chapters selected
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => selectAllChapters(s.id)}
                  >
                    Select all
                  </button>
                </div>
                <div className="chapter-list">
                  {s.chapters.map((ch) => (
                    <label className="chapter-row" key={ch.id}>
                      <input
                        type="checkbox"
                        checked={selectedChapters.has(ch.id)}
                        onChange={() => toggleChapter(ch.id)}
                      />
                      <span>
                        <strong>Ch {ch.number}</strong> — {ch.title}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="step-head">
        <div className="step-num">3</div>
        <div>
          <strong>Configure test</strong>
          <div className="muted">Set how many questions to draw from your selection.</div>
        </div>
      </div>

      <div className="card config-card">
        <div className="config-row">
          <label className="config-label" htmlFor="cw-count">
            Questions
          </label>
          <div className="config-controls">
            <div className="preset-row">
              {CHAPTERWISE_COUNT_PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`preset${cfg.chapterwiseQuestionCount === n ? ' active' : ''}`}
                  onClick={() => patchConfig({ chapterwiseQuestionCount: n })}
                >
                  {n}
                </button>
              ))}
            </div>
            <input
              id="cw-count"
              className="config-input"
              type="number"
              min={1}
              max={100}
              value={cfg.chapterwiseQuestionCount}
              onChange={(e) =>
                patchConfig({ chapterwiseQuestionCount: clampInt(Number(e.target.value), 1, 100) })
              }
            />
          </div>
        </div>

        <div className="config-row">
          <label className="config-label">
            <input
              type="checkbox"
              checked={cfg.chapterwiseTimed}
              onChange={(e) => patchConfig({ chapterwiseTimed: e.target.checked })}
            />{' '}
            Timed session
          </label>
          {cfg.chapterwiseTimed && (
            <div className="config-controls">
              <input
                className="config-input"
                type="number"
                min={1}
                max={180}
                value={cfg.chapterwiseMinutes}
                onChange={(e) =>
                  patchConfig({ chapterwiseMinutes: clampInt(Number(e.target.value), 1, 180) })
                }
              />
              <span className="muted">minutes</span>
            </div>
          )}
        </div>

        <label className="config-label">
          <input
            type="checkbox"
            checked={cfg.allowQuestionReuse}
            onChange={(e) => patchConfig({ allowQuestionReuse: e.target.checked })}
          />{' '}
          Reuse questions if the bank is smaller than the requested count
        </label>

        <p className="muted" style={{ margin: '10px 0 0' }}>
          {selectedChapters.size === 0
            ? 'Select chapters to see the final session size.'
            : `This set will use ${sessionSize} question${sessionSize === 1 ? '' : 's'} (${availableCount} unique in bank).`}
        </p>
      </div>

      <div className="sticky-bar">
        <div>
          <strong>Your Selection</strong>
          <div className="muted">
            {selectedSubjects.size} subject{selectedSubjects.size === 1 ? '' : 's'} ·{' '}
            {selectedChapters.size} chapter{selectedChapters.size === 1 ? '' : 's'}
            {selectedChapters.size > 0
              ? ` · ${sessionSize} questions${cfg.chapterwiseTimed ? ` · ${cfg.chapterwiseMinutes} min` : ''}`
              : ''}
          </div>
          {selectedChapters.size === 0 && (
            <div className="muted">Select at least one chapter to continue.</div>
          )}
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!selectedChapters.size || sessionSize === 0}
          onClick={start}
        >
          Start Practice →
        </button>
      </div>
    </div>
  );
}
