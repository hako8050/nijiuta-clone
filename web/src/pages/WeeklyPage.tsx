import { useMemo, useState } from "react";
import { useData } from "../context/DataContext";
import { usePlayer } from "../context/PlayerContext";
import { formatViews, formatDiff } from "../utils";
import { mondayOf, shiftWeek, weekLabel, isInWeek } from "../utils/week";
import "./WeeklyPage.css";

const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

function ordinal(n: number): [string, string] {
  const s = ["th","st","nd","rd"];
  const v = n % 100;
  return [String(n), s[(v - 20) % 10] ?? s[v] ?? s[0]];
}

export function WeeklyPage() {
  const { videos, loading, error } = useData();
  const { play } = usePlayer();
  const [weekOffset, setWeekOffset] = useState(0);

  const thisMonday = useMemo(() => mondayOf(new Date()), []);

  const prevMonday = shiftWeek(thisMonday, weekOffset - 1);
  const curMonday  = shiftWeek(thisMonday, weekOffset);
  const nextMonday = shiftWeek(thisMonday, weekOffset + 1);
  const curLabel   = weekLabel(curMonday);

  const weekly = useMemo(() => {
    const inWeek = videos.filter((v) => isInWeek(v.published_at, curMonday));
    return [...inWeek].sort((a, b) => (b.view_count ?? 0) - (a.view_count ?? 0));
  }, [videos, curMonday]);

  if (loading) return <div className="status">読み込み中...</div>;
  if (error)   return <div className="status error">エラー: {error}</div>;

  return (
    <div className="weekly-page">
      {/* ── 週セレクタ ── */}
      <div className="week-selector">
        <button className="week-btn week-side" onClick={() => setWeekOffset((n) => n - 1)}>
          <span className="week-side-label">{weekLabel(prevMonday).range}</span>
          <span className="week-arrow">←</span>
        </button>

        <div className="week-current">
          <span className="week-year">{curLabel.year}</span>
          <span className="week-range">{curLabel.range}</span>
          <span className="week-count">{weekly.length} 曲</span>
        </div>

        <button
          className="week-btn week-side"
          onClick={() => setWeekOffset((n) => n + 1)}
          disabled={weekOffset >= 0}
        >
          <span className="week-arrow">→</span>
          <span className="week-side-label">{weekLabel(nextMonday).range}</span>
        </button>
      </div>

      {/* ── ランキングリスト ── */}
      {weekly.length === 0 ? (
        <p className="weekly-empty">この週のデータがありません。</p>
      ) : (
        <div className="rank-list">
          {weekly.map((v, i) => {
            const [num, sfx] = ordinal(i + 1);
            const date = new Date(v.published_at);
            const dateStr = `${MONTHS[date.getMonth()]} ${String(date.getDate()).padStart(2,"0")}`;
            return (
              <div
                key={v.video_id}
                className={`rank-item rank-${i < 3 ? i + 1 : "rest"}`}
                onClick={() => play(v, weekly)}
              >
                {/* 順位 */}
                <div className="rank-num">
                  <span className="rank-num-n">{num}</span>
                  <span className="rank-num-sfx">{sfx}</span>
                </div>

                {/* サムネイル */}
                <div className="rank-thumb-wrap">
                  <img className="rank-thumb" src={v.thumbnail_url} alt={v.title} />
                  {v.status === "scheduled" && <span className="rank-coming">COMING</span>}
                </div>

                {/* テキスト */}
                <div className="rank-body">
                  <p className="rank-title">{v.title}</p>
                  <p className="rank-meta">
                    {v.performers.join(" × ")}
                    {v.group_name && <span className="rank-group"> · {v.group_name}</span>}
                  </p>
                  <div className="rank-stats">
                    {v.view_count != null && v.view_count > 0 && (
                      <span className="rank-views">{formatViews(v.view_count)} 回視聴</span>
                    )}
                    {v.view_count_diff != null && v.view_count_diff !== 0 && (
                      <span className={`rank-diff ${v.view_count_diff > 0 ? "up" : "down"}`}>
                        {formatDiff(v.view_count_diff)}
                      </span>
                    )}
                    <span className="rank-date">{dateStr}</span>
                  </div>
                </div>

                <a
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rank-arrow"
                  onClick={(e) => e.stopPropagation()}
                  title="YouTubeで開く"
                >↗</a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
