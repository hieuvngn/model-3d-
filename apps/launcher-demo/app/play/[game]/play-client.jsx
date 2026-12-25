'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export default function PlayClient({ game }) {
  const canvasRef = useRef(null);
  const appRef = useRef(null);
  const [status, setStatus] = useState('loading');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [level, setLevel] = useState(game.levels[0].id);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let cancelled = false;
    let app = null;
    let statsTimer = 0;

    (async () => {
      // Dynamic import here, not at module scope: the launcher route and the
      // initial play HTML stay free of three.js.
      const { startGame } = await import('@wenji/three-assets/boot');
      if (cancelled) return;
      app = await startGame({
        canvas: canvasRef.current,
        gameId: game.id,
        levelId: level,
        manifestUrl: process.env.NEXT_PUBLIC_ASSET_MANIFEST_URL || '/assets/manifest.json',
        assetBaseUrl: process.env.NEXT_PUBLIC_ASSET_BASE_URL || '/assets',
        onProgress: (event) => {
          if (cancelled) return;
          // Only the preload phase knows the batch total. Per-asset transfer
          // ratios would jump the bar to 100% after the first file.
          if (event.phase === 'preload') setProgress(event.ratio);
        },
        onReady: (ready) => {
          if (cancelled) return;
          appRef.current = ready;
          setStatus('ready');
          setProgress(1);
          setStats({ ...ready.engine.stats });
          statsTimer = window.setInterval(() => setStats({ ...ready.engine.stats }), 400);
        },
        onError: (err) => {
          if (!cancelled) {
            setError(err);
            setStatus('error');
          }
        },
      });
      if (cancelled) app.stop();
    })().catch((err) => {
      if (!cancelled) {
        setError(err);
        setStatus('error');
      }
    });

    return () => {
      cancelled = true;
      window.clearInterval(statsTimer);
      appRef.current = null;
      app?.stop();
    };
    // `level` is intentionally not a dependency: level changes go through
    // game.setLevel() without re-creating the renderer or re-fetching shared assets.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.id]);

  async function changeLevel(next) {
    if (next === level || !appRef.current) return;
    setLevel(next);
    setStatus('loading');
    setProgress(0);
    try {
      await appRef.current.game.setLevel(next);
      setStatus('ready');
      setProgress(1);
    } catch (err) {
      setError(err);
      setStatus('error');
    }
  }

  return (
    <main className="play-shell">
      <div className="play-bar">
        <Link href="/">← Launcher</Link>
        <h1>{game.title}</h1>
        <div className="levels" aria-label="Chọn level">
          {game.levels.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={level === item.id}
              onClick={() => changeLevel(item.id)}
            >
              {item.title}
            </button>
          ))}
        </div>
        <span className="spacer" />
        {stats ? (
          <span className="badge">
            {stats.calls} draw · {stats.triangles.toLocaleString()} tris · {stats.assets} assets
          </span>
        ) : null}
      </div>
      <div className="stage">
        <canvas ref={canvasRef} aria-label={`${game.title} — cảnh 3D`} />
        {status === 'loading' ? (
          <div className="loading">
            <div>
              <strong>Đang tải level…</strong>
              <div className="progress">
                <span style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
              <p className="note">Chỉ asset của level hiện tại được tải.</p>
            </div>
          </div>
        ) : null}
        {status === 'error' ? (
          <div className="error">
            <div>
              <strong>Không tải được game.</strong>
              <p>{error?.message ?? 'Lỗi không xác định'}</p>
              {error?.cause?.message ? <p className="note">{error.cause.message}</p> : null}
            </div>
          </div>
        ) : null}
        {status === 'ready' && stats ? (
          <div className="hud">
            draw calls: {stats.calls}
            <br />
            triangles: {stats.triangles.toLocaleString()}
            <br />
            assets: {stats.assets} · textures: {stats.textures}
          </div>
        ) : null}
      </div>
    </main>
  );
}
