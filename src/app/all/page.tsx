import { fetchAllSongs } from "@/lib/songs";
import SongCard from "@/components/SongCard";
export default async function AllPage() {
const songs = await fetchAllSongs();
return (
<div>
<h1 className="text-2xl font-bold text-gray-900 mb-2">
All Songs
</h1>
<p className="text-gray-500 text-sm mb-8">{songs.length}■</p>
{songs.length === 0 ? (
<p className="text-gray-400">■■■■■■■■■</p>
) : (
<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
{songs.map((song) => (
<SongCard key={song.id} song={song} />
))}
</div>
)}
</div>
);
}