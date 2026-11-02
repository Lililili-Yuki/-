import type { DeerRecord } from '../types';
import { localDay } from './date.ts';

export function shiftDay(day: string, offset: number): string {
  const date = new Date(day + 'T12:00:00');
  date.setDate(date.getDate() + offset);
  return localDay(date);
}

export function weeklyReport(records: DeerRecord[], today: string, weekOffset = 0) {
  const day = new Date(today + 'T12:00:00').getDay();
  const start = shiftDay(today, -((day + 6) % 7) + weekOffset * 7);
  const end = shiftDay(start, 6);
  const visibleEnd = end < today ? end : today;
  const selected = records.filter(r => r.date >= start && r.date <= visibleEnd);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = shiftDay(start, index);
    return { date, duration: selected.filter(r => r.date === date).reduce((sum, r) => sum + r.duration, 0) };
  });
  const total = selected.reduce((sum, r) => sum + r.duration, 0);
  // Compare equal elapsed portions of the week.
  const previousStart = shiftDay(start, -7);
  const previousEnd = shiftDay(visibleEnd, -7);
  const previous = records.filter(r => r.date >= previousStart && r.date <= previousEnd).reduce((sum, r) => sum + r.duration, 0);
  const hours = new Map<number, number>();
  for (const record of selected) {
    const hour = new Date(record.startTime).getHours();
    hours.set(hour, (hours.get(hour) || 0) + 1);
  }
  const favoriteHour = [...hours.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0];
  return { start, end, days, total, previous, count: selected.length,
    longest: selected.reduce((max, r) => Math.max(max, r.duration), 0),
    activeDays: new Set(selected.map(r => r.date)).size, favoriteHour };
}

export const growthStages = [
  { name: '初见小鹿', threshold: 0, reward: '林间初见', description: '每一段记录，都是一起走过的路。' },
  { name: '新芽鹿友', threshold: 50, reward: '新芽鹿角', description: '鹿角长出了新芽，日常正在悄悄发光。' },
  { name: '暖风旅伴', threshold: 200, reward: '陶土色围巾', description: '系上温暖的围巾，继续一起慢慢走。' },
  { name: '星夜守林鹿', threshold: 600, reward: '星夜森林', description: '星光落进森林，这里留下了你的足迹。' },
];

export function deerGrowth(records: DeerRecord[], checkins: string[]) {
  const leaves = records.length * 5 + Math.floor(records.reduce((sum, r) => sum + r.duration, 0) / 60)
    + new Set(checkins).size * 10;
  let stage = 0;
  for (let index = 1; index < growthStages.length; index++) {
    if (leaves >= growthStages[index].threshold) stage = index;
  }
  const next = growthStages[stage + 1];
  return { leaves, stage, current: growthStages[stage], next,
    progress: next ? (leaves - growthStages[stage].threshold) / (next.threshold - growthStages[stage].threshold) * 100 : 100 };
}

export function friendlyDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} 秒`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} 分钟`;
  return `${Math.floor(minutes / 60)} 小时${minutes % 60 ? ` ${minutes % 60} 分钟` : ''}`;
}
