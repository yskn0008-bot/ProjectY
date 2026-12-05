import type {FetchLike} from '../http.js';

type TaxiRow = {day: string; yen: number | null; status: 'confirmed' | 'provisional'};
type JsonRecord = Record<string, unknown>;
const api = 'https://api.notion.com/v1';
const record = (v: unknown): JsonRecord => v && typeof v === 'object' && !Array.isArray(v) ? v as JsonRecord : {};
const safeYen = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v <= 1_000_000;
function notionText(prop: unknown) {
  const chunks = record(prop).rich_text;
  return Array.isArray(chunks) ? chunks.map(v => record(v).plain_text ?? '').join('') : '';
}
export const validTaxiMonth = (s: string) => /^20\d\d-(0[1-9]|1[0-2])$/u.test(s);

export async function loadNotionTaxiMonth(opts: {month: string; notionToken: string; dataSourceId: string; fetchImpl: FetchLike}) {
  const {month, notionToken, dataSourceId, fetchImpl} = opts;
  if (!validTaxiMonth(month) || !/^(?:[a-f\d]{32}|[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12})$/iu.test(dataSourceId) || !notionToken.trim()) throw new Error('Taxi source unavailable');
  const request = async (path: string, body?: unknown) => {
    const response = await fetchImpl(api + path, {
      method: body === undefined ? 'GET' : 'POST',
      ...(body === undefined ? {} : {body: JSON.stringify(body)}),
      headers: {Authorization: 'Bearer ' + notionToken, 'Notion-Version': '2026-03-11', 'Content-Type': 'application/json'},
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(5500)
    });
    if (!response.ok) throw new Error('Notion read unavailable');
    return record(await response.json());
  };
  const base = month + '-01';
  const end = new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(5)),1)).toISOString().slice(0,10);
  const data = await request('/data_sources/' + dataSourceId + '/query', {
    page_size: 100, filter: {and:[
      {property:'種別',select:{equals:'乗務'}},
      {property:'営業日',date:{on_or_after:base}},
      {property:'営業日',date:{before:end}}
    ]}
  });
  if (data.has_more !== false || !Array.isArray(data.results) || data.results.length > 31) throw new Error('Taxi month incomplete');
  const seen = new Set<string>();
  const rows: TaxiRow[] = await Promise.all(data.results.map(async entry => {
    const page = record(entry), props = record(page.properties);
    const day = record(record(props['営業日']).date).start;
    if (typeof day !== 'string' || !/^20\d\d-\d\d-\d\d$/u.test(day) || !day.startsWith(month + '-') || !Number.isFinite(Date.parse(day)) || new Date(day).toISOString().slice(0,10)!==day || seen.has(day)) throw new Error('Taxi row date invalid or duplicated');
    seen.add(day);
    const amount = record(props['売上']).number;
    const confirmation = notionText(props['確認状態']);
    if (safeYen(amount) && !confirmation.startsWith('暫定')) return {day,yen:amount,status:'confirmed'} as const;
    const pageId = page.id;
    if (!confirmation.startsWith('暫定') || typeof pageId !== 'string' || !/^[a-f\d-]{32,36}$/iu.test(pageId)) return {day,yen:null,status:'provisional'} as const;
    const blocks = await request('/blocks/' + pageId + '/children?page_size=15');
    if (!Array.isArray(blocks.results)) throw new Error('Taxi provisional read unavailable');
    const text = blocks.results.map(v=>notionText(record(v).paragraph)).join('\n');
    const m = text.match(/(?:^|\n)端末履歴(?:写真\d+枚で)?\s*\d+件[・、]\s*([\d,]+)円を確認/u);
    const yen = m ? Number(m[1]?.replaceAll(',','')) : null;
    return {day,yen:safeYen(yen)?yen:null,status:'provisional'} as const;
  }));
  return {source:'notion', month, checkedAt:new Date().toISOString(), rows:rows.sort((a,b)=>a.day.localeCompare(b.day))};
}
