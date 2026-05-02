// 既存曲の再生回数・投稿日を YouTube API から取得して Supabase を更新するスクリプト
// 実行: node update_song_stats.mjs

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL     = 'https://uaoxveyuckpcitvnajhd.supabase.co';
const SUPABASE_KEY     = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhb3h2ZXl1Y2twY2l0dm5hamhkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NzU3MjkzOSwiZXhwIjoyMDkzMTQ4OTM5fQ.VcUEEYxCp9784pcsO9YT_Y6JoGiqN0MV2TUgHXk2sY4'; // Supabase の service_role キー
const YOUTUBE_API_KEY  = 'AIzaSyBLECENsjeE5Lb49jUZoanRjND9y5DfBjg';  // Google Cloud の APIキー

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function extractVideoId(url) {
  const m = url.match(/(?:v=|youtu\.be\/|shorts\/)([-\w]{11})/);
  return m ? m[1] : null;
}

async function fetchVideoStats(videoIds) {
  const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet&id=${videoIds.join(',')}&key=${YOUTUBE_API_KEY}`;
  const res = await fetch(url);
  const json = await res.json();
  return json.items ?? [];
}

async function main() {
  const { data: songs } = await supabase.from('songs').select('id, youtube_url');
  if (!songs?.length) { console.log('楽曲データなし'); return; }

  const videoIds = songs.map(s => extractVideoId(s.youtube_url)).filter(Boolean);
  console.log(`対象動画数: ${videoIds.length}`);

  const items = await fetchVideoStats(videoIds);

  for (const item of items) {
    const videoId   = item.id;
    const viewCount = parseInt(item.statistics?.viewCount ?? '0', 10);
    const publishedAt = item.snippet?.publishedAt ?? null;

    const song = songs.find(s => s.youtube_url.includes(videoId));
    if (!song) continue;

    const { error } = await supabase
      .from('songs')
      .update({ view_count: viewCount, published_at: publishedAt })
      .eq('id', song.id);

    console.log(error
      ? `❌ 更新失敗 ${videoId}: ${error.message}`
      : `✓ 更新完了 ${videoId} | ${viewCount.toLocaleString()}回 | ${publishedAt}`
    );
  }
}

main();
