// 新版 Cafe Timer (cafetimer2) への移行に関する共通定数
// ※ 新版のURLが確定したらここだけ書き換えてください
export const NEW_SITE_URL = "https://cafetimer2.rabbit1.cc";
export const MIGRATE_PATH = "/migrate";

// 旧版のサービス終了日 (JST) — 当日 23:59 までは利用可能
export const SHUTDOWN_DATE = "2027-01-31";
export const SHUTDOWN_LABEL = "2027年1月31日";

export const ROADMAP: { date: string; title: string; body: string }[] = [
  { date: "2026/11/27", title: "移行のお知らせ開始", body: "移行ガイドを公開。旧版・新版が並行して利用できます。なお、旧版の新機能(新キャラ)追加は行いません。" },
  { date: "2026/12/27", title: "移行推奨期間", body: "この日までの移行を推奨します。" },
  { date: "2027/01/24", title: "最終告知期間", body: "サービス終了まで残り1週間です。以降は移行に係るサポートを行いません。" },
  { date: "2027/01/31", title: "旧版 サービス終了", body: "旧版のアクセス・データエクスポートができなくなります。" },
];

// 終了日までの残り日数 (JST 基準, 終了日当日は 0)。終了後は負の値
export const daysUntilShutdown = (now: Date = new Date()): number => {
  const jstToday = new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const diff = Date.parse(SHUTDOWN_DATE + "T00:00:00Z") - Date.parse(jstToday + "T00:00:00Z");
  return Math.round(diff / 86400000);
};
