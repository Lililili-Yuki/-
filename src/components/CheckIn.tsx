import { useState } from 'react';
import { Check, Leaf } from 'lucide-react';
import { shiftDay } from '@/lib/insights';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export function CheckIn({ days, today, onCheckIn }: { days: string[]; today: string; onCheckIn: (today: string) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const checked = days.includes(today);
  let cursor = checked ? today : shiftDay(today, -1);
  let streak = 0;
  const dates = new Set(days);
  while (dates.has(cursor)) { streak++; cursor = shiftDay(cursor, -1); }
  async function checkIn() {
    setBusy(true);
    try { await onCheckIn(today); toast.success('今天的足迹已留下，收获 10 片成长叶'); }
    catch { toast.error('打卡未保存，请检查本机存储后重试'); }
    finally { setBusy(false); }
  }
  return <section className="checkin-panel" aria-labelledby="checkin-title">
    <div className="checkin-heading"><span className="eyebrow">DAILY LITTLE RITUAL</span><Leaf size={21}/></div>
    <h2 id="checkin-title">今天，也来过了</h2><p className="checkin-copy">无论多久，愿你每天都有片刻属于自己。</p>
    <div className="checkin-streak"><strong>{streak.toString().padStart(2, '0')}</strong><span>天连续相伴<small>累计打卡 {dates.size} 天</small></span></div>
    <div className="checkin-week" aria-label="最近七天打卡">{Array.from({ length: 7 }, (_, index) => {
      const date = shiftDay(today, index - 6);
      return <div className={dates.has(date) ? 'checked' : ''} key={date}><span>{['日', '一', '二', '三', '四', '五', '六'][new Date(date + 'T12:00:00').getDay()]}</span><span className="checkin-dot" aria-label={`${date}${dates.has(date) ? '已打卡' : '未打卡'}`}>{dates.has(date) ? <Check size={14}/> : date.slice(8)}</span></div>;
    })}</div>
    <Button className="checkin-button" disabled={checked || busy} onClick={checkIn}>{checked ? <><Check size={16}/>今日足迹已留下</> : <><Leaf size={16}/>留下今日足迹</>}</Button>
    <p className="checkin-footnote">打卡与计时独立 · 每天一次 · +10 成长叶</p>
  </section>;
}
