import type { Video } from "../types";
import "./VideoListItem.css";

function formatDate(iso: string): { month: string; day: string; year: string } {
  const d = new Date(iso);
  return {
    year:  d.getFullYear().toString(),
    month: String(d.getMonth() + 1).padStart(2, "0"),
    day:   String(d.getDate()).padStart(2, "0"),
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
  const { year, month, day } = formatDate(dateSource);
  const isScheduled = video.status === "scheduled";

  return (
    <article className="list-item">
      <a href={video.url} target="_blank" rel="noopener noreferrer" className="list-link">
        {/* 日付カラム */}
        <div className={`list-date${isScheduled ? " is-scheduled" : ""}`}>
          <span className="list-date-md">{month}/{day}</span>
          <span className="list-date-y">{year}</span>
        </div>

        {/* サムネイル */}
        <div className="list-thumb">
          <img src={video.thumbnail_url} alt={video.title} loading="lazy" />
          {isScheduled && <span className="list-badge">予定</span>}
        </div>

        {/* テキスト */}
        <div className="list-body">
          <p className="list-title">{video.title}</p>
          <p className="list-performers">
            {video.performers.join("・")}
            {!video.is_solo && (
              <span className="list-collab">
                {video.group_name ?? "コラボ"}
              </span>
            )}
          </p>
        </div>
      </a>
    </article>
  );
}
