"use server";

import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase-server";
import { toWeekKey } from "@/lib/week";

export async function addSongManually(formData: FormData) {
  const supabase = await createSupabaseServer();

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return { success: false, message: "未認証" };

  const title = formData.get("title") as string;
  const artist = formData.get("artist") as string;
  const youtubeUrl = formData.get("youtube_url") as string;
  const weekLabel =
    (formData.get("week_label") as string) || toWeekKey(new Date());

  const videoIdMatch = youtubeUrl.match(
    /(?:v=|youtu\.be\/|shorts\/)([-\w]{11})/
  );
  const thumbnailUrl = videoIdMatch
    ? `https://i.ytimg.com/vi/${videoIdMatch[1]}/mqdefault.jpg`
    : null;

  const { error } = await supabase.from("songs").insert({
    title,
    artist,
    youtube_url: youtubeUrl,
    thumbnail_url: thumbnailUrl,
    week_label: weekLabel,
    is_new: true,
  });

  if (error) return { success: false, message: error.message };
  return { success: true, message: "登録しました" };
}

export async function logout() {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
