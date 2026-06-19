import { useDashboard } from '../hooks/useApi';
import PageShell from '../components/layout/PageShell';
import RiskBadge from '../components/shared/RiskBadge';
import RiskHeatMap from '../components/risk/RiskHeatMap';

export default function DashboardPage() {
  const { data, isLoading } = useDashboard();

  if (isLoading) return <PageShell><div className="text-ink-700">Loading...</div></PageShell>;

  return (
    <PageShell>
      <h1 className="font-serif text-xl text-ink-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Open Risks" value={data?.openRisks ?? 0} />
        <StatCard label="Critical Risks" value={data?.criticalRisks ?? 0} accent />
        <StatCard label="Open Issues" value={data?.openIssues ?? 0} />
        <StatCard label="Controls Implemented" value={`${data?.controlsImplementedPct ?? 0}%`} />
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg border border-line-200 p-4">
          <h2 className="font-serif text-sm text-ink-900 mb-3">Risk Heat Map</h2>
          <RiskHeatMap data={data?.riskHeatMap ?? []} />
        </div>
        <div className="bg-white rounded-lg border border-line-200 p-4">
          <h2 className="font-serif text-sm text-ink-900 mb-3">SoA Implementation by Theme</h2>
          <SoaByTheme />
        </div>
      </div>

      <div className="bg-white rounded-lg border border-line-200 p-4">
        <h2 className="font-serif text-sm text-ink-900 mb-3">Recent Activity</h2>
        {data?.recentActivity?.length ? (
          <ul className="space-y-2">
            {data.recentActivity.map((a: any, i: number) => (
              <li key={i} className="text-sm text-ink-700 border-b border-line-200/60 pb-1.5">
                <span className="font-mono text-xs text-ink-700/60">{new Date(a.timestamp).toLocaleDateString()}</span>
                {' '}{a.description}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-700">No activity recorded yet.</p>
        )}
      </div>
    </PageShell>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div className="bg-white rounded-lg border border-line-200 p-4">
      <p className="text-xs font-mono text-ink-700 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-2xl font-mono font-medium ${accent ? 'text-risk-critical' : 'text-ink-900'}`}>{value}</p>
    </div>
  );
}

function SoaByTheme() {
  return (
    <div className="space-y-3">
      {['ORGANISATIONAL', 'PEOPLE', 'PHYSICAL', 'TECHNOLOGICAL'].map((t) => (
        <div key={t}>
          <div className="flex justify-between text-xs text-ink-700 mb-1">
            <span className="font-mono">{t}</span>
          </div>
          <div className="h-2 bg-paper-100 rounded-full overflow-hidden">
            <div className="h-full bg-ink-700 rounded-full" style={{ width: '60%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
