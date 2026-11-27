import { supabase } from "@/hooks/useAuth";

const UUID_RE = /^[0-9a-f-]{36}$/i;
const PAGE_SIZE = 1000;

// PostgREST の1回あたり行数上限を超えないようページングして全件取得する
const fetchAll = async (table: string, userId: string, orderBy: string): Promise<any[]> => {
  const rows: any[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq('user_id', userId)
      .order(orderBy, { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) break;
  }
  return rows;
};

const toIso = (v: unknown): string | null => {
  if (!v) return null;
  const t = Date.parse(String(v));
  return Number.isNaN(t) ? null : new Date(t).toISOString();
};

// 新 Cafe Timer のインポートファイル仕様に合わせた形式で書き出す
export const buildExportData = async (userId: string) => {
  const [tapRows, relRows, profileRes] = await Promise.all([
    fetchAll('taps', userId, 'tap_time'),
    fetchAll('relationship', userId, 'recorded_at'),
    supabase.from('profiles').select('ticket1_time, ticket2_time').eq('id', userId).maybeSingle(),
  ]);
  if (profileRes.error) throw profileRes.error;

  const taps = tapRows.flatMap((r) => {
    const tap_time = toIso(r.tap_time);
    if (!tap_time) return [];
    const id = typeof r.id === 'string' && UUID_RE.test(r.id) ? r.id : undefined;
    return [id ? { id, tap_time } : { tap_time }];
  });

  const relationship = relRows.flatMap((r) => {
    const recorded_at = String(r.recorded_at ?? '').slice(0, 10);
    if (!r.char_key || !Number.isInteger(r.bond_level) || !/^\d{4}-\d{2}-\d{2}$/.test(recorded_at)) return [];
    const item: Record<string, unknown> = { char_key: r.char_key, bond_level: r.bond_level, recorded_at };
    if (typeof r.id === 'string' && UUID_RE.test(r.id)) item.id = r.id;
    const created = toIso(r.created_at);
    const updated = toIso(r.updated_at);
    if (created) item.created_at = created;
    if (updated) item.updated_at = updated;
    return [item];
  });

  const profile = {
    ticket1_time: toIso(profileRes.data?.ticket1_time),
    ticket2_time: toIso(profileRes.data?.ticket2_time),
  };

  return { schema: 1, taps, relationship, profile };
};

export const downloadExportFile = (data: unknown) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cafe-timer-export-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
