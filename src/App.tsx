import { useState } from 'react';
import { ArrowUpRight, BarChart3, CalendarDays, History, Leaf, Timer as TimerIcon, Trophy, Users } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { ForestDeer } from '@/components/ForestDeer';
import { RecordRanking } from '@/components/RecordRanking';
import { CheckIn } from '@/components/CheckIn';
import { Match } from '@/components/Match';
import { Timer } from '@/components/Timer';
import { Calendar } from '@/components/Calendar';
import { Stats } from '@/components/Stats';
import { HistoryList } from '@/components/HistoryList';
import { WeeklyReport } from '@/components/WeeklyReport';
import { DeerGrowth } from '@/components/DeerGrowth';
import { BackupDialog } from '@/components/BackupDialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRecords } from '@/hooks/useRecords';
import { useToday } from '@/hooks/useToday';
import { localDay } from '@/lib/date';
import { deerGrowth, friendlyDuration, weeklyReport } from '@/lib/insights';
import { slogans } from '@/lib/slogans';

const navigation = [
  { id: 'timer', name: '此刻', icon: TimerIcon }, { id: 'stats', name: '周报', icon: BarChart3 },
  { id: 'calendar', name: '日历', icon: CalendarDays }, { id: 'history', name: '足迹', icon: History },
  { id: 'ranking', name: '排名', icon: Trophy }, { id: 'match', name: '鹿友', icon: Users },
];

function App() {
  const { records, checkins, journal, storageError, addRecord, deleteRecord, checkIn, importJournal } = useRecords();
  const [activeTab, setActiveTab] = useState('timer');
  const [slogan] = useState(() => slogans[Math.floor(Math.random() * slogans.length)]);
  const today = useToday();
  const growth = deerGrowth(records, checkins);
  const week = weeklyReport(records, today);

  async function handleRecord(duration: number, startedAt?: string) {
    const now = new Date();
    try {
      await addRecord({ date: localDay(now), startTime: startedAt || new Date(now.getTime() - duration * 1000).toISOString(),
        endTime: now.toISOString(), duration });
      toast.success('又一段时光，已好好收下', { description: `${friendlyDuration(duration)} · 小鹿成长已更新` });
    } catch { toast.error('记录保存失败，请检查存储空间后重试'); throw new Error('记录保存失败'); }
  }

  async function handleDelete(id: string) {
    try { await deleteRecord(id); toast.success('记录已删除，周报与成长已更新'); }
    catch { toast.error('删除未保存，请检查存储空间后重试'); }
  }

  return <div className="forest-app">
    <Toaster position="top-center" richColors/>
    <a className="skip-link" href="#main-content">跳到主要内容</a>
    <header className="forest-header"><div className="page-shell header-inner">
      <a href="#" className="brand" aria-label="鹿间记录首页" onClick={event => { event.preventDefault(); setActiveTab('timer'); }}><span className="brand-mark"><Leaf size={24} strokeWidth={1.5}/></span><span><strong>鹿间<span>DEER DAYS</span></strong><small>给时间，一处栖息地</small></span></a>
      <BackupDialog journal={journal} onImport={importJournal} disabled={!!storageError}/>
    </div></header>
    <main id="main-content" className="page-shell">
      {storageError && <p role="alert" className="storage-error">{storageError}</p>}
      <section className="forest-welcome">
        <div className="welcome-copy"><span className="forest-eyebrow"><span/> A LITTLE TIME, A LITTLE GROWTH</span><h1>{slogan[0]}<br/><em>{slogan[1]}</em></h1><p>把片刻留在这里，让每一天都有迹可循。</p><span className="forest-date">{new Date(today + 'T12:00:00').toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</span></div>
        <div className={`welcome-art ${growth.stage === 3 ? 'is-night' : ''}`}><span className="art-orbit"/><ForestDeer stage={growth.stage}/><span className="art-label"><Leaf size={12}/> 与你相伴的第 {new Set([...records.map(r => r.date), ...checkins]).size} 天</span></div>
      </section>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="forest-tabs">
        <TabsList aria-label="主要功能" className="forest-nav">{navigation.map(item => <TabsTrigger key={item.id} value={item.id}><item.icon size={16} strokeWidth={1.7}/><span>{item.name}</span></TabsTrigger>)}</TabsList>
        <TabsContent value="timer" forceMount hidden={activeTab !== 'timer'} className="home-content">
          <div className="section-intro"><div><span className="eyebrow">01 / SLOW DOWN</span><h2>此刻，只管好好相处</h2></div><span>跟随自己的节奏就好</span></div>
          <div className="forest-workspace"><Timer onRecord={handleRecord}/><CheckIn days={checkins} today={today} onCheckIn={checkIn}/></div>
          <div className="home-bottom"><DeerGrowth records={records} checkins={checkins}/><section className="week-preview"><span className="eyebrow">YOUR WEEK, SO FAR</span><h2>这一周的小确幸</h2><p className="preview-duration">{friendlyDuration(week.total)}</p><p className="preview-copy">{week.count ? `${week.count} 次停留，${week.activeDays} 天相伴。` : '还没有记录，随时都可以开始。'}<br/>每一点积累，都有自己的意义。</p><div className="preview-spark" aria-hidden="true">{week.days.map(day => <span key={day.date} style={{ height: `${Math.max(6, day.duration / Math.max(1, ...week.days.map(d => d.duration)) * 62)}px` }}/>)}</div><button onClick={() => setActiveTab('stats')} className="preview-link">打开我的周报<ArrowUpRight size={17}/></button></section></div>
        </TabsContent>
        <TabsContent value="stats" className="tab-page"><WeeklyReport records={records} today={today}/><div className="section-intro"><div><span className="eyebrow">THE BIGGER PICTURE</span><h2>走过的每一步，都算数</h2></div></div><Stats records={records}/></TabsContent>
        <TabsContent value="calendar" className="tab-page"><Calendar records={records}/></TabsContent>
        <TabsContent value="history" className="tab-page"><HistoryList records={records} onDelete={handleDelete}/></TabsContent>
        <TabsContent value="ranking" className="tab-page"><RecordRanking records={records}/></TabsContent>
        <TabsContent value="match" forceMount hidden={activeTab !== 'match'} className="tab-page"><Match onRecord={handleRecord}/></TabsContent>
      </Tabs>
    </main>
    <footer className="forest-footer page-shell"><div className="footer-brand"><Leaf size={15}/><span>一鹿相伴，慢慢记录。</span></div><p>记录保存在本机 · 记得为美好时光备份</p><span>MADE FOR YOUR OWN PACE</span></footer>
  </div>;
}

export default App;
