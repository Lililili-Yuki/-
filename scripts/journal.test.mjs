import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeBackup, encodeBackup, JOURNAL_KEY, loadJournal, mergeJournal, validateJournal } from '../src/lib/journal.ts';
import { deerGrowth, shiftDay, weeklyReport } from '../src/lib/insights.ts';

const record = (id = 'a', date = '2026-11-02', duration = 120) => ({ id, date, startTime: `${date}T10:00:00+08:00`, duration });
const base = { records: [record()], checkins: ['2026-11-02'] };
const storage = values => ({ getItem: key => values[key] ?? null });

test('reads legacy records and checkins without changing their original values', () => {
  const values = { 'deer-records': JSON.stringify(base.records), 'deer-checkins': JSON.stringify(base.checkins) };
  const before = JSON.stringify(values);
  assert.deepEqual(loadJournal(storage(values)), base);
  assert.equal(JSON.stringify(values), before);
  values[JOURNAL_KEY] = JSON.stringify({ records: [], checkins: [] });
  assert.deepEqual(loadJournal(storage(values)), { records: [], checkins: [] });
});

test('corrupt storage is surfaced rather than silently replaced by empty data', () => {
  assert.throws(() => loadJournal(storage({ 'deer-records': '{broken' })));
  assert.throws(() => loadJournal(storage({ [JOURNAL_KEY]: '{broken', 'deer-records': '[]' })));
});

test('backup round trip retains timestamps, notes and checkins; BOM is accepted', () => {
  const journal = { records: [{ ...record(), endTime: '2026-11-02T10:02:00+08:00', note: '林间读书' }], checkins: base.checkins };
  assert.deepEqual(decodeBackup('\uFEFF' + encodeBackup(journal)), journal);
});

test('merge is idempotent and preserves existing records and checkins', () => {
  const incoming = { records: [record(), record('b')], checkins: ['2026-11-01', '2026-11-02'] };
  const merged = mergeJournal(base, incoming);
  assert.equal(merged.records.length, 2);
  assert.deepEqual(merged.checkins, ['2026-11-01', '2026-11-02']);
  assert.deepEqual(mergeJournal(merged, incoming), merged);
  assert.deepEqual(base.records, [record()]);
  assert.throws(() => mergeJournal(base, { records: [record('a', '2026-11-02', 999)], checkins: [] }), /编号相同/);
});

test('rejects malformed backups, invalid dates, duplicate ids and unsafe durations', () => {
  for (const value of [null, {}, { ...base, records: [record(), record()] },
    { ...base, records: [record('a', '2026-02-30')] }, { ...base, checkins: ['2026-13-01'] },
    ...[-1, Infinity, 0.5, 1e20].map(duration => ({ ...base, records: [record('a', '2026-11-02', duration)] })),
    { ...base, records: [{ ...record(), endTime: '2026-11-02T09:00:00+08:00' }] }]) {
    assert.throws(() => validateJournal(value));
  }
  assert.throws(() => decodeBackup(encodeBackup(base).replace('"version": 1', '"version": 2')));
  assert.throws(() => decodeBackup('x'.repeat(5 * 1024 * 1024 + 1)), /5 MB/);
});

test('week starts Monday, crosses years and compares equal elapsed periods', () => {
  const records = [record('mon', '2026-11-02', 100), record('future', '2026-11-03', 800),
    record('prevMon', '2026-10-26', 50), record('prevTue', '2026-10-27', 900), record('sun', '2026-11-01', 777)];
  const week = weeklyReport(records, '2026-11-02');
  assert.equal(week.start, '2026-11-02'); assert.equal(week.end, '2026-11-08');
  assert.equal(week.total, 100); assert.equal(week.previous, 50); assert.equal(week.activeDays, 1);
  assert.equal(weeklyReport(records, '2026-11-02', -1).total, 1727);
  assert.equal(weeklyReport([], '2027-01-01').start, '2026-12-28');
  assert.equal(shiftDay('2024-03-01', -1), '2024-02-29');
});

test('growth unlocks each appearance, deduplicates checkins and never decays over time', () => {
  assert.equal(deerGrowth([], []).stage, 0);
  for (const [points, stage] of [[50, 1], [200, 2], [600, 3]]) {
    const growth = deerGrowth([record('a', '2026-11-02', (points - 5) * 60)], []);
    assert.equal(growth.stage, stage); assert.equal(growth.leaves, points);
  }
  assert.equal(deerGrowth([], ['2020-01-01', '2020-01-01']).leaves, 10);
  assert.equal(deerGrowth([record()], base.checkins).leaves, 17);
  assert.equal(deerGrowth([], base.checkins).leaves, 10);
});
