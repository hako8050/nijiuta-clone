import type { Video } from "../types";
import { formatViews, formatDiff } from "../utils";
import "./VideoCard.css";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("ja-JP", { year: "numeric", month: "2-digit", day: "2-digit" });
}

interface Props {
  video: Video;
  onPlay: () => void;
}

export function VideoCard({ video, onPlay }: Props) {
  const dateStr =
    video.status === "scheduled" && video.scheduled_at
      ? `${formatDate(video.scheduled_at)} 公開予定`
      : formatDate(video.published_at);

  return (
    <article className="video-card" onClick={onPlay}>
      <div className="card-thumb">
        <img src={video.thumbnail_url} alt={video.title} loading="lazy" />
        {video.status === "scheduled" && (
          <span className="badge scheduled">公開予定</span>
        )}
        <span className="card-play-icon">▶</span>
      </div>
      <div className="card-body">
        <p className="card-title">{video.title}</p>
        <p className="card-performers">
          {video.performers.join("・")}
          {!video.is_solo && (
            <span className="collab-badge">{video.group_name ?? "コラボ"}</span>
          )}
        </p>
        <p className="card-date">{dateStr}</p>
        {video.view_count != null && video.view_count > 0 && (
          <p className="card-views">
            {formatViews(video.view_count)} 回視聴
            {video.view_count_diff != null && video.view_count_diff !== 0 && (
              <span className={`card-views-diff ${video.view_count_diff > 0 ? "up" : "down"}`}>
                {" "}{formatDiff(video.view_count_diff)}
              </span>
            )}
          </p>
        )}
      </div>

      {/* YouTube で開く */}
      <a
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
        className="card-yt-link"
        title="YouTubeで開く"
        onClick={(e) => e.stopPropagation()}
      >↗</a>
    </article>
  );
}
