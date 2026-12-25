export interface Video {
  video_id: string;
  title: string;
  url: string;
  thumbnail_url: string;
  channel_id: string;
  channel_name: string;
  performers: string[];
  is_solo: boolean;
  group_name: string | null;
  published_at: string;
  scheduled_at: string | null;
  status: "published" | "scheduled";
}

export interface VideosData {
  generated_at: string;
  version: number;
  videos: Video[];
}
