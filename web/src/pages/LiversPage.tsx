import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "../context/DataContext";
import { formatViews } from "../utils";
import "./LiversPage.css";

export function LiversPage() {
  const { videos, loading, error } = useData();
  const navigate = useNavigate();

  const livers = useMemo(() => {
    const map = new Map<string, { name: string; count: number; latest: string; views: number; thumb: string | null }>();

    for (const v of videos) {
      for (const p of v.performers) {
        const cur = map.get(p);
        if (!cur) {
          map.set(p, { name: p, count: 1, latest: v.published_at, views: v.view_count ?? 0, thumb: v.thumbnail_url });
        } else {
          cur.count += 1;
          cur.views += v.view_count ?? 0;
          if (v.published_at > cur.latest) cur.latest = v.published_at;
        }
      }
    }

    return [...map.values()].sort((a, b) => b.views - a.views || b.count - a.count);
  }, [videos]);

  if (loading) return <div className="status">読み込み中...</div>;
  if (error)   return <div className="status error">エラー: {error}</div>;

  return (
    <div className="livers-page">
      <div className="livers-header">
        <h2 className="livers-title">LIVERS</h2>
        <p className="livers-sub">{livers.length} ライバー · 再生数順</p>
      </div>

      <div className="liver-grid">
        {livers.map((l) => (
          <button
            key={l.name}
            className="liver-card"
            onClick={() => navigate(`/new?performer=${encodeURIComponent(l.name)}`)}
          >
            <div className="liver-thumb-wrap">
              {l.thumb ? (
                <img className="liver-thumb" src={l.thumb} alt={l.name} />
              ) : (
                <div className="liver-thumb-placeholder">{l.name[0]}</div>
              )}
            </div>
            <div className="liver-info">
              <p className="liver-name">{l.name}</p>
              <p className="liver-count">{l.count} 曲</p>
              {l.views > 0 && (
                <p className="liver-views">{formatViews(l.views)} 回視聴</p>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
