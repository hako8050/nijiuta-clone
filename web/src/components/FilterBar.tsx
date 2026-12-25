import type { Filters, SortKey } from "../App";
import "./FilterBar.css";

interface Props {
  filters: Filters;
  sort: SortKey;
  allPerformers: string[];
  allGroups: string[];
  onFiltersChange: (f: Filters) => void;
  onSortChange: (s: SortKey) => void;
}

export function FilterBar({
  filters,
  sort,
  allPerformers,
  allGroups,
  onFiltersChange,
  onSortChange,
}: Props) {
  const set = (patch: Partial<Filters>) => onFiltersChange({ ...filters, ...patch });

  return (
    <div className="filter-bar">
      <input
        type="search"
        className="filter-search"
        placeholder="タイトルで検索…"
        value={filters.query}
        onChange={(e) => set({ query: e.target.value })}
      />

      <select
        className="filter-select"
        value={filters.performer}
        onChange={(e) => set({ performer: e.target.value })}
      >
        <option value="">ライバー: すべて</option>
        {allPerformers.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>

      <select
        className="filter-select"
        value={filters.soloCollab}
        onChange={(e) =>
          set({ soloCollab: e.target.value as Filters["soloCollab"] })
        }
      >
        <option value="all">ソロ/コラボ: すべて</option>
        <option value="solo">ソロのみ</option>
        <option value="collab">コラボのみ</option>
      </select>

      {allGroups.length > 0 && (
        <select
          className="filter-select"
          value={filters.group}
          onChange={(e) => set({ group: e.target.value })}
        >
          <option value="">グループ: すべて</option>
          {allGroups.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      )}

      <select
        className="filter-select"
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortKey)}
      >
        <option value="newest">新しい順</option>
        <option value="oldest">古い順</option>
        <option value="title">タイトル順</option>
      </select>

      {(filters.query || filters.performer || filters.soloCollab !== "all" || filters.group) && (
        <button
          className="filter-reset"
          onClick={() =>
            onFiltersChange({ query: "", performer: "", soloCollab: "all", group: "" })
          }
        >
          リセット
        </button>
      )}
    </div>
  );
}
