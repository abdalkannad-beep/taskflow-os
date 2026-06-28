import type { AnalyticsSummary } from '../../types/analytics';

const riskLabel: Record<string,string> = { low:'منخفض', medium:'متوسط', high:'مرتفع' };
export function AnalyticsScoreRing({ summary }: { summary: AnalyticsSummary }) {
  const value = summary.productivityScore;
  const deg = Math.round(value * 3.6);
  return (
    <section className="panel analytics-score-card">
      <div className="score-ring" style={{ background: `conic-gradient(rgba(86,211,255,.95) ${deg}deg, rgba(255,255,255,.12) 0deg)` }}>
        <div><strong>{value}</strong><span>/100</span></div>
      </div>
      <div>
        <h2>درجة الإنتاجية</h2>
        <p className="muted">الإنجاز {summary.completionRate}% · الاتجاه {summary.trend >= 0 ? '+' : ''}{summary.trend}</p>
        <div className={`risk-pill ${summary.riskLevel}`}>مخاطر {riskLabel[summary.riskLevel]}</div>
      </div>
    </section>
  );
}
