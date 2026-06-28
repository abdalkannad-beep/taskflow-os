import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import { useProductivityStore } from '../../store/productivityStore';
import { todayKey } from '../../utils/date';
const typeLabel: Record<string,string> = { routine:'روتين', focus:'تركيز', task:'مهمة', break:'استراحة', review:'مراجعة' };
export function Timeline3D() {
  const plannerBlocks = useProductivityStore((state) => state.plannerBlocks);
  const blocks = useMemo(() => plannerBlocks.filter((block) => block.date === todayKey(new Date())).sort((a,b)=>a.startTime.localeCompare(b.startTime)), [plannerBlocks]);
  return <section className="pro-card suite-card wide"><div className="section-title"><div><p className="eyebrow">الخط الزمني</p><h2>تدفق اليوم ثلاثي الأبعاد</h2></div></div><div className="timeline-3d">{blocks.length ? blocks.map((block, index)=><article className={`timeline-3d-card ${block.type}`} style={{'--i': index} as CSSProperties} key={block.id}><span>{block.startTime}</span><strong>{block.title}</strong><small>{block.endTime} · {typeLabel[block.type] || block.type}</small></article>) : <div className="empty-state">أنشئ خطة يومية لعرض الخط الزمني.</div>}</div></section>;
}
