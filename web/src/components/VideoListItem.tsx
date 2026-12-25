import type { Video } from "../types";
import { formatViews, formatDiff } from "../utils";
import "./VideoListItem.css";

const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN",
                 "JUL","AUG","SEP","OCT","NOV","DEC"] as const;

function formatDate(iso: string) {
  const d = new Date(iso);
  return { month: MONTHS[d.getMonth()], year: d.getFullYear().toString() };
}

interface Props {
  video: Video;
  onPlay: () => void;
}

export function VideoListItem({ video, onPlay }: Props) {
  const dateSource =
    video.status === "scheduled" && video.scheduled_at
      ? video.scheduled_at
      : video.published_at;
  const { month, year } = formatDate(dateSource);
  const isScheduled = video.status === "scheduled";

  return (
    <article className="list-item" onClick={onPlay}>

      {/* 日付 */}
      <div className={`list-date${isScheduled ? " is-scheduled" : ""}`}>
        <span className="list-date-month">{month}</span>
        <span className="list-date-year">{year}</span>
      </div>

      {/* サムネイル */}
      <div className="list-thumb">
        <img src={video.thumbnail_url} alt={video.title} loading="lazy" />
        {isScheduled && <span className="list-badge">COMING</span>}
        <span className="list-play-icon">▶</span>
      </div>

      {/* テキスト */}
      <div className="list-body">
        <p className="list-title">{video.title}</p>
        <div className="list-meta">
          <span className="list-performers">{video.performers.join(" · ")}</span>
          {!video.is_solo && (
            <span className="list-collab">{video.group_name ?? "COLLAB"}</span>
          )}
        </div>
        {video.view_count != null && video.view_count > 0 && (
          <div className="list-views">
            <span className="list-views-count">{formatViews(video.view_count)} 回視聴</span>
            {video.view_count_diff != null && video.view_count_diff !== 0 && (
              <span className={`list-views-diff ${video.view_count_diff > 0 ? "up" : "down"}`}>
                {formatDiff(video.view_count_diff)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* YouTube で開く */}
      <a
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
        className="list-arrow"
        onClick={(e) => e.stopPropagation()}
        title="YouTubeで開く"
      >↗</a>
    </article>
  );
}
