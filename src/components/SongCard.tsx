import Image from "next/image";
import type { Song } from "@/lib/songs";

type Props = { song: Song };

function formatViewCount(count: number): string {
  if (count >= 100_000_000) return `${(count / 100_000_000).toFixed(1)}億回再生`;
  if (count >= 10_000)      return `${Math.floor(count / 10_000)}万回再生`;
  return `${count.toLocaleString()}回再生`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("ja-JP", {
    year: "numeric", month: "short", day: "numeric",
  });
}

export default function SongCard({ song }: Props) {
  const thumbnail = song.thumbnail_url ?? "/placeholder.png";

  return (
    <a
      href={song.youtube_url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="relative aspect-video w-full bg-gray-100">
        <Image
          src={thumbnail}
          alt={song.title}
          fill
          className="object-cover group-hover:opacity-90 transition-opacity"
        />
        {song.is_new && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            NEW
          </span>
        )}
      </div>
      <div className="p-3">
        <p className="font-semibold text-sm text-gray-900 leading-snug line-clamp-2 mb-1">
          {song.title}
        </p>
        <p className="text-xs text-gray-500 mb-2">
          {song.artist}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400">
          {song.view_count != null && (
            <span className="flex items-center gap-1">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
              </svg>
              {formatViewCount(song.view_count)}
            </span>
          )}
          {song.published_at && (
            <span className="flex items-center gap-1">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd"/>
              </svg>
              {formatDate(song.published_at)}
            </span>
          )}
        </div>
      </div>
    </a>
  );
}
