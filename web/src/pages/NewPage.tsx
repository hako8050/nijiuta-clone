import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useData } from "../context/DataContext";
import { usePlayer } from "../context/PlayerContext";
import { FilterBar } from "../components/FilterBar";
import { VideoCard } from "../components/VideoCard";
import { VideoListItem } from "../components/VideoListItem";
import type { Video } from "../types";
import "./NewPage.css";

type SortKey = "published_at" | "scheduled_at" | "view_count";
type ViewMode = "grid" | "list";

function sortVideos(videos: Video[], sort: SortKey): Video[] {
  return [...videos].sort((a, b) => {
    if (sort === "view_count") {
      return (b.view_count ?? 0) - (a.view_count ?? 0);
    }
    if (sort === "scheduled_at") {
      const da = new Date(a.scheduled_at ?? a.published_at).getTime();
      const db = new Date(b.scheduled_at ?? b.published_at).getTime();
      return db - da;
    }
    return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
  });
}

export function NewPage() {
  const { videos, loading, error } = useData();
  const { play } = usePlayer();
  const [searchParams, setSearchParams] = useSearchParams();

  const [sort, setSort]   = useState<SortKey>("published_at");
  const [view, setView]   = useState<ViewMode>("list");
  const [query, setQuery] = useState<string>("");
  const [performer, setPerformerState] = useState<string>(searchParams.get("performer") ?? "");
  const [group, setGroup] = useState<string>("");
  const [solo, setSolo]   = useState<boolean>(false);

  const setPerformer = (p: string) => {
    setPerformerState(p);
    if (p) setSearchParams({ performer: p }); else setSearchParams({});
  };

  const allPerformers = useMemo(
    () => [...new Set(videos.flatMap((v) => v.performers))].sort((a, b) => a.localeCompare(b, "ja")),
    [videos],
  );
  const allGroups = useMemo(
    () => [...new Set(videos.flatMap((v) => v.group_name ?? []))].sort(),
    [videos],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((v) => {
      if (q) {
        const inTitle     = v.title.toLowerCase().includes(q);
        const inPerformer = v.performers.some((p) => p.toLowerCase().includes(q));
        if (!inTitle && !inPerformer) return false;
      }
      if (performer && !v.performers.includes(performer)) return false;
      if (group && v.group_name !== group) return false;
      if (solo && !v.is_solo) return false;
      return true;
    });
  }, [videos, query, performer, group, solo]);

  const sorted = useMemo(() => sortVideos(filtered, sort), [filtered, sort]);

  if (loading) return <div className="status">読み込み中...</div>;
  if (error)   return <div className="status error">エラー: {error}</div>;

  return (
    <div className="new-page">
      <FilterBar
        sort={sort}         onSortChange={setSort}
        view={view}         onViewChange={setView}
        query={query}       onQueryChange={setQuery}
        performer={performer} onPerformerChange={setPerformer}
        group={group}       onGroupChange={setGroup}
        solo={solo}         onSoloChange={setSolo}
        allPerformers={allPerformers}
        allGroups={allGroups}
        total={sorted.length}
      />

      {view === "grid" ? (
        <div className="video-grid">
          {sorted.map((v) => (
            <VideoCard key={v.video_id} video={v} onPlay={() => play(v, sorted)} />
          ))}
        </div>
      ) : (
        <div className="video-list">
          {sorted.map((v) => (
            <VideoListItem key={v.video_id} video={v} onPlay={() => play(v, sorted)} />
          ))}
        </div>
      )}
    </div>
  );
}
