/** 再生数を日本語の万単位で表示 (1234567 → "123.4万") */
export function formatViews(n: number): string {
  if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(1)}億`;
  if (n >= 10_000)      return `${(n / 10_000).toFixed(1)}万`;
  return n.toLocaleString("ja-JP");
}

/** 増加数を表示 (+53.8万 / -1.2万) */
export function formatDiff(diff: number): string {
  const sign = diff >= 0 ? "+" : "";
  const abs  = Math.abs(diff);
  if (abs >= 10_000) return `${sign}${(diff / 10_000).toFixed(1)}万`;
  return `${sign}${diff.toLocaleString("ja-JP")}`;
}
