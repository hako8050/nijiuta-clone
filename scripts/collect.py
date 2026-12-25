#!/usr/bin/env python3
"""
にじさんじ 歌ってみた 収集スクリプト

セットアップ:
  pip install -r scripts/requirements.txt
  cp .env.example .env
  .env に YOUTUBE_API_KEY を設定

使い方:
  # 初回: 全件取得（過去動画をすべてさかのぼる）
  python scripts/collect.py --mode full

  # 2回目以降: 差分のみ取得
  python scripts/collect.py --mode diff

  # 特定チャンネルのみ（カンマ区切り、スペースなし）
  python scripts/collect.py --mode full --channels UC....,UC....

出力:
  data/videos_public.json    公開用（卒業ライバーを除く）
  data/videos_personal.json  個人用（卒業ライバーを含む）
  data/missed_detections.txt 判定漏れ候補（手動確認用）
  data/state.json            状態ファイル（差分実行用）
"""

import os
import sys
import csv
import json
import yaml
import re
import time
import argparse
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
from io import StringIO

from dotenv import load_dotenv
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError


# ── パス設定 ───────────────────────────────────────────────
ROOT_DIR    = Path(__file__).parent.parent
LIVERS_CSV  = ROOT_DIR / "livers.csv"
RULES_YAML  = ROOT_DIR / "config" / "cover_rules.yaml"
CORR_CSV    = ROOT_DIR / "config" / "corrections.csv"
# private (not served by web)
DATA_DIR    = ROOT_DIR / "data"
STATE_FILE  = DATA_DIR / "state.json"
MISSED_FILE = DATA_DIR / "missed_detections.txt"
# public: served by Vite dev server and GitHub Pages via web/public/
WEB_DATA    = ROOT_DIR / "web" / "public" / "data"
OUT_PUBLIC  = WEB_DATA / "videos_public.json"
OUT_PERSON  = WEB_DATA / "videos_personal.json"


# ── 初期化 ─────────────────────────────────────────────────

def load_api_key() -> str:
    load_dotenv(ROOT_DIR / ".env")
    key = os.environ.get("YOUTUBE_API_KEY", "")
    if not key:
        sys.exit("Error: .env に YOUTUBE_API_KEY が設定されていません")
    return key


def build_client(api_key: str):
    return build("youtube", "v3", developerKey=api_key)


# ── CSVパーサ（コメント行 # 対応） ─────────────────────────

def _strip_comment_rows(path: Path) -> str:
    lines = []
    for line in path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if stripped.startswith("#") or stripped == "":
            continue
        lines.append(line)
    return "\n".join(lines)


def load_livers() -> list[dict]:
    text = _strip_comment_rows(LIVERS_CSV)
    reader = csv.DictReader(StringIO(text))
    livers = []
    for row in reader:
        livers.append({
            "liver_name":    row["liver_name"].strip(),
            "liver_name_en": [n.strip() for n in row.get("liver_name_en", "").split("|") if n.strip()],
            "channel_id":    row["channel_id"].strip(),
            "group":         row.get("group", "").strip(),
            "status":        row.get("status", "active").strip(),
        })
    return livers


def load_rules() -> dict:
    with open(RULES_YAML, encoding="utf-8") as f:
        return yaml.safe_load(f)


def load_corrections() -> dict[str, str]:
    if not CORR_CSV.exists():
        return {}
    text = _strip_comment_rows(CORR_CSV)
    reader = csv.DictReader(StringIO(text))
    return {row["video_id"].strip(): row["action"].strip()
            for row in reader if row.get("video_id", "").strip()}


def load_state() -> dict:
    if STATE_FILE.exists():
        return json.loads(STATE_FILE.read_text(encoding="utf-8"))
    return {"last_run": None, "known_video_ids": [], "view_counts": {}}


def save_state(state: dict) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


# ── 歌ってみた判定 ──────────────────────────────────────────

