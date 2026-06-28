import { useState } from 'react';
import type { ReviewMood } from '../../types/productivity';
import { useProductivityStore } from '../../store/productivityStore';

const moods: ReviewMood[] = ['great','good','neutral','tired','stressed'];
const moodLabels: Record<ReviewMood,string> = { great:'ممتاز', good:'جيد', neutral:'عادي', tired:'متعب', stressed:'متوتر' };
export function DailyReviewPanel() {
  const saveReview = useProductivityStore((state) => state.saveReview);
  const reviews = useProductivityStore((state) => state.reviews);
  const [mood, setMood] = useState<ReviewMood>('good');
  const [wins, setWins] = useState('');
  const [blockers, setBlockers] = useState('');
  const [tomorrowFocus, setTomorrowFocus] = useState('');
  return <section className="pro-card suite-card"><div className="section-title"><div><p className="eyebrow">مراجعة اليوم</p><h2>إغلاق الحلقة</h2></div></div><div className="mood-tabs">{moods.map((item)=><button className={mood===item?'active':''} onClick={()=>setMood(item)} key={item}>{moodLabels[item]}</button>)}</div><textarea className="input review-area" placeholder="إنجازات اليوم" value={wins} onChange={(e)=>setWins(e.target.value)}/><textarea className="input review-area" placeholder="العوائق" value={blockers} onChange={(e)=>setBlockers(e.target.value)}/><textarea className="input review-area" placeholder="تركيز الغد" value={tomorrowFocus} onChange={(e)=>setTomorrowFocus(e.target.value)}/><button className="primary-btn" onClick={()=>saveReview({mood,wins,blockers,tomorrowFocus,score: mood==='great'?95:mood==='good'?82:mood==='neutral'?65:mood==='tired'?48:38})}>حفظ المراجعة</button>{reviews[0] && <p className="muted">آخر نتيجة مراجعة: {reviews[0].score}%</p>}</section>;
}
