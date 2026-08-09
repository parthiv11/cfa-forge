import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SUBJECTS } from '../data/curriculum';
import { questionsForChapters } from '../data/questions';
import { BRAND } from '../lib/brand';
import { CHAPTERWISE_COUNT_PRESETS, clampInt } from '../lib/config';
import {
  savePracticeSelection,
  setActiveSession,
  updatePracticeConfig,
} from '../lib/progress';
import { useProgress } from '../lib/ProgressContext';
import { adaptRemoteQuestion, buildRemoteSession } from '../lib/rmatom/adapters';
import { useLiveData } from '../lib/rmatom/LiveDataContext';
import { buildChapterwiseSession, resolveSessionSize } from '../lib/session';
import type { SubjectId } from '../types';

export function Practice() {
  const { progress, setProgress } = useProgress();
  const live = useLiveData();
  const cfg = progress.practiceConfig;
  const [selectedSubjects, setSelectedSubjects] = useState<Set<SubjectId>>(
    () => new Set(progress.lastPracticeSubjects),
  );
  const [selectedChapters, setSelectedChapters] = useState<Set<string>>(
    () => new Set(progress.lastPracticeChapters),
  );
  const [liveSubject, setLiveSubject] = useState('');
  const [starting, setStarting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (live.practiceSubjects[0] && !liveSubject) {
      setLiveSubject(live.practiceSubjects[0].subjectName);
    }
  }, [live.practiceSubjects, liveSubject]);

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
        const subject = SUBJECTS.find((s) => s.id === id);
        setSelectedChapters((chs) => {
          const c = new Set(chs);
          subject?.chapters.forEach((ch) => c.add(ch.id));
          return c;
        });
      }
      return next;
    });
  }

  async function startLive() {
    if (!liveSubject) return;
    if (progress.activeSession) {
      const ok = confirm('Replace in-progress session?');
      if (!ok) return;
    }
    setStarting(true);
    try {
      const { data } = await live.api.fetchPracticeQuestions({
        subject: liveSubject,
        limit: cfg.chapterwiseQuestionCount,
      });
      const qs = data.map((q, i) => adaptRemoteQuestion(q, i));
      if (!qs.length) throw new Error('No questions returned');
      const session = buildRemoteSession(qs, {
        type: 'chapterwise',
        timed: cfg.chapterwiseTimed,
        minutes: cfg.chapterwiseMinutes,
      });
      setProgress(setActiveSession(session));
      navigate(`/session/${session.id}`);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Could not load questions');
    } finally {
      setStarting(false);
    }
  }

  function startLocal() {
    if (!selectedChapters.size || sessionSize <= 0) return;
    if (progress.activeSession) {
      const ok = confirm('Replace in-progress session?');
      if (!ok) return;
    }
    const session = buildChapterwiseSession([...selectedChapters], cfg);
    setProgress(setActiveSession(session));
    navigate(`/session/${session.id}`);
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">Practice</div>
        <h1 className="page-title">Chapterwise MCQs</h1>
        <p className="page-sub">
          {live.liveEnabled
            ? `Live ${BRAND.cloudLabel} sets, plus local ${BRAND.name} bank.`
            : `Local ${BRAND.name} bank — connect ${BRAND.cloudLabel} in Settings for the full set.`}
        </p>
      </div>

      {live.liveEnabled && live.practiceSubjects.length > 0 && (
        <div className="card config-card" style={{ marginBottom: 16 }}>
          <h3 className="card-title">Live practice</h3>
          <select
            className="config-input"
            value={liveSubject}
            onChange={(e) => setLiveSubject(e.target.value)}
          >
            {live.practiceSubjects.map((s) => (
              <option key={s.subjectName} value={s.subjectName}>
                {s.subjectName} · {s.totalQuestions} Q
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: 12 }}
            disabled={starting || !liveSubject}
            onClick={() => void startLive()}
          >
            {starting ? 'Loading…' : `Start live (${cfg.chapterwiseQuestionCount} Q)`}
          </button>
        </div>
      )}

      <div className="step-head">
        <div className="step-num">1</div>
        <div>
          <strong>Local subjects</strong>
          <div className="muted">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                const allSubjects = new Set(SUBJECTS.map((s) => s.id));
                const allChapters = new Set(SUBJECTS.flatMap((s) => s.chapters.map((c) => c.id)));
                setSelectedSubjects(allSubjects);
                setSelectedChapters(allChapters);
              }}
            >
              Select all
            </button>{' '}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setSelectedSubjects(new Set());
                setSelectedChapters(new Set());
              }}
            >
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
            {s.shortName}
          </button>
        ))}
      </div>

      {available.map((s) => (
        <div key={s.id} className="card" style={{ marginTop: 12 }}>
          <h3 className="card-title">{s.name}</h3>
          <div className="chapter-grid">
            {s.chapters.map((ch) => (
              <label key={ch.id} className="chapter-check">
                <input
                  type="checkbox"
                  checked={selectedChapters.has(ch.id)}
                  onChange={() => {
                    setSelectedChapters((prev) => {
                      const next = new Set(prev);
                      if (next.has(ch.id)) next.delete(ch.id);
                      else next.add(ch.id);
                      return next;
                    });
                  }}
                />{' '}
                {ch.number}. {ch.title}
              </label>
            ))}
          </div>
        </div>
      ))}

      <div className="card config-card" style={{ marginTop: 16 }}>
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
          <input
            className="config-input"
            style={{ width: 72 }}
            type="number"
            value={cfg.chapterwiseQuestionCount}
            onChange={(e) =>
              patchConfig({ chapterwiseQuestionCount: clampInt(Number(e.target.value), 1, 100) })
            }
          />
        </div>
        <label className="config-label" style={{ marginTop: 10 }}>
          <input
            type="checkbox"
            checked={cfg.chapterwiseTimed}
            onChange={(e) => patchConfig({ chapterwiseTimed: e.target.checked })}
          />{' '}
          Timed ({cfg.chapterwiseMinutes} min)
        </label>
      </div>

      <div className="sticky-bar">
        <div>
          <strong>Local · {sessionSize} Q</strong>
          <div className="muted">{availableCount} in selected chapters</div>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!selectedChapters.size || sessionSize <= 0}
          onClick={startLocal}
        >
          Start local →
        </button>
      </div>
    </div>
  );
}
