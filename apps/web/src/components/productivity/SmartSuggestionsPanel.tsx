import { BrainCircuit } from 'lucide-react';
import { buildProductivitySuggestions } from '../../engines/productivitySuiteEngine';
import { useTaskStore } from '../../store/taskStore';

const categoryLabel: Record<string,string> = { priority:'الأولوية', schedule:'الجدولة', focus:'التركيز', health:'الصحة' };
export function SmartSuggestionsPanel() {
  const tasks = useTaskStore((state) => state.tasks);
  const suggestions = buildProductivitySuggestions(tasks);
  return <section className="pro-card suite-card"><div className="section-title"><div><p className="eyebrow">اقتراحات ذكية</p><h2>أفضل خطوة تالية</h2></div><BrainCircuit/></div><div className="suggestion-list">{suggestions.map((suggestion)=><article className="suggestion-card" key={suggestion.id}><strong>{suggestion.title}</strong><p>{suggestion.description}</p><div className="tag-row"><span className="tag">{categoryLabel[suggestion.category] || suggestion.category}</span><span className="tag">ثقة {suggestion.confidence}%</span></div><button className="btn">{suggestion.actionLabel}</button></article>)}</div></section>;
}
