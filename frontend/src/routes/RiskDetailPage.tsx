import { useParams, useNavigate } from 'react-router-dom';
import { useRisk, useReassessRisk } from '../hooks/useApi';
import PageShell from '../components/layout/PageShell';
import RiskBadge from '../components/shared/RiskBadge';
import ScoreBreakdownPanel from '../components/risk/ScoreBreakdownPanel';
import DataTable from '../components/shared/DataTable';

export default function RiskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: risk, isLoading } = useRisk(id!);
  const reassess = useReassessRisk();

  if (isLoading) return <PageShell><div className="text-ink-700">Loading...</div></PageShell>;
  if (!risk) return <PageShell><div className="text-ink-700">Risk not found</div></PageShell>;

  return (
    <PageShell>
      <button onClick={() => navigate('/risks')} className="text-xs text-ink-700 hover:text-amber-500 mb-4 block">&larr; Back to Register</button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-xl text-ink-900">
            <span className="font-mono text-ink-700/60">{risk.riskCode}</span> {risk.title}
          </h1>
          <p className="text-sm text-ink-700 mt-1">
            Asset: <span className="font-medium">{risk.asset?.name}</span> &middot;
            Threat: <span className="font-medium">{risk.threat?.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <RiskBadge label={risk.inherentLevel} />
          <button onClick={() => reassess.mutate(id!)} className="px-3 py-1.5 text-xs border border-line-200 rounded hover:bg-paper-100">
            Reassess
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg border border-line-200 p-4">
          <h2 className="font-serif text-sm text-ink-900 mb-3">Inherent Risk Score</h2>
          <p className="text-3xl font-mono font-medium text-ink-900 mb-2">{risk.inherentScore}</p>
          <p className="text-sm text-ink-700">Likelihood: {risk.likelihood}/5 &middot; Impact: {risk.impact}/5</p>
          <div className="mt-3">
            <ScoreBreakdownPanel scoringRationale={risk.scoringRationale} />
          </div>
        </div>
        <div className="bg-white rounded-lg border border-line-200 p-4">
          <h2 className="font-serif text-sm text-ink-900 mb-3">Details</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex"><dt className="w-28 text-ink-700/60 font-mono text-xs">Status</dt><dd>{risk.status}</dd></div>
            <div className="flex"><dt className="w-28 text-ink-700/60 font-mono text-xs">Treatment</dt><dd>{risk.treatmentOption || 'Not set'}</dd></div>
            <div className="flex"><dt className="w-28 text-ink-700/60 font-mono text-xs">Owner</dt><dd>{risk.riskOwner?.fullName || 'Unassigned'}</dd></div>
            <div className="flex"><dt className="w-28 text-ink-700/60 font-mono text-xs">Identified</dt><dd>{new Date(risk.dateIdentified).toLocaleDateString()}</dd></div>
            <div className="flex"><dt className="w-28 text-ink-700/60 font-mono text-xs">Next Review</dt><dd>{risk.nextReviewDate ? new Date(risk.nextReviewDate).toLocaleDateString() : 'Not set'}</dd></div>
          </dl>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-line-200 p-4 mb-6">
        <h2 className="font-serif text-sm text-ink-900 mb-3">Assessment History</h2>
        <DataTable
          columns={[
            { key: 'assessedAt', header: 'Date', render: (a: any) => new Date(a.assessedAt).toLocaleDateString() },
            { key: 'likelihood', header: 'L' },
            { key: 'impact', header: 'I' },
            { key: 'score', header: 'Score' },
            { key: 'assessedBy', header: 'By', render: (a: any) => a.assessedBy?.fullName ?? '' },
          ]}
          data={risk.assessments ?? []}
        />
      </div>

      <div className="bg-white rounded-lg border border-line-200 p-4 mb-6">
        <h2 className="font-serif text-sm text-ink-900 mb-3">Linked Controls</h2>
        <DataTable
          columns={[
            { key: 'clauseRef', header: 'Clause', render: (l: any) => l.control?.clause?.clauseRef ?? '' },
            { key: 'justification', header: 'Justification' },
            { key: 'source', header: 'Source' },
            { key: 'confidence', header: 'Confidence' },
          ]}
          data={risk.controlLinks ?? []}
        />
      </div>
    </PageShell>
  );
}
