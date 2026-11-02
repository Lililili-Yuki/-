import { useCallback, useEffect, useRef, useState } from 'react';
import type { DeerRecord } from '@/types';
import { JOURNAL_KEY, loadJournal, mergeJournal, validateJournal } from '@/lib/journal';
import type { Journal } from '@/lib/journal';

export function useRecords() {
  const [state, setState] = useState(() => {
    try { return { journal: loadJournal(localStorage), error: '' }; }
    catch { return { journal: { records: [], checkins: [] } as Journal,
      error: '无法读取本机数据，原内容已保留。请先保留站点数据，恢复存储访问后刷新重试。' }; }
  });
  const current = useRef(state);
  const commit = useCallback(async (change: (previous: Journal) => Journal) => {
    const write = () => {
      if (current.current.error) throw new Error(current.current.error);
      // Read the owning snapshot before each write, including changes from another tab.
      const previous = loadJournal(localStorage);
      const journal = validateJournal(change(previous));
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(journal));
      const next = { journal, error: '' };
      current.current = next;
      setState(next);
      return { previous, journal };
    };
    // All new-version tabs share this lock, so imports and timer saves cannot overwrite each other.
    return navigator.locks ? navigator.locks.request(JOURNAL_KEY, write) : write();
  }, []);

  useEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (event.key !== JOURNAL_KEY && event.key !== null) return;
      try {
        const next = { journal: loadJournal(localStorage), error: '' };
        current.current = next;
        setState(next);
      } catch {
        const next = { ...current.current, error: '另一个页面的数据无法读取，请刷新后重试；当前显示上次读取的数据。' };
        current.current = next;
        setState(next);
      }
    };
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);

  const addRecord = useCallback(async (record: Omit<DeerRecord, 'id'>) => {
    const entry = { ...record, id: crypto.randomUUID() };
    await commit(previous => ({ ...previous, records: [...previous.records, entry] }));
    return entry;
  }, [commit]);
  const deleteRecord = useCallback(async (id: string) => {
    await commit(previous => ({ ...previous, records: previous.records.filter(r => r.id !== id) }));
  }, [commit]);
  const checkIn = useCallback(async (today: string) => {
    await commit(previous => ({ ...previous, checkins: [...new Set([...previous.checkins, today])] }));
  }, [commit]);
  const importJournal = useCallback(async (incoming: Journal) => {
    const { previous, journal } = await commit(previous => mergeJournal(previous, incoming));
    return { records: journal.records.length - previous.records.length, checkins: journal.checkins.length - previous.checkins.length };
  }, [commit]);

  return { records: state.journal.records, checkins: state.journal.checkins,
    journal: state.journal, storageError: state.error, addRecord, deleteRecord, checkIn, importJournal };
}
