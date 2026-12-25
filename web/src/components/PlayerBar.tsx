import { useEffect, useRef, useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import "./PlayerBar.css";

/* ── YouTube IFrame API の最小型定義 ── */
declare global {
  interface Window {
    YT: {
      Player: new (el: string | HTMLElement, opts: object) => YTPlayerInstance;
      PlayerState: { PLAYING: 1; PAUSED: 2; ENDED: 0; BUFFERING: 3 };
    };
    onYouTubeIframeAPIReady: () => void;
  }
}
interface YTPlayerInstance {
  loadVideoById: (id: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

function loadYTScript(cb: () => void) {
  if ((window as Window).YT?.Player) { cb(); return; }
  window.onYouTubeIframeAPIReady = cb;
  if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
  }
}

export function PlayerBar() {
  const { currentVideo, isPlaying, togglePlay, playNext, playPrev, close,
          _reportPlaying, _reportPaused, _reportEnded } = usePlayer();

  const iframeContainerRef = useRef<HTMLDivElement>(null);
  const ytRef  = useRef<YTPlayerInstance | null>(null);
  const [pct, setPct] = useState(0);
  const [ready, setReady] = useState(false);
  const prevVideoId = useRef<string | null>(null);

  /* ── YouTube IFrame API 初期化（一度だけ）── */
  useEffect(() => {
    loadYTScript(() => {
      if (!iframeContainerRef.current) return;
      ytRef.current = new window.YT.Player(iframeContainerRef.current, {
        height: "1", width: "1",
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0,
                      iv_load_policy: 3, modestbranding: 1, rel: 0 },
        events: {
          onReady: () => setReady(true),
          onStateChange: (e: { data: number }) => {
            const S = window.YT.PlayerState;
            if (e.data === S.PLAYING)  _reportPlaying();
            if (e.data === S.PAUSED)   _reportPaused();
            if (e.data === S.ENDED)    _reportEnded();
          },
        },
      });
    });
    return () => { ytRef.current?.destroy(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── 動画が変わったら loadVideoById ── */
  useEffect(() => {
    if (!ready || !ytRef.current || !currentVideo) return;
    if (currentVideo.video_id === prevVideoId.current && isPlaying) return;
    prevVideoId.current = currentVideo.video_id;
    ytRef.current.loadVideoById(currentVideo.video_id);
  }, [currentVideo, ready, isPlaying]);

  /* ── isPlaying の変化に追随 ── */
  useEffect(() => {
    if (!ready || !ytRef.current || !currentVideo) return;
    const state = ytRef.current.getPlayerState();
    const playing = state === 1;
    if (isPlaying && !playing)  ytRef.current.playVideo();
    if (!isPlaying && playing)  ytRef.current.pauseVideo();
  }, [isPlaying, ready, currentVideo]);

  /* ── プログレスバー ── */
  useEffect(() => {
    if (!currentVideo) return;
    const id = setInterval(() => {
      if (!ytRef.current) return;
      const dur = ytRef.current.getDuration();
      if (dur > 0) setPct((ytRef.current.getCurrentTime() / dur) * 100);
    }, 500);
    return () => clearInterval(id);
  }, [currentVideo]);

  if (!currentVideo) return null;

  return (
    <div className="player-bar">
      {/* プログレスライン */}
      <div
        className="player-progress"
        style={{ "--pct": `${pct}%` } as React.CSSProperties}
      />

      {/* 非表示 YouTube iframe */}
      <div className="player-yt-hidden">
        <div ref={iframeContainerRef} />
      </div>

      {/* 左: サムネ＋情報 */}
      <div className="player-info">
        <img className="player-thumb" src={currentVideo.thumbnail_url} alt={currentVideo.title} />
        <div className="player-text">
          <p className="player-title">{currentVideo.title}</p>
          <p className="player-performers">{currentVideo.performers.join(" × ")}</p>
        </div>
      </div>

      {/* 中: コントロール */}
      <div className="player-controls">
        <button className="player-btn" onClick={playPrev} title="前の曲">
          ⏮
        </button>
        <button className="player-btn player-btn-main" onClick={togglePlay} title={isPlaying ? "一時停止" : "再生"}>
          {isPlaying ? "⏸" : "▶"}
        </button>
        <button className="player-btn" onClick={playNext} title="次の曲">
          ⏭
        </button>
      </div>

      {/* 右: YouTube リンク＋閉じる */}
      <div className="player-actions">
        <a
          href={currentVideo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="player-yt-link"
          title="YouTubeで開く"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8A3 3 0 0 0 2.6 20c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8zM9.75 15.5v-7l6.3 3.5-6.3 3.5z"/>
          </svg>
        </a>
        <button className="player-btn player-close" onClick={close} title="閉じる">✕</button>
      </div>
    </div>
  );
}
