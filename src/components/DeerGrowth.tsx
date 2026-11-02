import { Check, Leaf, LockKeyhole } from 'lucide-react';
import { ForestDeer } from '@/components/ForestDeer';
import { deerGrowth, growthStages } from '@/lib/insights';
import type { DeerRecord } from '@/types';

export function DeerGrowth({ records, checkins }: { records: DeerRecord[]; checkins: string[] }) {
  const growth = deerGrowth(records, checkins);
  return <section className="growth-panel" aria-labelledby="growth-title">
    <div className="section-heading"><div><span className="eyebrow">GROW AT YOUR OWN PACE</span><h2 id="growth-title">一鹿，慢慢长大</h2></div><span className="leaf-balance"><Leaf size={15}/>{growth.leaves} 叶</span></div>
    <div className="growth-layout">
      <div className={`growth-scene ${growth.stage === 3 ? 'is-night' : ''}`}><ForestDeer stage={growth.stage}/><span className="scene-caption">{growth.current.reward}</span></div>
      <div className="growth-details"><span className="growth-level">LV. 0{growth.stage + 1}</span><h3>{growth.current.name}</h3><p>{growth.current.description}</p>
        <div className="growth-progress" role="progressbar" aria-label="小鹿成长进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(growth.progress)}><span style={{ width: `${growth.progress}%` }}/></div>
        <p className="next-reward">{growth.next ? `再收集 ${growth.next.threshold - growth.leaves} 叶，解锁${growth.next.reward}` : '所有装扮已解锁，继续积累你的森林时光。'}</p>
      </div>
    </div>
    <ol className="growth-milestones">{growthStages.map((stage, index) => <li className={index <= growth.stage ? 'unlocked' : ''} key={stage.name}>
      <span className="milestone-icon">{index <= growth.stage ? <Check size={16}/> : <LockKeyhole size={14}/>}</span><span>{stage.reward}<small>{stage.threshold} 叶</small></span>
    </li>)}</ol>
    <p className="chart-footnote">每条记录 +5 叶 · 累计每满 1 分钟 +1 叶 · 每天打卡 +10 叶。漏打卡不扣叶；删除记录会重新计算成长。</p>
  </section>;
}
