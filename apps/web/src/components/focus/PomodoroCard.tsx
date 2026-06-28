import { useEffect } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw } from 'lucide-react';
import { useFocusStore } from '../../store/focusStore';
import { useI18n } from '../../i18n/useI18n';
import { pick } from '../../utils/i18nHelpers';

function fmt(s: number) {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

export function PomodoroCard() {
  const { locale } = useI18n();
  const minutes = useFocusStore((state) => state.minutes);
  const remaining = useFocusStore((state) => state.remaining);
  const running = useFocusStore((state) => state.running);
  const setRunning = useFocusStore((state) => state.setRunning);
  const setMinutes = useFocusStore((state) => state.setMinutes);
  const tick = useFocusStore((state) => state.tick);
  const reset = useFocusStore((state) => state.reset);
  const complete = useFocusStore((state) => state.complete);
  useEffect(() => { const id = setInterval(() => tick(), 1000); return () => clearInterval(id); }, [tick]);
  useEffect(() => { if (remaining === 0 && running) complete(); }, [remaining, running, complete]);
  return <div className="card focus-card"><div className="section-title"><h2>{pick(locale, 'مؤقت التركيز', 'Focus timer')}</h2><span>{pick(locale, 'بومودورو', 'Pomodoro')}</span></div><div className="timer-ring"><span>{fmt(remaining)}</span></div><div className="segmented">{[15, 25, 50].map((m) => <button className={minutes === m ? 'active' : ''} onClick={() => setMinutes(m)} key={m}>{m}{pick(locale, 'د', 'm')}</button>)}</div><div className="actions"><button className="btn primary" onClick={() => setRunning(!running)}>{running ? <Pause size={16}/> : <Play size={16}/>} {running ? pick(locale, 'إيقاف مؤقت', 'Pause') : pick(locale, 'بدء', 'Start')}</button><button className="btn" onClick={reset}><RotateCcw size={16}/> {pick(locale, 'إعادة ضبط', 'Reset')}</button><button className="btn success" onClick={() => complete()}><CheckCircle2 size={16}/> {pick(locale, 'إنهاء', 'Finish')}</button></div></div>;
}
