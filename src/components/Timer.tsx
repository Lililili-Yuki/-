import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Play, Pause, Square, RotateCcw, Clock3 } from 'lucide-react';
import { toast } from 'sonner';

interface TimerProps {
  onRecord: (duration: number, startedAt?: string) => Promise<void>;
}

export function Timer({ onRecord }: TimerProps) {
  const [saved] = useState(() => { try { return JSON.parse(localStorage.getItem('deer-timer') || 'null'); } catch { return null; } });
  const [startedAt, setStartedAt] = useState<string | null>(saved?.startedAt || null);
  const [isRunning, setIsRunning] = useState(Boolean(saved?.running));
  const [startTime, setStartTime] = useState<number | null>(saved?.startTime || null);
  const [elapsed, setElapsed] = useState<number>(saved?.elapsed || 0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const savingRef = useRef(false);
  const storageWarning = useRef(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isRunning && startTime) {
      intervalRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTime) / 1000));
      }, 100);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, startTime]);

  useEffect(() => {
    try {
      localStorage.setItem('deer-timer', JSON.stringify({ running: isRunning, startTime, elapsed, startedAt }));
      storageWarning.current = false;
    } catch {
      if (!storageWarning.current) toast.warning('计时状态暂时无法保存，请不要刷新页面，检查本机存储后重试');
      storageWarning.current = true;
    }
  }, [isRunning, startTime, elapsed, startedAt]);

  const handleStart = () => {
    if (!startedAt) setStartedAt(new Date().toISOString());
    setIsRunning(true);
    setStartTime(Date.now() - elapsed * 1000);
  };

  const handlePause = () => {
    if (startTime) setElapsed(Math.floor((Date.now() - startTime) / 1000));
    setIsRunning(false);
  };

  const handleStop = async () => {
    if (savingRef.current) return;
    savingRef.current = true;
    setIsSaving(true);
    const duration = isRunning && startTime ? Math.floor((Date.now() - startTime) / 1000) : elapsed;
    try {
      if (duration > 0) await onRecord(duration, startedAt || undefined);
      setStartedAt(null); setIsRunning(false); setStartTime(null); setElapsed(0);
    } catch { /* Keep the timer available for retry after a failed write. */ }
    finally { savingRef.current = false; setIsSaving(false); }
  };

  const handleReset = () => {
    if (!window.confirm('确定放弃当前计时？')) return;
    setStartedAt(null);
    setIsRunning(false);
    setStartTime(null);
    setElapsed(0);
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <Card className="w-full forest-timer">
      <CardHeader>
        <div className="timer-heading"><span className="eyebrow"><Clock3 size={14}/> TIME FOR YOURSELF</span><span className={`timer-status ${isRunning ? 'is-running' : ''}`}><i/>{isRunning ? '正在记录' : elapsed > 0 ? '暂停一下' : '等待开始'}</span></div>
        <CardTitle className="text-lg">留一段时间给自己</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <div className="timer-digits text-6xl font-mono text-primary" aria-label="当前计时时长" role="timer">
            {formatTime(elapsed)}
          </div>
          <p className="text-muted-foreground mt-2">
            {isRunning ? '计时中...' : elapsed > 0 ? '已暂停' : '小鹿准备好了，随时开始'}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {!isRunning ? (
            <Button
              size="lg"
              onClick={handleStart}
              disabled={isSaving}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Play className="w-5 h-5 mr-2" />
              开始
            </Button>
          ) : (
            <Button
              size="lg"
              variant="outline"
              onClick={handlePause}
              disabled={isSaving}
              className="border-primary/30 text-primary hover:bg-muted"
            >
              <Pause className="w-5 h-5 mr-2" />
              暂停
            </Button>
          )}

          <Button
            size="lg"
            variant="outline"
            onClick={handleStop}
            disabled={elapsed === 0 || isSaving}
            className="border-primary/30 text-primary hover:bg-muted"
          >
            <Square className="w-5 h-5 mr-2" />
            结束并记录
          </Button>

        </div>
        <div className="timer-bottom"><span>每次记录，都让小鹿长大一点</span><Button size="sm" variant="ghost" onClick={handleReset} disabled={elapsed === 0 || isSaving}><RotateCcw className="w-3.5 h-3.5"/>重置</Button></div>
      </CardContent>
    </Card>
  );
}