def judge_cover(title: str, rules: dict, channel_id: str) -> tuple[bool, str]:
    """
    Returns (is_cover, signal)
    signal: 'keyword' | 'prefix' | 'maybe' | ''
    """
    per = rules.get("per_liver", {}).get(channel_id, {})

    # 除外チェックを最優先
    excludes = rules["common"]["exclude_patterns"] + per.get("extra_exclude_patterns", [])
    for pattern in excludes:
        if pattern in title or pattern.lower() in title.lower():
            return False, ""

    # キーワード一致
    keywords = rules["common"]["keywords"] + per.get("extra_keywords", [])
    for kw in keywords:
        if kw in title or kw.lower() in title.lower():
            return True, "keyword"

    # 書き出しパターン
    prefixes = rules["common"]["prefix_patterns"] + per.get("extra_prefix_patterns", [])
    for prefix in prefixes:
        if title.startswith(prefix) or title.lower().startswith(prefix.lower()):
            return True, "prefix"

    # 区切り記号（弱いシグナル → 判定漏れ候補として記録）
    for delim in rules["common"]["delimiters"]:
        if delim in title:
            return False, "maybe"

    return False, ""


# ── Shorts判定 ──────────────────────────────────────────────

def is_short(title: str, duration_iso: str) -> bool:
    if "#Shorts" in title or "#shorts" in title or "#short" in title:
        return True
    m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", duration_iso or "")
    if m:
        h  = int(m.group(1) or 0)
        mi = int(m.group(2) or 0)
        s  = int(m.group(3) or 0)
        if h * 3600 + mi * 60 + s < 65:
            return True
    return False


# ── 出演ライバー紐づけ ──────────────────────────────────────

def build_alias_map(livers: list[dict]) -> dict[str, str]:
    """alias → liver_name"""
    alias_map = {}
    for liver in livers:
        name = liver["liver_name"]
        alias_map[name] = name
        for alias in liver["liver_name_en"]:
            if len(alias) >= 2:
                alias_map[alias] = name
    return alias_map


def find_performers(
    title: str,
    description: str,
    alias_map: dict[str, str],
    upload_liver: str,
) -> list[str]:
    found: set[str] = {upload_liver}
    text = title + "\n" + description[:500]
    for alias, liver_name in alias_map.items():
        if alias in text:
            found.add(liver_name)
    return sorted(found)


def get_group_name(performers: list[str], name_to_liver: dict[str, dict]) -> Optional[str]:
    """出演ライバー全員が同一グループなら返す"""
    if len(performers) <= 1:
        return None
    groups = {name_to_liver[p]["group"] for p in performers if p in name_to_liver}
    groups.discard("")
    return list(groups)[0] if len(groups) == 1 else None


# ── YouTube API 呼び出し ────────────────────────────────────

def playlist_id_from_channel(channel_id: str) -> str:
    """UC... → UU..."""
    return "UU" + channel_id[2:]


def fetch_playlist_items(
    youtube,
    playlist_id: str,
    published_after: Optional[str],
) -> list[dict]:
    """アップロード一覧をすべて取得。diff モードでは published_after 以前で打ち切り。"""
    items: list[dict] = []
    page_token = None

    while True:
        try:
            resp = youtube.playlistItems().list(
                part="snippet",
                playlistId=playlist_id,
                maxResults=50,
                **({"pageToken": page_token} if page_token else {}),
            ).execute()
        except HttpError as e:
            if e.resp.status == 404:
                print(f"  [WARN] プレイリストが見つかりません: {playlist_id}")
            else:
                print(f"  [ERROR] {e}")
            break

        for item in resp.get("items", []):
            sn = item.get("snippet", {})
            video_id    = sn.get("resourceId", {}).get("videoId", "")
            published_at = sn.get("publishedAt", "")
            title       = sn.get("title", "")

            # diff モード: これより古いものが来たら打ち切り
            if published_after and published_at < published_after:
                return items

            # プライベート動画は title が "Deleted video" / "Private video"
            if not video_id or title in ("Deleted video", "Private video"):
                continue

            items.append({
                "video_id":     video_id,
                "title":        title,
                "published_at": published_at,
                "channel_name": sn.get("videoOwnerChannelTitle", ""),
            })

        page_token = resp.get("nextPageToken")
        if not page_token:
            break
        time.sleep(0.1)

    return items


