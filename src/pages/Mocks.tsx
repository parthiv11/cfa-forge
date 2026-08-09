import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SUBJECTS } from '../data/curriculum';
import { QUESTIONS, questionsForSubject } from '../data/questions';
import {
  FULL_COUNT_PRESETS,
  FULL_MINUTE_PRESETS,
  MOCK_COUNT_PRESETS,
  MOCK_MINUTE_PRESETS,
  WEEKLY_COUNT_PRESETS,
  WEEKLY_MINUTE_PRESETS,
  clampInt,
} from '../lib/config';
import {
  saveMockSelection,
  setActiveSession,
  updatePracticeConfig,
} from '../lib/progress';
import { useProgress } from '../lib/ProgressContext';
import {
  buildFullMockSession,
  buildSubjectMockSession,
  buildWeeklySession,
  resolveSessionSize,
} from '../lib/session';
import type { SubjectId } from '../types';

type FormatId = 'curated' | 'subject' | 'full';

export function Mocks() {
  const [format, setFormat] = useState<FormatId>('subject');
  const { progress, setProgress } = useProgress();
  const [subjectId, setSubjectId] = useState<SubjectId | null>(
    () => progress.lastMockSubjectId,
  );
  const navigate = useNavigate();
  const cfg = progress.practiceConfig;

  const subjectCounts = useMemo(
    () =>
      Object.fromEntries(
        SUBJECTS.map((s) => [s.id, Math.max(1, Math.ceil(questionsForSubject(s.id).length / 12))]),
      ) as Record<SubjectId, number>,
    [],
  );

  const subjectPool = subjectId ? questionsForSubject(subjectId).length : 0;
  const bankTotal = QUESTIONS.length;

  const formats = [
    {
      id: 'curated' as const,
      name: 'Weekly Tests',
      duration: `${cfg.weeklyMinutes} min`,
      questions: `${cfg.weeklyQuestionCount} questions`,
      desc: 'Hand-picked chapter mixes across subjects — a focused multi-topic test.',
    },
    {
      id: 'subject' as const,
      name: 'Subject Mock',
      duration: `${cfg.subjectMockMinutes} min`,
      questions: `${cfg.subjectMockQuestionCount} questions`,
      desc: 'Deep dive into a single subject with a configurable timed question set.',
    },
    {
      id: 'full' as const,
      name: 'Full Mock',
      duration: `${cfg.fullMockMinutes} min`,
      questions: `${cfg.fullMockQuestionCount} questions`,
      desc: 'Complete exam-length simulation across every subject, timed end-to-end.',
    },
  ];

  const summary = useMemo(() => {
    if (format === 'curated') {
      const size = resolveSessionSize(bankTotal, cfg.weeklyQuestionCount, cfg.allowQuestionReuse);
      return {
        title: 'Weekly Test',
        detail: `${size} questions · ${cfg.weeklyMinutes} minutes · mixed subjects`,
        canStart: size > 0,
        size,
        pool: bankTotal,
        minutes: cfg.weeklyMinutes,
      };
    }
    if (format === 'full') {
      const size = resolveSessionSize(bankTotal, cfg.fullMockQuestionCount, cfg.allowQuestionReuse);
      return {
        title: 'Full Mock',
        detail: `${size} questions · ${cfg.fullMockMinutes} minutes · all subjects`,
        canStart: size > 0,
        size,
        pool: bankTotal,
        minutes: cfg.fullMockMinutes,
      };
    }
    const size = subjectId
      ? resolveSessionSize(subjectPool, cfg.subjectMockQuestionCount, cfg.allowQuestionReuse)
      : 0;
    return {
      title: 'Subject Mock',
      detail: subjectId
        ? `${size} questions · ${cfg.subjectMockMinutes} minutes · ${SUBJECTS.find((s) => s.id === subjectId)?.name}`
        : 'Pick a subject to see tests',
      canStart: !!subjectId && size > 0,
      size: size || cfg.subjectMockQuestionCount,
      pool: subjectPool,
      minutes: cfg.subjectMockMinutes,
    };
  }, [format, subjectId, cfg, bankTotal, subjectPool]);

  function patchConfig(patch: Partial<typeof cfg>) {
    setProgress(updatePracticeConfig(patch));
  }

  function pickSubject(id: SubjectId) {
    setSubjectId(id);
    setProgress(saveMockSelection(id));
  }

  function start() {
    if (!summary.canStart) return;
    if (progress.activeSession) {
      const ok = confirm(
        'You already have a session in progress. Starting a new one will discard it. Continue?',
      );
      if (!ok) return;
    }
    const session =
      format === 'curated'
        ? buildWeeklySession(cfg)
        : format === 'full'
          ? buildFullMockSession(cfg)
          : buildSubjectMockSession(subjectId!, cfg);
    setProgress(setActiveSession(session));
    navigate(`/session/${session.id}`);
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">Exam Simulation</div>
        <h1 className="page-title">Mock Tests</h1>
        <p className="page-sub">
          Simulate exam conditions with timed practice tests — weekly mixes, single-subject mocks, or
          a full exam-length run.
        </p>
      </div>

      <div className="step-head">
        <div className="step-num">1</div>
        <div>
          <strong>Choose a test format</strong>
          <div className="muted">Pick how you want to simulate the exam.</div>
        </div>
      </div>

      <div className="format-grid">
        {formats.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`format-card${format === f.id ? ' selected' : ''}`}
            onClick={() => setFormat(f.id)}
          >
            {format === f.id ? <span className="check">✓</span> : null}
            <div style={{ fontWeight: 800, marginBottom: 6 }}>{f.name}</div>
            <div className="muted" style={{ marginBottom: 10 }}>
              {f.duration} · {f.questions}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.45 }}>{f.desc}</div>
          </button>
        ))}
      </div>

      {format === 'subject' && (
        <>
          <div className="step-head">
            <div className="step-num">2</div>
            <div>
              <strong>Choose a subject</strong>
              <div className="muted">
                Subject mocks draw {cfg.subjectMockQuestionCount} questions in{' '}
                {cfg.subjectMockMinutes} minutes.
              </div>
            </div>
          </div>

          <div className="subject-chips">
            {SUBJECTS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`chip${subjectId === s.id ? ' selected' : ''}`}
                onClick={() => pickSubject(s.id)}
              >
                {s.name}
                <span className="count">{subjectCounts[s.id]}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {(format === 'curated' || format === 'full') && (
        <div className="step-head">
          <div className="step-num">2</div>
          <div>
            <strong>{format === 'curated' ? 'Weekly mix ready' : 'Full exam ready'}</strong>
            <div className="muted">
              {format === 'curated'
                ? 'Questions are sampled across subjects for a balanced weekly set.'
                : 'Questions are drawn from every Level I subject for a full simulation.'}
            </div>
          </div>
        </div>
      )}

      <div className="step-head">
        <div className="step-num">3</div>
        <div>
          <strong>Configure mock</strong>
          <div className="muted">Adjust question count and time limit for this format.</div>
        </div>
      </div>

      <div className="card config-card">
        {format === 'subject' && (
          <>
            <div className="config-row">
              <label className="config-label" htmlFor="mock-count">
                Questions
              </label>
              <div className="config-controls">
                <div className="preset-row">
                  {MOCK_COUNT_PRESETS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`preset${cfg.subjectMockQuestionCount === n ? ' active' : ''}`}
                      onClick={() => patchConfig({ subjectMockQuestionCount: n })}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <input
                  id="mock-count"
                  className="config-input"
                  type="number"
                  min={1}
                  max={100}
                  value={cfg.subjectMockQuestionCount}
                  onChange={(e) =>
                    patchConfig({
                      subjectMockQuestionCount: clampInt(Number(e.target.value), 1, 100),
                    })
                  }
                />
              </div>
            </div>
            <div className="config-row">
              <label className="config-label" htmlFor="mock-mins">
                Time limit
              </label>
              <div className="config-controls">
                <div className="preset-row">
                  {MOCK_MINUTE_PRESETS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`preset${cfg.subjectMockMinutes === n ? ' active' : ''}`}
                      onClick={() => patchConfig({ subjectMockMinutes: n })}
                    >
                      {n}m
                    </button>
                  ))}
                </div>
                <input
                  id="mock-mins"
                  className="config-input"
                  type="number"
                  min={1}
                  max={180}
                  value={cfg.subjectMockMinutes}
                  onChange={(e) =>
                    patchConfig({ subjectMockMinutes: clampInt(Number(e.target.value), 1, 180) })
                  }
                />
                <span className="muted">minutes</span>
              </div>
            </div>
          </>
        )}

        {format === 'curated' && (
          <>
            <div className="config-row">
              <label className="config-label" htmlFor="weekly-count">
                Questions
              </label>
              <div className="config-controls">
                <div className="preset-row">
                  {WEEKLY_COUNT_PRESETS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`preset${cfg.weeklyQuestionCount === n ? ' active' : ''}`}
                      onClick={() => patchConfig({ weeklyQuestionCount: n })}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <input
                  id="weekly-count"
                  className="config-input"
                  type="number"
                  min={1}
                  max={100}
                  value={cfg.weeklyQuestionCount}
                  onChange={(e) =>
                    patchConfig({ weeklyQuestionCount: clampInt(Number(e.target.value), 1, 100) })
                  }
                />
              </div>
            </div>
            <div className="config-row">
              <label className="config-label" htmlFor="weekly-mins">
                Time limit
              </label>
              <div className="config-controls">
                <div className="preset-row">
                  {WEEKLY_MINUTE_PRESETS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`preset${cfg.weeklyMinutes === n ? ' active' : ''}`}
                      onClick={() => patchConfig({ weeklyMinutes: n })}
                    >
                      {n}m
                    </button>
                  ))}
                </div>
                <input
                  id="weekly-mins"
                  className="config-input"
                  type="number"
                  min={1}
                  max={180}
                  value={cfg.weeklyMinutes}
                  onChange={(e) =>
                    patchConfig({ weeklyMinutes: clampInt(Number(e.target.value), 1, 180) })
                  }
                />
                <span className="muted">minutes</span>
              </div>
            </div>
          </>
        )}

        {format === 'full' && (
          <>
            <div className="config-row">
              <label className="config-label" htmlFor="full-count">
                Questions
              </label>
              <div className="config-controls">
                <div className="preset-row">
                  {FULL_COUNT_PRESETS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`preset${cfg.fullMockQuestionCount === n ? ' active' : ''}`}
                      onClick={() => patchConfig({ fullMockQuestionCount: n })}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <input
                  id="full-count"
                  className="config-input"
                  type="number"
                  min={1}
                  max={180}
                  value={cfg.fullMockQuestionCount}
                  onChange={(e) =>
                    patchConfig({ fullMockQuestionCount: clampInt(Number(e.target.value), 1, 180) })
                  }
                />
              </div>
            </div>
            <div className="config-row">
              <label className="config-label" htmlFor="full-mins">
                Time limit
              </label>
              <div className="config-controls">
                <div className="preset-row">
                  {FULL_MINUTE_PRESETS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`preset${cfg.fullMockMinutes === n ? ' active' : ''}`}
                      onClick={() => patchConfig({ fullMockMinutes: n })}
                    >
                      {n}m
                    </button>
                  ))}
                </div>
                <input
                  id="full-mins"
                  className="config-input"
                  type="number"
                  min={1}
                  max={300}
                  value={cfg.fullMockMinutes}
                  onChange={(e) =>
                    patchConfig({ fullMockMinutes: clampInt(Number(e.target.value), 1, 300) })
                  }
                />
                <span className="muted">minutes</span>
              </div>
            </div>
          </>
        )}

        <label className="config-label">
          <input
            type="checkbox"
            checked={cfg.allowQuestionReuse}
            onChange={(e) => patchConfig({ allowQuestionReuse: e.target.checked })}
          />{' '}
          Reuse questions if the bank is smaller than the requested count
        </label>

        <p className="muted" style={{ margin: '10px 0 0' }}>
          This test will use {summary.size} question{summary.size === 1 ? '' : 's'} ({summary.pool}{' '}
          unique in bank) · {summary.minutes} min.
        </p>
      </div>

      <div className="sticky-bar">
        <div>
          <strong>
            {summary.title}
            {format === 'subject' && subjectId
              ? `: ${SUBJECTS.find((s) => s.id === subjectId)?.name}`
              : format === 'subject'
                ? ': Pick a subject'
                : ''}
          </strong>
          <div className="muted">{summary.detail}</div>
        </div>
        <button type="button" className="btn btn-primary" disabled={!summary.canStart} onClick={start}>
          Start Test →
        </button>
      </div>
    </div>
  );
}
