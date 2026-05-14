import { addSongManually } from "@/lib/actions";
import { toWeekKey } from "@/lib/week";

export default function AdminPage() {
  const currentWeek = toWeekKey(new Date());

  return (
    <main className="p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">楽曲を追加</h1>
      <form action={addSongManually} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">
            楽曲タイトル <span className="text-red-500">*</span>
          </label>
          <input
            name="title"
            required
            placeholder="例: キミイロ / にじさんじ"
            className="w-full border rounded px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">
            アーティスト（ライバー名）<span className="text-red-500">*</span>
          </label>
          <input
            name="artist"
            required
            placeholder="例: 月ノ美兎"
            className="w-full border rounded px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">
            YouTube URL <span className="text-red-500">*</span>
          </label>
          <input
            name="youtube_url"
            type="url"
            required
            placeholder="https://www.youtube.com/watch?v=xxxxxxxx"
            className="w-full border rounded px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">
            週ラベル（空欄で今週を自動設定）
          </label>
          <input
            name="week_label"
            placeholder={currentWeek}
            className="w-full border rounded px-3 py-2 text-sm font-mono"
          />
          <p className="text-xs text-gray-500 mt-1">
            例: 2026-W18（ISO週番号形式）
          </p>
        </div>
        <button
          type="submit"
          className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 font-medium"
        >
          登録する
        </button>
      </form>
    </main>
  );
}
