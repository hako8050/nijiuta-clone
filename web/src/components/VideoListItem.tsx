import type { Video } from "../types";
import "./VideoListItem.css";

const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN",
                 "JUL","AUG","SEP","OCT","NOV","DEC"] as const;

function formatDate(iso: string) {
  const d = new Date(iso);
  return {
    month: MONTHS[d.getMonth()],
    year:  d.getFullYear().toString(),
  };
}

interface Props {
  video: Video;
}

export function VideoListItem({ video }: Props) {
  const dateSource =
    video.status === "scheduled" && video.scheduled_at
      ? video.scheduled_at
      : video.published_at;
  const { month, year } = formatDate(dateSource);
  const isScheduled = video.status === "scheduled";

  return (
    <article className="list-item">
      <a href={video.url} target="_blank" rel="noopener noreferrer" className="list-link">

        {/* 日付 */}
        <div className={`list-date${isScheduled ? " is-scheduled" : ""}`}>
          <span className="list-date-month">{month}</span>
          <span className="list-date-year">{year}</span>
        </div>

        {/* サムネイル */}
        <div className="list-thumb">
          <img src={video.thumbnail_url} alt={video.title} loading="lazy" />
          {isScheduled && <span className="list-badge">COMING</span>}
        </div>

        {/* テキスト */}
        <div className="list-body">
          <p className="list-title">{video.title}</p>
          <div className="list-meta">
            <span className="list-performers">{video.performers.join(" · ")}</span>
            {!video.is_solo && (
              <span className="list-collab">
                {video.group_name ?? "COLLAB"}
              </span>
            )}
          </div>
        </div>

        {/* 外部リンクアイコン */}
        <div className="list-arrow">↗</div>
      </a>
    </article>
  );
}
