import { supabase } from "@/lib/supabase";
import { toWeekKey } from "@/lib/week";

export type Song = {
  id: string;
  title: string;
  artist: string;
  youtube_url: string;
  thumbnail_url: string | null;
  genre: string | null;
  week_label: string;
  is_new: boolean;
  created_at: string;
  view_count: number | null;    // 追加
  published_at: string | null;  // 追加
};

export async function fetchSongsByWeek(weekStart: Date): Promise<Song[]> {
  const key = toWeekKey(weekStart);
  const { data, error } = await supabase
    .from("songs")
    .select("*")
    .eq("week_label", key)
    .order("created_at", { ascending: false });
  if (error) { console.error("fetchSongsByWeek error:", error.message); return []; }
  return data ?? [];
}

export async function fetchAllSongs(): Promise<Song[]> {
  const { data, error } = await supabase
    .from("songs")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) { console.error("fetchAllSongs error:", error.message); return []; }
  return data ?? [];
}
