import { useState } from 'react';
import { useFrameworks, useClauses, useTraceability } from '../hooks/useApi';
import PageShell from '../components/layout/PageShell';

export default function ComplianceExplorerPage() {
  const { data: frameworks } = useFrameworks();
  const frameworkId = frameworks?.[0]?.id;
  const { data: clauses } = useClauses(frameworkId || '');
  const [selectedClauseId, setSelectedClauseId] = useState('');
  const { data: trace } = useTraceability(selectedClauseId);

  return (
    <PageShell>
      <h1 className="font-serif text-xl text-ink-900 mb-6">Compliance Explorer</h1>

      {frameworks?.map((fw: any) => (
        <div key={fw.id} className="mb-6">
          <div className="bg-white rounded-lg border border-line-200 p-4">
            <h2 className="font-serif text-sm text-ink-900 mb-1">{fw.name} v{fw.version}</h2>
            <p className="text-xs text-ink-700 mb-3">{fw.description}</p>
            <p className="text-xs font-mono text-ink-700/60">{fw._count?.clauses ?? 0} clauses</p>
          </div>
        </div>
      ))}

      <div className="bg-white rounded-lg border border-line-200 p-4 mb-6">
        <h2 className="font-serif text-sm text-ink-900 mb-3">Annex A Clauses</h2>
        <div className="space-y-1 max-h-96 overflow-y-auto">
          {(clauses ?? []).map((c: any) => (
            <div
              key={c.id}
              onClick={() => setSelectedClauseId(c.id)}
              className={`flex items-center gap-3 px-3 py-2 rounded cursor-pointer text-sm transition-colors ${selectedClauseId === c.id ? 'bg-amber-500/10 border border-amber-500/30' : 'hover:bg-paper-100'}`}
            >
              <span className="font-mono text-xs text-ink-700/60 w-16">{c.clauseRef}</span>
              <span className="flex-1">{c.title}</span>
              <span className="text-xs font-mono text-ink-700/40">{c.theme}</span>
            </div>
          ))}
        </div>
      </div>

      {trace && (
        <div className="bg-white rounded-lg border border-line-200 p-4">
          <h2 className="font-serif text-sm text-ink-900 mb-3">
            Traceability: {trace.clauseRef} — {trace.title}
          </h2>
          <p className="text-sm text-ink-700 mb-4">{trace.objectiveText}</p>

          <h3 className="text-xs font-mono text-ink-700 uppercase tracking-wider mb-2">Linked Controls ({trace.controls?.length ?? 0})</h3>
          <div className="space-y-2">
            {(trace.controls ?? []).map((ctl: any) => (
              <div key={ctl.id} className="border border-line-200 rounded p-3 text-sm">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${ctl.implementationStatus === 'IMPLEMENTED' ? 'bg-risk-low/20' : 'bg-risk-medium/20'}`}>{ctl.implementationStatus}</span>
                  <span className="text-xs text-ink-700/60">{ctl.applicability}</span>
                </div>
                {(ctl.riskLinks ?? []).length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs font-mono text-ink-700/60 mb-1">Linked Risks:</p>
                    {ctl.riskLinks.map((rl: any) => (
                      <div key={rl.id} className="text-xs text-ink-700 pl-2 border-l-2 border-line-200 mb-0.5">
                        {rl.risk?.riskCode} — {rl.risk?.title} ({rl.justification?.slice(0, 60)})
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </PageShell>
  );
}
