export const dynamic = 'force-dynamic';

import { fetchAllSongs } from "@/lib/songs";
import SongCard from "@/components/SongCard";
import Link from "next/link";

const RANDOM_COUNT = 6; // 表示する曲数

export default async function RandomPage() {
  const songs = await fetchAllSongs();

  if (songs.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400 text-lg">楽曲がありません</p>
      </div>
    );
  }

  // ランダムにN件選ぶ
  // eslint-disable-next-line react-hooks/purity
  const shuffled = [...songs].sort(() => Math.random() - 0.5);
  const randomSongs = shuffled.slice(0, Math.min(RANDOM_COUNT, songs.length));

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-800">Random Picks</h1>
        <Link
          href="/random"
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-indigo-700 transition"
        >
          🔀 シャッフル
        </Link>
      </div>
      <p className="text-gray-500 text-sm mb-6">
        知らなかったライバーの歌と出会えるかも
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {randomSongs.map((song) => (
          <SongCard key={song.id} song={song} />
        ))}
      </div>
    </main>
  );
}
