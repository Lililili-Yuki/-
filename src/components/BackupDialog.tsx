import { useRef, useState } from 'react';
import { Archive, Check, Copy, Download, FileJson, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { decodeBackup, encodeBackup, MAX_BACKUP_BYTES } from '@/lib/journal';
import type { Journal } from '@/lib/journal';
import { localDay } from '@/lib/date';

export function BackupDialog({ journal, onImport, disabled }: {
  journal: Journal; onImport: (journal: Journal) => Promise<{ records: number; checkins: number }>; disabled: boolean;
}) {
  const [pending, setPending] = useState<Journal | null>(null);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [showText, setShowText] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const exportText = encodeBackup(journal);
  function download() {
    try {
      const url = URL.createObjectURL(new Blob([exportText], { type: 'application/json;charset=utf-8' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `鹿间备份-${localDay()}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      toast.success('已发起备份下载，请确认文件已保存');
    } catch { setError('无法下载，请使用下方备份文本保存'); }
  }
  function preview(value: string) {
    setPending(null);
    setError('');
    try { setPending(decodeBackup(value)); }
    catch (error) { setError(error instanceof Error ? error.message : '无法读取备份'); }
  }
  async function readFile(file?: File) {
    if (!file) return;
    setBusy(true); setPending(null); setError('');
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error('备份文件不能超过 5 MB');
      preview(await file.text());
    } catch (error) { setError(error instanceof Error ? error.message : '文件读取失败'); }
    finally { setBusy(false); if (fileInput.current) fileInput.current.value = ''; }
  }
  async function restore() {
    if (!pending) return;
    setBusy(true);
    try {
      const added = await onImport(pending);
      toast.success(`导入完成：新增 ${added.records} 条记录、${added.checkins} 天打卡`, { description: '重复内容已自动跳过，原有记录已保留。' });
      setPending(null); setError(''); setText('');
    } catch (error) { setError(error instanceof Error ? error.message : '保存失败，请检查存储空间'); }
    finally { setBusy(false); }
  }
  return <Dialog onOpenChange={() => { setPending(null); setError(''); setText(''); setShowText(false); }}>
    <DialogTrigger asChild><button className="backup-trigger"><Archive size={16}/><span>数据备份</span></button></DialogTrigger>
    <DialogContent className="backup-dialog">
      <DialogHeader><span className="eyebrow">KEEP YOUR LITTLE MOMENTS</span><DialogTitle>把记录，安心收好</DialogTitle><DialogDescription>导出时长记录和打卡，换设备时再导入。数据由你自己保管。</DialogDescription></DialogHeader>
      <div className="backup-inventory"><FileJson size={24}/><div><strong>{journal.records.length} 条记录 · {journal.checkins.length} 天打卡</strong><p>小鹿成长会随记录恢复；进行中的计时与匹配不在备份内。</p></div></div>
      <div className="backup-actions"><Button disabled={disabled} onClick={download}><Download size={16}/>导出备份</Button><Button variant="outline" disabled={disabled || busy} onClick={() => fileInput.current?.click()}><Upload size={16}/>{busy ? '读取中…' : '选择备份文件'}</Button></div>
      <input className="sr-only" tabIndex={-1} ref={fileInput} type="file" accept=".json,application/json" aria-label="选择鹿间备份文件" onChange={event => void readFile(event.target.files?.[0])}/>
      <button className="text-link" onClick={() => setShowText(!showText)}>{showText ? '收起文本方式' : '下载或选文件不方便？使用备份文本'}</button>
      {showText && <div className="backup-text-method"><label htmlFor="backup-export">当前备份文本</label><textarea id="backup-export" readOnly value={exportText} onFocus={event => event.target.select()}/><Button size="sm" variant="outline" disabled={disabled} onClick={async () => { try { await navigator.clipboard.writeText(exportText); toast.success('备份文本已复制'); } catch { setError('请长按或选中上方文本，手动复制保存'); } }}><Copy size={14}/>复制备份</Button>
        <label htmlFor="backup-import">粘贴要恢复的备份文本</label><textarea id="backup-import" value={text} maxLength={MAX_BACKUP_BYTES} onChange={event => { setText(event.target.value); setPending(null); }}/><Button size="sm" variant="outline" disabled={!text.trim() || disabled} onClick={() => preview(text)}>读取文本</Button></div>}
      {pending && <div className="import-preview"><strong>准备合并 {pending.records.length} 条记录、{pending.checkins.length} 天打卡</strong><p>重复内容只保留一份，不会覆盖已有记录。</p><Button disabled={disabled || busy} onClick={restore}><Check size={16}/>确认合并导入</Button><Button disabled={busy} variant="ghost" onClick={() => setPending(null)}>取消</Button></div>}
      {error && <p className="backup-error" role="alert">{error}</p>}
      <p className="chart-footnote">仅导入你信任的鹿间 JSON 备份（最多 5 MB）。备份含日期、时长与备注，请妥善保管；清除站点或应用数据前，请先确认备份可用。</p>
    </DialogContent>
  </Dialog>;
}
