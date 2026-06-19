import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useIssue, useTransitionIssue } from '../hooks/useApi';
import PageShell from '../components/layout/PageShell';
import RiskBadge from '../components/shared/RiskBadge';
import DataTable from '../components/shared/DataTable';

const stateOrder = ['NEW', 'ANALYSE', 'RESPOND', 'REVIEW', 'CLOSED'];

export default function IssueDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: issue, isLoading } = useIssue(id!);
  const transition = useTransitionIssue();

  const [rootCause, setRootCause] = useState('');
  const [responseDecision, setResponseDecision] = useState('');
  const [targetState, setTargetState] = useState('');
  const [error, setError] = useState('');

  if (isLoading) return <PageShell><div className="text-ink-700">Loading...</div></PageShell>;
  if (!issue) return <PageShell><div className="text-ink-700">Issue not found</div></PageShell>;

  const currentIdx = stateOrder.indexOf(issue.state);
  const allowedTransitions = stateOrder.slice(currentIdx + 1, currentIdx + 2);

  const handleTransition = async () => {
    setError('');
    const payload: any = { toState: targetState };
    if (targetState === 'RESPOND') payload.rootCause = rootCause;
    if (targetState === 'REVIEW') payload.responseDecision = responseDecision;

    try {
      await transition.mutateAsync({ id, ...payload });
      setTargetState('');
      setRootCause('');
      setResponseDecision('');
    } catch (e: any) {
      setError(e.response?.data?.error || 'Transition failed');
    }
  };

  return (
    <PageShell>
      <button onClick={() => navigate('/issues')} className="text-xs text-ink-700 hover:text-amber-500 mb-4 block">&larr; Back to Issues</button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-xl text-ink-900">
            <span className="font-mono text-ink-700/60">{issue.issueCode}</span> {issue.title}
          </h1>
          <p className="text-sm text-ink-700 mt-1">{issue.description}</p>
        </div>
        <RiskBadge label={issue.issueRating} />
      </div>

      <div className="flex items-center gap-1 mb-6">
        {stateOrder.map((s, i) => (
          <div key={s} className="flex items-center">
            <div className={`px-3 py-1 text-xs rounded font-mono ${i <= currentIdx ? 'bg-ink-900 text-white' : 'bg-paper-100 text-ink-700/60'}`}>
              {s}
            </div>
            {i < stateOrder.length - 1 && <div className={`w-4 h-px mx-1 ${i < currentIdx ? 'bg-ink-900' : 'bg-line-200'}`} />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg border border-line-200 p-4">
          <h2 className="font-serif text-sm text-ink-900 mb-3">Details</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex"><dt className="w-28 text-ink-700/60 font-mono text-xs">Source</dt><dd>{issue.sourceType}</dd></div>
            <div className="flex"><dt className="w-28 text-ink-700/60 font-mono text-xs">Owner</dt><dd>{issue.owner?.fullName || 'Unassigned'}</dd></div>
            <div className="flex"><dt className="w-28 text-ink-700/60 font-mono text-xs">Due Date</dt><dd className={new Date(issue.dueDate) < new Date() && issue.state !== 'CLOSED' ? 'text-risk-critical font-mono text-xs' : ''}>{new Date(issue.dueDate).toLocaleDateString()}</dd></div>
            <div className="flex"><dt className="w-28 text-ink-700/60 font-mono text-xs">Decision</dt><dd>{issue.responseDecision || 'Pending'}</dd></div>
          </dl>
        </div>

        <div className="bg-white rounded-lg border border-line-200 p-4">
          <h2 className="font-serif text-sm text-ink-900 mb-3">Transition</h2>
          {issue.state !== 'CLOSED' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-ink-700 mb-1">Target State</label>
                <select value={targetState} onChange={e => setTargetState(e.target.value)} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm">
                  <option value="">Select...</option>
                  {allowedTransitions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {targetState === 'RESPOND' && (
                <div>
                  <label className="block text-xs font-mono text-ink-700 mb-1">Root Cause</label>
                  <textarea value={rootCause} onChange={e => setRootCause(e.target.value)} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm" rows={2} />
                </div>
              )}
              {targetState === 'REVIEW' && (
                <div>
                  <label className="block text-xs font-mono text-ink-700 mb-1">Decision</label>
                  <select value={responseDecision} onChange={e => setResponseDecision(e.target.value)} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm">
                    <option value="">Select...</option>
                    <option value="REMEDIATE">Remediate</option>
                    <option value="ACCEPT">Accept</option>
                  </select>
                </div>
              )}
              {error && <p className="text-risk-critical text-xs">{error}</p>}
              <button onClick={handleTransition} disabled={!targetState} className="px-4 py-1.5 bg-ink-900 text-white text-sm rounded hover:bg-ink-700 disabled:opacity-40">
                Transition
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-line-200 p-4 mb-6">
        <h2 className="font-serif text-sm text-ink-900 mb-3">Remediation Tasks</h2>
        <DataTable
          columns={[
            { key: 'title', header: 'Task' },
            { key: 'status', header: 'Status', render: (t: any) => <span className="text-xs font-mono">{t.status}</span> },
            { key: 'teamLabel', header: 'Team' },
            { key: 'targetDate', header: 'Target', render: (t: any) => t.targetDate ? new Date(t.targetDate).toLocaleDateString() : '-' },
          ]}
          data={issue.remediationTasks ?? []}
        />
      </div>
    </PageShell>
  );
}
