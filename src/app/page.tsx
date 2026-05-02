import { getRecentWeeks } from "@/lib/week";
import { fetchSongsByWeek } from "@/lib/songs";
import WeekSection from "@/components/WeekSection";
export default async function WeeklyPage() {
const weeks = getRecentWeeks(3); // ■■■■■■■■■
// ■■■■■■■■■■■Promise.all ■■■■■
const songsList = await Promise.all(
weeks.map((w) => fetchSongsByWeek(w.start))
);
return (
<div>
<h1 className="text-2xl font-bold text-gray-900 mb-8">
Weekly Picks
</h1>
{weeks.map((week, i) => (
<WeekSection
key={week.label}
label={week.label}
songs={songsList[i]}
isCurrentWeek={i === 0}
/>
))}
</div>
)};