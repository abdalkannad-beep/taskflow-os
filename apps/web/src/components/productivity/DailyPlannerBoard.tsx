import { CalendarClock, Lock, Sparkles, Trash2 } from 'lucide-react';
import { buildSmartDailyPlan } from '../../engines/productivitySuiteEngine';
import { useProductivityStore } from '../../store/productivityStore';
import { useTaskStore } from '../../store/taskStore';
import { todayKey } from '../../utils/date';

const typeLabel: Record<string,string> = { routine:'روتين', focus:'تركيز', task:'مهمة', break:'استراحة', review:'مراجعة' };
const energyLabel: Record<string,string> = { low:'منخفضة', medium:'متوسطة', high:'عالية' };
export function DailyPlannerBoard() {
  const tasks = useTaskStore((state) => state.tasks);
  const blocks = useProductivityStore((state) => state.plannerBlocks);
  const setPlannerBlocks = useProductivityStore((state) => state.setPlannerBlocks);
  const removePlannerBlock = useProductivityStore((state) => state.removePlannerBlock);
  const today = todayKey(new Date());
  const todayBlocks = blocks.filter((block) => block.date === today).sort((a, b) => a.startTime.localeCompare(b.startTime));
  const buildPlan = () => setPlannerBlocks([...blocks.filter((block) => block.date !== today), ...buildSmartDailyPlan(tasks, today)]);
  return <section className="pro-card suite-card"><div className="section-title"><div><p className="eyebrow">المخطط اليومي</p><h2>مربعات يوم ذكية</h2></div><button className="primary-btn" onClick={buildPlan}><Sparkles size={16}/> بناء الخطة</button></div><div className="timeline-list">{todayBlocks.length ? todayBlocks.map((block) => <article className={`planner-block ${block.type}`} key={block.id}><div className="time"><CalendarClock size={16}/><span>{block.startTime}</span><small>{block.endTime}</small></div><div><strong>{block.title}</strong><p>{block.description || 'فترة إنتاجية مركزة'}</p><div className="tag-row"><span className="tag">{typeLabel[block.type] || block.type}</span><span className="tag">طاقة {energyLabel[block.energy] || block.energy}</span>{block.locked && <span className="tag"><Lock size={12}/> ثابت</span>}</div></div><button className="icon-btn" onClick={() => removePlannerBlock(block.id)}><Trash2/></button></article>) : <div className="empty-state">ابنِ خطة ذكية من مهامك الحالية.</div>}</div></section>;
}
