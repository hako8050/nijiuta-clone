import {
  createContext, useCallback, useContext, useState, type ReactNode,
} from "react";
import type { Video } from "../types";

interface PlayerContextValue {
  currentVideo: Video | null;
  queue: Video[];
  currentIndex: number;
  isPlaying: boolean;
  /* 外部から呼ぶ */
  play: (video: Video, queue?: Video[]) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrev: () => void;
  close: () => void;
  /* PlayerBar から呼ぶ（YouTube API イベントを反映） */
  _reportPlaying: () => void;
  _reportPaused: () => void;
  _reportEnded: () => void;
}

const Ctx = createContext<PlayerContextValue>({
  currentVideo: null, queue: [], currentIndex: -1, isPlaying: false,
  play: () => {}, togglePlay: () => {}, playNext: () => {}, playPrev: () => {},
  close: () => {}, _reportPlaying: () => {}, _reportPaused: () => {}, _reportEnded: () => {},
});

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentVideo, setCurrentVideo] = useState<Video | null>(null);
  const [queue, setQueue]               = useState<Video[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying]       = useState(false);

  const play = useCallback((video: Video, q?: Video[]) => {
    const nextQueue = q ?? queue;
    const idx = nextQueue.findIndex((v) => v.video_id === video.video_id);
    if (q) setQueue(q);
    setCurrentIndex(idx >= 0 ? idx : 0);
    setCurrentVideo(video);
    setIsPlaying(true);
  }, [queue]);

  const togglePlay = useCallback(() => setIsPlaying((p) => !p), []);
  const close      = useCallback(() => { setCurrentVideo(null); setIsPlaying(false); }, []);

  const playNext = useCallback(() => {
    if (!queue.length) return;
    const next = (currentIndex + 1) % queue.length;
    setCurrentIndex(next);
    setCurrentVideo(queue[next]);
    setIsPlaying(true);
  }, [queue, currentIndex]);

  const playPrev = useCallback(() => {
    if (!queue.length) return;
    const prev = (currentIndex - 1 + queue.length) % queue.length;
    setCurrentIndex(prev);
    setCurrentVideo(queue[prev]);
    setIsPlaying(true);
  }, [queue, currentIndex]);

  return (
    <Ctx.Provider value={{
      currentVideo, queue, currentIndex, isPlaying,
      play, togglePlay, playNext, playPrev, close,
      _reportPlaying: () => setIsPlaying(true),
      _reportPaused:  () => setIsPlaying(false),
      _reportEnded:   playNext,
    }}>
      {children}
    </Ctx.Provider>
  );
}

export const usePlayer = () => useContext(Ctx);
