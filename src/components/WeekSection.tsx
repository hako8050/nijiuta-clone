import { Song } from "@/lib/songs";
import SongCard from "@/components/SongCard";
type Props = {
label: string; // ■: "04/27■05/03"
songs: Song[];
isCurrentWeek?: boolean;
};
export default function WeekSection({ label, songs, isCurrentWeek = false }: Props) {
return (
<section className="mb-10">
{/* ■■■■■ */}
<div className="flex items-center gap-3 mb-4">
<h2 className="text-lg font-bold text-gray-800">
■■{label}
</h2>
{isCurrentWeek && (
<span className="bg-indigo-100 text-indigo-700 text-xs
font-semibold px-2.5 py-0.5 rounded-full">
■■
</span>
)}
</div>
{/* ■■■■■■ */}
{songs.length === 0 ? (
<p className="text-gray-400 text-sm">■■■■■■■■■■■■■</p>
) : (
<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
{songs.map((song) => (
<SongCard key={song.id} song={song} />
))}
</div>
)}
</section>
);
}