def fetch_video_details(youtube, video_ids: list[str]) -> dict[str, dict]:
    """50件ずつ videos.list を呼んで詳細を返す。"""
    details: dict[str, dict] = {}

    for i in range(0, len(video_ids), 50):
        batch = video_ids[i : i + 50]
        try:
            resp = youtube.videos().list(
                part="snippet,contentDetails,liveStreamingDetails,statistics",
                id=",".join(batch),
                maxResults=50,
            ).execute()
        except HttpError as e:
            print(f"  [ERROR] videos.list: {e}")
            continue

        for item in resp.get("items", []):
            vid   = item["id"]
            sn    = item.get("snippet", {})
            live  = item.get("liveStreamingDetails", {})
            cd    = item.get("contentDetails", {})
            stats = item.get("statistics", {})
            thumbs = sn.get("thumbnails", {})
            thumb_url = (
                thumbs.get("maxres", {}).get("url")
                or thumbs.get("high", {}).get("url")
                or thumbs.get("medium", {}).get("url")
                or f"https://i.ytimg.com/vi/{vid}/mqdefault.jpg"
            )
            details[vid] = {
                "description":            sn.get("description", ""),
                "live_broadcast_content": sn.get("liveBroadcastContent", "none"),
                "scheduled_at":           live.get("scheduledStartTime"),
                "duration":               cd.get("duration", ""),
                "thumbnail_url":          thumb_url,
                "view_count":             int(stats.get("viewCount", 0) or 0),
            }
        time.sleep(0.1)

    return details


# ── 出力 ────────────────────────────────────────────────────

