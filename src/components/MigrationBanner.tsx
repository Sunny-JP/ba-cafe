"use client";

import { useEffect, useState } from "react";
import { daysUntilShutdown, MIGRATE_PATH, SHUTDOWN_LABEL } from "@/lib/migration";

// 閉じられない移行促進バナー (ナビゲーションバーの直上に固定表示)
export default function MigrationBanner() {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => setDays(daysUntilShutdown()), []);
  if (days === null) return null;

  const urgent = days <= 7;
  const text =
    days < 0 ? "旧版は終了しました。" :
    days === 0 ? "本日で旧版のサービスを終了します。" :
    `旧版は ${SHUTDOWN_LABEL} で終了します（あと${days}日）。`;

  return (
    <a
      href={MIGRATE_PATH}
      className={`fixed left-0 right-0 bottom-16 z-40 px-4 py-2 text-center text-sm font-bold text-white shadow-lg ${urgent ? "bg-red-600" : "bg-amber-600"}`}
    >
      {text}新版への移行はこちら →
    </a>
  );
}
