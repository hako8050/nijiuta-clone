import { useEffect, useMemo, useState } from "react";
import type { Video, VideosData } from "./types";
import { VideoCard } from "./components/VideoCard";
import { VideoListItem } from "./components/VideoListItem";
import { FilterBar } from "./components/FilterBar";
import "./App.css";

export type SortKey = "newest" | "oldest" | "title";
export type ViewMode = "grid" | "list";

export interface Filters {
  query: string;
  performer: string;
  soloCollab: "all" | "solo" | "collab";
  group: string;
}

const DATA_URL = "/data/videos_public.json";

export default function App() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [generatedAt, setGeneratedAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [view, setView] = useState<ViewMode>("grid");
  const [filters, setFilters] = useState<Filters>({
    query: "",
    performer: "",
    soloCollab: "all",
    group: "",
  });

  useEffect(() => {
    fetch(DATA_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<VideosData>;
      })
      .then((data) => {
        setVideos(data.videos);
        setGeneratedAt(data.generated_at);
        setLoading(false);
      })
      .catch((e: Error) => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  const allPerformers = useMemo(() => {
    const set = new Set<string>();
    for (const v of videos) v.performers.forEach((p) => set.add(p));
    return Array.from(set).sort();
  }, [videos]);

  const allGroups = useMemo(() => {
    const set = new Set<string>();
    for (const v of videos) if (v.group_name) set.add(v.group_name);
    return Array.from(set).sort();
  }, [videos]);

  const filtered = useMemo(() => {
    let result = videos;
    if (filters.query) {
      const q = filters.query.toLowerCase();
      result = result.filter((v) => v.title.toLowerCase().includes(q));
    }
    if (filters.performer) {
      result = result.filter((v) => v.performers.includes(filters.performer));
    }
    if (filters.soloCollab === "solo") {
      result = result.filter((v) => v.is_solo);
    } else if (filters.soloCollab === "collab") {
      result = result.filter((v) => !v.is_solo);
    }
    if (filters.group) {
      result = result.filter((v) => v.group_name === filters.group);
    }
    return result;
  }, [videos, filters]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (sort === "newest") return b.published_at.localeCompare(a.published_at);
      if (sort === "oldest") return a.published_at.localeCompare(b.published_at);
      return a.title.localeCompare(b.title);
    });
  }, [filtered, sort]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div>
            <h1>にじうた</h1>
            <p className="app-subtitle">にじさんじ 歌ってみた まとめ（非公式ファンサイト）</p>
          </div>
        </div>
      </header>

      <main className="app-main">
        <FilterBar
          filters={filters}
          sort={sort}
          view={view}
          allPerformers={allPerformers}
          allGroups={allGroups}
          onFiltersChange={setFilters}
          onSortChange={setSort}
          onViewChange={setView}
        />

        {loading && <p className="status">読み込み中...</p>}
        {error && (
          <p className="status error">
            データを読み込めませんでした: {error}
            <br />
            <small>collect.py を実行してください</small>
          </p>
        )}

        {!loading && !error && (
          <>
            <p className="result-count">
              {sorted.length} 件 / 全 {videos.length} 件
            </p>

            {view === "grid" ? (
              <div className="video-grid">
                {sorted.map((v) => (
                  <VideoCard key={v.video_id} video={v} />
                ))}
              </div>
            ) : (
              <div className="video-list">
                {sorted.map((v) => (
                  <VideoListItem key={v.video_id} video={v} />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <footer className="app-footer">
        <p>
          これはファンが作った非公式サイトです。
          動画の著作権は各配信者・にじさんじに帰属します。
        </p>
        {generatedAt && (
          <p className="data-updated">
            データ更新: {new Date(generatedAt).toLocaleString("ja-JP")}
          </p>
        )}
      </footer>
    </div>
  );
}
