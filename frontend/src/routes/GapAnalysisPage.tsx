import { useFrameworks, useGapAnalysis } from '../hooks/useApi';
import PageShell from '../components/layout/PageShell';

export default function GapAnalysisPage() {
  const { data: frameworks } = useFrameworks();
  const frameworkId = frameworks?.[0]?.id;
  const { data: gap } = useGapAnalysis(frameworkId || '');

  return (
    <PageShell>
      <h1 className="font-serif text-xl text-ink-900 mb-6">Gap Analysis</h1>

      <div className="bg-white rounded-lg border border-line-200 p-4 mb-6">
        <p className="text-sm text-ink-700">
          Applicable controls not yet fully implemented: <span className="font-mono font-medium text-ink-900">{gap?.totalGaps ?? 0}</span>
        </p>
      </div>

      <div className="space-y-3">
        {(gap?.gaps ?? []).map((g: any) => (
          <div key={g.clauseRef} className="bg-white rounded-lg border border-line-200 p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs text-ink-700/60">{g.clauseRef}</span>
              <span className="font-medium text-sm text-ink-900">{g.title}</span>
              <span className="text-xs font-mono text-ink-700/40 ml-auto">{g.theme}</span>
            </div>
            {(g.linkedRisks ?? []).length > 0 && (
              <div className="mt-2">
                <p className="text-xs font-mono text-ink-700/60 mb-1">Linked Risks:</p>
                <div className="flex flex-wrap gap-2">
                  {g.linkedRisks.map((r: any) => (
                    <span key={r.riskId} className="text-xs font-mono bg-risk-high/10 text-risk-high px-2 py-0.5 rounded">
                      {r.riskCode}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
        {gap?.gaps?.length === 0 && (
          <div className="bg-white rounded-lg border border-line-200 p-8 text-center text-sm text-ink-700">
            All applicable controls are implemented. No gaps found.
          </div>
        )}
      </div>
    </PageShell>
  );
}
