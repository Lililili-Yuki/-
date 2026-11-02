import type { DeerRecord } from '../types';

export const JOURNAL_KEY = 'deer-journal-v1';
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
export interface Journal { records: DeerRecord[]; checkins: string[] }

export function validDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T12:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function timestamp(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(Date.parse(value));
}

export function validateJournal(value: unknown): Journal {
  if (!value || typeof value !== 'object') throw new Error('备份内容不是有效的数据对象');
  const data = value as Record<string, unknown>;
  if (!Array.isArray(data.records) || !Array.isArray(data.checkins)) throw new Error('缺少记录或打卡数据');
  if (data.records.length > 10000 || data.checkins.length > 10000) throw new Error('记录或打卡数量超过 10000 条');
  const ids = new Set<string>();
  const records = data.records.map((raw: unknown) => {
    if (!raw || typeof raw !== 'object') throw new Error('备份中包含无效记录');
    const r = raw as Record<string, unknown>;
    if (typeof r.id !== 'string' || !r.id.length || r.id.length > 200 || ids.has(r.id)
      || !validDay(r.date) || !timestamp(r.startTime)
      || (r.endTime !== undefined && (!timestamp(r.endTime) || Date.parse(r.endTime) < Date.parse(r.startTime)))
      || typeof r.duration !== 'number' || !Number.isSafeInteger(r.duration) || r.duration < 0
      || r.duration > 315360000
      || (r.note !== undefined && (typeof r.note !== 'string' || r.note.length > 10000))) {
      throw new Error('记录的编号、日期或时长无效，请检查备份文件');
    }
    ids.add(r.id);
    return { id: r.id, date: r.date, startTime: r.startTime, duration: r.duration,
      ...(r.endTime !== undefined ? { endTime: r.endTime as string } : {}),
      ...(r.note !== undefined ? { note: r.note as string } : {}) };
  });
  if (!data.checkins.every(validDay)) throw new Error('打卡日期无效');
  return { records, checkins: [...new Set(data.checkins as string[])].sort() };
}

export function loadJournal(storage: Pick<Storage, 'getItem'>): Journal {
  const current = storage.getItem(JOURNAL_KEY);
  // Keep the old keys untouched for rollback after the first successful write.
  if (current !== null) return validateJournal(JSON.parse(current));
  return validateJournal({ records: JSON.parse(storage.getItem('deer-records') || '[]'),
    checkins: JSON.parse(storage.getItem('deer-checkins') || '[]') });
}

export function encodeBackup(journal: Journal): string {
  return JSON.stringify({ app: 'deer-days', version: 1, exportedAt: new Date().toISOString(), ...journal }, null, 2);
}

export function decodeBackup(text: string): Journal {
  if (new Blob([text]).size > MAX_BACKUP_BYTES) throw new Error('备份文件不能超过 5 MB');
  let value: unknown;
  try { value = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { throw new Error('无法读取，请选择鹿间导出的 JSON 备份'); }
  const data = value as Record<string, unknown> | null;
  if (!data || data.app !== 'deer-days' || data.version !== 1) throw new Error('不是受支持的鹿间备份版本');
  return validateJournal(data);
}

export function mergeJournal(current: Journal, incoming: Journal): Journal {
  const records = new Map(current.records.map(r => [r.id, r]));
  for (const record of incoming.records) {
    const existing = records.get(record.id);
    if (existing && JSON.stringify(existing) !== JSON.stringify(record)) {
      throw new Error('存在编号相同但内容不同的记录，已取消导入，原数据未改动');
    }
    records.set(record.id, record);
  }
  return validateJournal({ records: [...records.values()], checkins: [...new Set([...current.checkins, ...incoming.checkins])] });
}