def write_json(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


# ── メイン ──────────────────────────────────────────────────

def main() -> None:
    parser = argparse.ArgumentParser(description="にじさんじ 歌ってみた 収集スクリプト")
    parser.add_argument("--mode", choices=["full", "diff"], required=True,
                        help="full: 全件取得 / diff: 差分のみ（2回目以降）")
    parser.add_argument("--channels", default="",
                        help="対象チャンネルID（カンマ区切り）。省略時は全ライバー")
    args = parser.parse_args()

    youtube      = build_client(load_api_key())
    livers       = load_livers()
    rules        = load_rules()
    corrections  = load_corrections()
    state        = load_state()
    alias_map    = build_alias_map(livers)
    name_to_liver = {l["liver_name"]: l for l in livers}

    DATA_DIR.mkdir(parents=True, exist_ok=True)

    # 差分モード: 前回実行時刻以降を取得
    published_after: Optional[str] = None
    if args.mode == "diff" and state.get("last_run"):
        published_after = state["last_run"]
        print(f"差分モード: {published_after} 以降を取得")

    # 対象ライバーの絞り込み
    target_channels = {c.strip() for c in args.channels.split(",") if c.strip()}
    targets = [l for l in livers if not target_channels or l["channel_id"] in target_channels]
    print(f"対象ライバー: {len(targets)} 人\n")

    all_videos:   list[dict]      = []
    maybe_lines:  list[str]       = []
    known_ids:    set[str]        = set(state.get("known_video_ids", []))
    prev_counts:  dict[str, int]  = state.get("view_counts", {})
    new_counts:   dict[str, int]  = {}
    total_quota   = 0

    for liver in targets:
        channel_id  = liver["channel_id"]
        liver_name  = liver["liver_name"]
        is_graduated = liver["status"] == "graduated"
        playlist_id = playlist_id_from_channel(channel_id)

        print(f"[{liver_name}] 取得中...")
        items = fetch_playlist_items(youtube, playlist_id, published_after)
        total_quota += max(1, (len(items) + 49) // 50)  # 概算
        print(f"  → {len(items)} 件")

        # 一次フィルタ: タイトルで歌ってみた判定
        candidates: list[dict] = []
        for item in items:
            vid = item["video_id"]
            if vid in known_ids and args.mode == "diff":
                continue
            is_cover, signal = judge_cover(item["title"], rules, channel_id)
            if corrections.get(vid) == "include":
                is_cover = True          # 補正: 強制含める
            elif corrections.get(vid) == "exclude":
                is_cover = False         # 補正: 強制除外
            if is_cover:
                candidates.append(item)
            elif signal == "maybe":
                maybe_lines.append(f"{liver_name}\t{vid}\t{item['title']}")

        if not candidates:
            print(f"  → 歌ってみた候補: 0 件\n")
            continue

        print(f"  → 歌ってみた候補: {len(candidates)} 件、詳細取得中...")

        # 二次フィルタ: 動画詳細で Shorts・歌枠を除外
        video_ids = [c["video_id"] for c in candidates]
        details   = fetch_video_details(youtube, video_ids)
        total_quota += max(1, (len(video_ids) + 49) // 50)

        confirmed = 0
        for item in candidates:
            vid    = item["video_id"]
            detail = details.get(vid, {})
            title  = item["title"]

            # Shorts 除外
            if is_short(title, detail.get("duration", "")):
                continue

            live_content = detail.get("live_broadcast_content", "none")
            scheduled_at = detail.get("scheduled_at")

            # 歌枠（ライブ配信）は除外。ただしプレミア公開（upcoming）は含める
            if live_content == "live":
                continue

            # 出演ライバーの特定
            performers = find_performers(title, detail.get("description", ""),
                                         alias_map, liver_name)
            is_solo    = len(performers) == 1
            group_name = get_group_name(performers, name_to_liver)

            status_val  = "scheduled" if (live_content == "upcoming" and scheduled_at) else "published"
            view_count  = detail.get("view_count", 0)
            prev_count  = prev_counts.get(vid)
            view_diff   = (view_count - prev_count) if prev_count is not None else None

            # 今回の再生数を記録（次回 diff 計算用）
            new_counts[vid] = view_count

            all_videos.append({
                "video_id":       vid,
                "title":          title,
                "url":            f"https://www.youtube.com/watch?v={vid}",
                "thumbnail_url":  detail.get("thumbnail_url",
                                             f"https://i.ytimg.com/vi/{vid}/mqdefault.jpg"),
                "channel_id":     channel_id,
                "channel_name":   item.get("channel_name", liver_name),
                "_graduated":     is_graduated,  # 出力時に除去
                "performers":     performers,
                "is_solo":        is_solo,
                "group_name":     group_name,
                "published_at":   item["published_at"],
                "scheduled_at":   scheduled_at,
                "status":         status_val,
                "view_count":     view_count,
                "view_count_diff": view_diff,
            })
            known_ids.add(vid)
            confirmed += 1

        print(f"  → 確定: {confirmed} 件\n")

    # ── JSON 出力 ────────────────────────────────────────────
    now = datetime.now(timezone.utc).isoformat()

    public_videos  = [{k: v for k, v in vid.items() if k != "_graduated"}
                      for vid in all_videos if not vid["_graduated"]]
    personal_videos = [{k: v for k, v in vid.items() if k != "_graduated"}
                       for vid in all_videos]

    write_json(OUT_PUBLIC,  {"generated_at": now, "version": 1, "videos": public_videos})
    write_json(OUT_PERSON,  {"generated_at": now, "version": 1, "videos": personal_videos})

    print(f"公開用  JSON: {OUT_PUBLIC}  ({len(public_videos)} 件)")
    print(f"個人用  JSON: {OUT_PERSON}  ({len(personal_videos)} 件)")

    if maybe_lines:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        MISSED_FILE.write_text("\n".join(maybe_lines), encoding="utf-8")
        print(f"判定漏れ候補: {MISSED_FILE}  ({len(maybe_lines)} 件)")

    # ── 状態更新 ─────────────────────────────────────────────
    state["last_run"]        = now
    state["known_video_ids"] = sorted(known_ids)
    # 既存の再生数記録に今回分をマージ（取得しなかった動画の数値を維持）
    state["view_counts"]     = {**prev_counts, **new_counts}
    save_state(state)

    print(f"\n完了！（消費クォータ目安: {total_quota} ユニット）")


if __name__ == "__main__":
    main()
