import { useMemo, useState } from 'react';
import { BRAND } from '../lib/brand';
import { VIDEOS } from '../data/videos';
import { useProgress } from '../lib/ProgressContext';
import { useLiveData } from '../lib/rmatom/LiveDataContext';

export function Videos() {
  const { progress, setProgress } = useProgress();
  const live = useLiveData();
  const [busy, setBusy] = useState<string | null>(null);

  const catalog = useMemo(() => {
    if (live.videos.length) {
      return live.videos.map((v) => ({
        id: v._id,
        title: v.title || 'Lecture',
        subject: v.subjectName || v.subjectId || '',
        url: v.youtubeVideoId
          ? `https://www.youtube.com/embed/${v.youtubeVideoId}`
          : v.url || '',
        durationSec: v.durationSeconds || 0,
        description: v.chapterName || '',
      }));
    }
    return VIDEOS.map((v) => ({
      id: v.id,
      title: v.title,
      subject: v.subjectId,
      url: v.url,
      durationSec: v.durationSec,
      description: v.description,
    }));
  }, [live.videos]);

  async function markComplete(id: string) {
    setBusy(id);
    try {
      if (live.liveEnabled) {
        await live.api.putVideoProgress(id, {
          completed: true,
          positionSec: progress.videoProgress[id]?.positionSec || 0,
        });
      }
      setProgress({
        ...progress,
        videoProgress: {
          ...progress.videoProgress,
          [id]: {
            positionSec: progress.videoProgress[id]?.positionSec || 0,
            completed: true,
            updatedAt: new Date().toISOString(),
          },
        },
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-kicker">Lectures</div>
        <h1 className="page-title">Video Lectures</h1>
        <p className="page-sub">
          {live.videos.length
            ? `${catalog.length} lectures from ${BRAND.cloudLabel} (page 1).`
            : `Placeholder catalog — connect ${BRAND.cloudLabel} in Settings for live lectures.`}
        </p>
      </div>

      <div className="video-grid">
        {catalog.map((v) => {
          const prog = progress.videoProgress[v.id];
          return (
            <div className="card video-card" key={v.id}>
              <h3 className="card-title">{v.title}</h3>
              <p className="muted">
                {v.subject}
                {v.durationSec ? ` · ${Math.round(v.durationSec / 60)} min` : ''}
              </p>
              {v.description && <p className="muted">{v.description}</p>}
              {v.url ? (
                <div className="video-frame">
                  <iframe
                    title={v.title}
                    src={v.url}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <p className="muted">No embed URL</p>
              )}
              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busy === v.id}
                  onClick={() => void markComplete(v.id)}
                >
                  Mark complete
                </button>
              </div>
              <p className="muted" style={{ marginTop: 8 }}>
                {prog?.completed ? 'Completed' : 'Not started'}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
