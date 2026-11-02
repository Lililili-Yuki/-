import { useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Clock3, Sprout } from 'lucide-react';
import type { DeerRecord } from '@/types';
import { friendlyDuration, weeklyReport } from '@/lib/insights';
import { Button } from '@/components/ui/button';

export function WeeklyReport({ records, today }: { records: DeerRecord[]; today: string }) {
  const [offset, setOffset] = useState(0);
  const report = weeklyReport(records, today, offset);
  const max = Math.max(1, ...report.days.map(day => day.duration));
  const change = report.previous ? Math.round((report.total - report.previous) / report.previous * 100) : null;
  return <section className="weekly-report" aria-labelledby="weekly-title">
    <div className="section-heading">
      <div><span className="eyebrow">A WEEK IN YOUR FOREST</span><h2 id="weekly-title">把一周，慢慢拾起</h2></div>
      <div className="week-controls">
        <Button variant="ghost" size="icon" aria-label="查看上一周" onClick={() => setOffset(offset - 1)}><ChevronLeft size={16}/></Button>
        <button className="week-date" onClick={() => setOffset(0)} aria-label="返回本周">{offset === 0 ? '本周' : `${report.start.slice(5).replace('-', '.')} — ${report.end.slice(5).replace('-', '.')}`}</button>
        <Button variant="ghost" size="icon" aria-label="查看下一周" disabled={offset === 0} onClick={() => setOffset(offset + 1)}><ChevronRight size={16}/></Button>
      </div>
    </div>
    <div className="weekly-layout">
      <div className="weekly-summary">
        <span className="metric-label">{offset === 0 ? '这一周，已为自己留下' : '这一周，为自己留下'}</span>
        <p className="weekly-total">{friendlyDuration(report.total)}</p>
        <p className="weekly-comparison">{change === null ? (report.count ? '从这一周开始，积累自己的节奏。' : '还没有记录，从一个小小的开始就好。') : `较上周${offset === 0 ? '同期' : ''}${change > 0 ? '增加' : change < 0 ? '减少' : '持平'}${change === 0 ? '' : ` ${Math.abs(change)}%`}`}</p>
        <div className="weekly-mini"><span><strong>{report.count}</strong> 次记录</span><span><strong>{report.activeDays}</strong> 天相伴</span></div>
      </div>
      <div className="week-chart" role="img" aria-label={`每周时长，${report.days.map(d => `${d.date}：${friendlyDuration(d.duration)}`).join('；')}`}>
        {report.days.map((day, index) => <div className={`chart-day ${day.date === today ? 'is-today' : ''}`} key={day.date}>
          <span className="chart-value">{day.duration ? (day.duration < 60 ? `${day.duration}s` : `${Math.floor(day.duration / 60)}m`) : '—'}</span>
          <div className="bar-track"><div className="bar-fill" style={{ height: day.duration ? `${Math.max(3, day.duration / max * 100)}%` : '0%' }}/></div>
          <span className="chart-label">{['一', '二', '三', '四', '五', '六', '日'][index]}</span><span className="chart-date">{day.date.slice(8)}</span>
        </div>)}
      </div>
    </div>
    <div className="weekly-notes">
      <span><Clock3 size={15}/> 最长一次 <b>{report.count ? friendlyDuration(report.longest) : '等待第一条记录'}</b></span>
      <span><ArrowUpRight size={15}/> 常用时段 <b>{report.favoriteHour === undefined ? '慢慢发现' : `${String(report.favoriteHour).padStart(2, '0')}:00 — ${String((report.favoriteHour + 1) % 24).padStart(2, '0')}:00`}</b></span>
    </div>
    <p className="report-caption"><Sprout size={14}/>{report.activeDays >= 3 ? '你已经为日常留出了自己的空间，保持舒服的节奏就好。' : '时间不必填满，愿每次停留都让你更靠近自己。'}</p>
    <p className="chart-footnote">{report.start} 至 {report.end} · 周一至周日，按记录归档日期统计；常用时段按开始时间计次。</p>
  </section>;
}
