"use client";

import { useEffect, useState } from "react";
import { useAuth, supabase } from "@/hooks/useAuth";
import { buildExportData, downloadExportFile } from "@/lib/exportData";
import { NEW_SITE_URL, ROADMAP, SHUTDOWN_LABEL, daysUntilShutdown } from "@/lib/migration";

const Step = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
  <section className="rounded-2xl border border-dashed p-5 bg-(--card) text-(--card-foreground)">
    <h2 className="flex items-center gap-3 text-lg font-bold mb-3">
      <span className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-(--primary) text-(--primary-foreground)">{n}</span>
      {title}
    </h2>
    <div className="text-sm leading-relaxed space-y-2 font-normal">{children}</div>
  </section>
);

const Faq = ({ q, children }: { q: string; children: React.ReactNode }) => (
  <div>
    <p className="font-bold">Q: {q}</p>
    <p className="text-(--secondary-foreground)">A: {children}</p>
  </div>
);

export default function MigratePage() {
  const { isLoggedIn, isLoading, loginWithDiscord, displayName } = useAuth();
  const [isExporting, setIsExporting] = useState(false);
  const [exported, setExported] = useState<{ taps: number; bonds: number } | null>(null);
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => setDays(daysUntilShutdown()), []);

  const handleExport = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) throw new Error("ログインしていません。");
      const data = await buildExportData(session.user.id);
      downloadExportFile(data);
      setExported({ taps: data.taps.length, bonds: data.relationship.length });
    } catch (err: any) {
      console.error(err);
      alert("エクスポートに失敗しました: " + (err?.message ?? err));
    } finally {
      setIsExporting(false);
    }
  };

  const btn = "w-full py-3 rounded-xl font-bold bg-(--primary) text-(--primary-foreground) transition-all active:scale-98 cursor-pointer shadow-sm hover:brightness-105 disabled:opacity-50 text-center block";
  const urgent = days !== null && days <= 7;

  return (
    <div className="min-h-screen bg-(--background) text-(--foreground) flex justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl space-y-5 py-4">
        <header className="space-y-3">
          <h1 className="text-2xl font-bold">新版 Cafe Timer への移行ガイド</h1>
          {days !== null && (
            <div className={`rounded-xl p-4 text-white font-bold ${urgent ? "bg-red-600" : "bg-amber-600"}`}>
              旧版は {SHUTDOWN_LABEL} にサービスを終了します。
              <span className="block text-2xl mt-1">
                {days > 0 ? `あと ${days} 日` : days === 0 ? "本日が最終日です" : "サービスは終了しました"}
              </span>
            </div>
          )}
          <p className="text-sm text-(--secondary-foreground) font-normal leading-relaxed">
            Cafe Timer は新バージョン（Cafe Timer 2）へ移行します。
            これまでのタップ履歴・絆ランク記録は、下の手順で引き継げます。
            <b>終了日以降は、旧版にアクセスできず、データの書き出しもできなくなります。</b>
          </p>
        </header>

        <section className="rounded-2xl border border-dashed p-5 space-y-4">
          <h2 className="text-lg font-bold">移行ロードマップ</h2>
          <p className="text-sm text-(--secondary-foreground) font-normal leading-relaxed">
            記載している日時はすべて日本時間（JST）です。時間は目安であり、前後する場合があります。
          </p>
          <ol className="space-y-3 border-l-2 border-(--primary) pl-4">
            {ROADMAP.map((r) => (
              <li key={r.date} className="text-sm">
                <p className="font-bold"><span className="mr-2">・{r.date}</span>{r.title}</p>
                <p className="text-(--secondary-foreground) font-normal">{r.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="rounded-xl border border-blue-500/50 bg-blue-500/10 p-4 text-sm font-normal space-y-1">
          <p className="font-bold">ℹ️ 新版の主な変更点</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>ログインは <strong>Googleアカウント</strong> になります（Discordログインは廃止）。</li>
            <li>記録はご自身の <strong>Google Drive</strong>（アプリ専用の非表示フォルダ）に保存され、運営側のデータベースには残りません。</li>
            <li>UI・UXの全体的な改善が行われます。</li>
          </ul>
        </div>

        <Step n={1} title="旧版でデータを書き出す">
          <p>現在のアカウントのデータをJSONファイルとして保存します。ファイルは新版へ取り込むまで大切に保管してください。</p>
          {isLoading ? (
            <p>読み込み中...</p>
          ) : isLoggedIn ? (
            <>
              <p>ログイン中: <strong>{displayName}</strong></p>
              <button onClick={handleExport} disabled={isExporting} className={btn}>
                {isExporting ? "書き出し中..." : "データをエクスポート"}
              </button>
              {exported && (
                <p className="rounded-lg border border-green-500/50 bg-green-500/10 p-3">
                  保存しました（Tap履歴 {exported.taps} 件 / 絆ランク記録 {exported.bonds} 件）。
                  ファイル名は <code>cafe-timer-export-日付.json</code> です。次の手順へ進んでください。
                </p>
              )}
            </>
          ) : (
            <>
              <p>エクスポートには、これまで使っていたDiscordアカウントでのログインが必要です。</p>
              <button onClick={loginWithDiscord} className="w-full py-3 rounded-xl font-bold bg-[#5865F2] text-white shadow-md active:scale-95 transition-all">
                Discord Login
              </button>
            </>
          )}
        </Step>

        <Step n={2} title="新版にGoogleアカウントでログインする">
          <p>新版を開き、Googleアカウントでログインします。このとき、Google Drive（アプリ専用データ領域）へのアクセス許可を求められますので、許可してください。</p>
          <a href={NEW_SITE_URL} target="_blank" rel="noopener noreferrer" className={btn}>
            Cafe Timer 2 を開く ↗
          </a>
        </Step>

        <Step n={3} title="新版でデータをインポートする">
          <p>新版の <strong>設定画面</strong> にある「データのインポート」から、手順1で保存したJSONファイルを選択してください。</p>
          <p>取り込み後、追加された件数が表示されます。Tap履歴・絆ランク・招待券の時刻が反映されているか確認してください。</p>
          <ul className="list-disc pl-5 space-y-1 text-(--secondary-foreground)">
            <li>取り込みは追加のみで、新版の既存データは削除されません。</li>
            <li>招待券の時刻は、ファイルの値で上書きされます。</li>
            <li>絆ランクは、同じ生徒・同じランクの記録が既にある場合は読み飛ばされます。</li>
          </ul>
        </Step>

        <Step n={4} title="通知を設定し直す">
          <p>
            通知の仕組みが変わるため、旧版の通知設定は引き継がれません。新版の設定から、通知を受け取りたい端末で改めて通知をONにしてください。
            iPhone / iPadでは、新版をホーム画面に追加したアプリでのみ通知が届きます。
          </p>
          <p>旧版をホーム画面に追加している場合は、新版を追加し直し、旧版のアイコンは削除してください。</p>
        </Step>

        <section className="rounded-2xl border border-dashed p-5 text-sm space-y-3 font-normal">
          <h2 className="text-lg font-bold">よくある質問</h2>
          <Faq q="同じファイルを2回インポートしても大丈夫ですか？">
            Tap履歴は記録ごとのIDで、絆ランクは「生徒＋ランク」で重複を判定し、読み飛ばされます。このエクスポートファイルであれば、再取り込みしても重複しません。
          </Faq>
          <Faq q="Discordアカウントに使用しているGoogleアカウントとは別のGoogleアカウントでも使えますか？">
            はい。旧版のアカウントと新版のアカウントを一致させる必要はありません。使いたいGoogleアカウントでログインした後に、書き出したファイルをインポートしてください。
          </Faq>
          <Faq q="旧版のデータは消えますか？">
            エクスポートしても旧版のデータは残ります。{SHUTDOWN_LABEL}のサービス終了後は、サイトを閉鎖しますので旧版のデータは参照できなくなります。サイト閉鎖時にすべてのデータは削除を行いますが、ご自身で旧版の設定から「データ削除」で消去することもできます。
          </Faq>
          <Faq q="一部の生徒の絆ランクが新版に表示されません。">
            旧版の生徒キーが新版の生徒一覧にない場合、取り込みは成功しても画面に表示されないことがあります。データ自体は保存されていますので、GitHubまたはXまでご連絡ください。
          </Faq>
          <Faq q="うまくいかない場合は？">
            {SHUTDOWN_LABEL}のサービス終了後はデータにアクセスできなくなるため、まずはJSONファイルを保管したうえで、
            <a href="https://github.com/Sunny-JP/ba-cafe" target="_blank" rel="noopener noreferrer" className="mx-1 hover:underline text-blue-400">GitHub</a>
            または <a href="https://x.com/156miyako" target="_blank" rel="noopener noreferrer" className="mx-1 hover:underline text-blue-400">X（@156miyako）</a>までご連絡ください。エクスポートが行えない場合は早急にご連絡ください。
          </Faq>
        </section>

        <a href="/" className="block text-center text-sm hover:underline text-(--secondary-foreground)">← 旧版に戻る</a>
      </div>
    </div>
  );
}
