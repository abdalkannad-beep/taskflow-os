import type { AnalyticsPoint } from '../../types/analytics';

export function ProductivityHeatmapPro({ points }: { points: AnalyticsPoint[] }) {
  return (
    <section className="panel">
      <div className="section-title"><h2>خريطة الإنتاجية</h2><span>نمط شبكي</span></div>
      <div className="heatmap-pro">
        {points.map((point) => {
          const level = point.score > 80 ? 4 : point.score > 60 ? 3 : point.score > 35 ? 2 : point.score > 0 ? 1 : 0;
          return <span key={point.date} data-level={level} title={`${point.date}: ${point.score}`} />;
        })}
      </div>
    </section>
  );
}
