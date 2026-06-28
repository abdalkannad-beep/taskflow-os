import type { AnalyticsPoint } from '../../types/analytics';

export function AnalyticsTrendChart({ points }: { points: AnalyticsPoint[] }) {
  const max = Math.max(100, ...points.map((p) => p.score));
  return (
    <section className="panel">
      <div className="section-title"><h2>الاتجاه</h2><span>{points.length} يوم</span></div>
      <div className="bar-chart">
        {points.map((point) => <div key={point.date} className="bar-wrap" title={`${point.date}: ${point.score}`}><span style={{ height: `${(point.score / max) * 100}%` }} /></div>)}
      </div>
    </section>
  );
}
