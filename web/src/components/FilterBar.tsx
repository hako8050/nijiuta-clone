import "./FilterBar.css";

const IconGrid = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <rect x="1" y="1" width="6" height="6" rx="1"/>
    <rect x="9" y="1" width="6" height="6" rx="1"/>
    <rect x="1" y="9" width="6" height="6" rx="1"/>
    <rect x="9" y="9" width="6" height="6" rx="1"/>
  </svg>
);

const IconList = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <rect x="1" y="2" width="14" height="2.5" rx="1"/>
    <rect x="1" y="6.75" width="14" height="2.5" rx="1"/>
    <rect x="1" y="11.5" width="14" height="2.5" rx="1"/>
  </svg>
);

type SortKey = "published_at" | "scheduled_at" | "view_count";
type ViewMode = "grid" | "list";

interface Props {
  sort: SortKey;
  view: ViewMode;
  query: string;
  performer: string;
  group: string;
  solo: boolean;
  allPerformers: string[];
  allGroups: string[];
  total: number;
  onSortChange: (s: SortKey) => void;
  onViewChange: (v: ViewMode) => void;
  onQueryChange: (q: string) => void;
  onPerformerChange: (p: string) => void;
  onGroupChange: (g: string) => void;
  onSoloChange: (s: boolean) => void;
}

export function FilterBar({
  sort, view,
  query, performer, group, solo,
  allPerformers, allGroups, total,
  onSortChange, onViewChange,
  onQueryChange, onPerformerChange, onGroupChange, onSoloChange,
}: Props) {
  const hasFilter = query || performer || group || solo;

  return (
    <div className="filter-bar">
      {/* テキスト検索 */}
      <input
        type="search"
        className="filter-search"
        placeholder="曲名・ライバー名で検索…"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />

      {/* ライバー */}
      <select
        className="filter-select"
        value={performer}
        onChange={(e) => onPerformerChange(e.target.value)}
      >
        <option value="">ライバー: すべて</option>
        {allPerformers.map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>

      {/* グループ */}
      {allGroups.length > 0 && (
        <select
          className="filter-select"
          value={group}
          onChange={(e) => onGroupChange(e.target.value)}
        >
          <option value="">グループ: すべて</option>
          {allGroups.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      )}

      {/* ソロのみ */}
      <label className="filter-check">
        <input
          type="checkbox"
          checked={solo}
          onChange={(e) => onSoloChange(e.target.checked)}
        />
        ソロ
      </label>

      {/* ソート */}
      <select
        className="filter-select"
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortKey)}
      >
        <option value="published_at">新しい順</option>
        <option value="view_count">再生数順</option>
        <option value="scheduled_at">配信日順</option>
      </select>

      {/* リセット */}
      {hasFilter && (
        <button
          className="filter-reset"
          onClick={() => { onQueryChange(""); onPerformerChange(""); onGroupChange(""); onSoloChange(false); }}
        >
          リセット
        </button>
      )}

      <div className="filter-spacer" />

      <span className="filter-count">{total} 曲</span>

      {/* ビュー切り替え */}
      <div className="view-toggle">
        <button
          className={`view-btn${view === "grid" ? " active" : ""}`}
          onClick={() => onViewChange("grid")}
          title="グリッド表示"
        >
          <IconGrid />
        </button>
        <button
          className={`view-btn${view === "list" ? " active" : ""}`}
          onClick={() => onViewChange("list")}
          title="リスト表示"
        >
          <IconList />
        </button>
      </div>
    </div>
  );
}
