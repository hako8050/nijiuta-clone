import type { Filters, SortKey, ViewMode } from "../App";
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

interface Props {
  filters: Filters;
  sort: SortKey;
  view: ViewMode;
  allPerformers: string[];
  allGroups: string[];
  onFiltersChange: (f: Filters) => void;
  onSortChange: (s: SortKey) => void;
  onViewChange: (v: ViewMode) => void;
}

export function FilterBar({
  filters,
  sort,
  view,
  allPerformers,
  allGroups,
  onFiltersChange,
  onSortChange,
  onViewChange,
}: Props) {
  const set = (patch: Partial<Filters>) => onFiltersChange({ ...filters, ...patch });
  const hasFilter =
    filters.query || filters.performer || filters.soloCollab !== "all" || filters.group;

  return (
    <div className="filter-bar">
      {/* テキスト検索 */}
      <input
        type="search"
        className="filter-search"
        placeholder="タイトルで検索…"
        value={filters.query}
        onChange={(e) => set({ query: e.target.value })}
      />

      {/* ライバー */}
      <select
        className="filter-select"
        value={filters.performer}
        onChange={(e) => set({ performer: e.target.value })}
      >
        <option value="">ライバー: すべて</option>
        {allPerformers.map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>

      {/* ソロ/コラボ */}
      <select
        className="filter-select"
        value={filters.soloCollab}
        onChange={(e) => set({ soloCollab: e.target.value as Filters["soloCollab"] })}
      >
        <option value="all">ソロ/コラボ: すべて</option>
        <option value="solo">ソロのみ</option>
        <option value="collab">コラボのみ</option>
      </select>

      {/* グループ */}
      {allGroups.length > 0 && (
        <select
          className="filter-select"
          value={filters.group}
          onChange={(e) => set({ group: e.target.value })}
        >
          <option value="">グループ: すべて</option>
          {allGroups.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      )}

      {/* ソート */}
      <select
        className="filter-select"
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortKey)}
      >
        <option value="newest">新しい順</option>
        <option value="oldest">古い順</option>
        <option value="title">タイトル順</option>
      </select>

      {/* リセット */}
      {hasFilter && (
        <button
          className="filter-reset"
          onClick={() =>
            onFiltersChange({ query: "", performer: "", soloCollab: "all", group: "" })
          }
        >
          リセット
        </button>
      )}

      {/* スペーサー */}
      <div className="filter-spacer" />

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
