import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useControl, useControlTest } from '../hooks/useApi';
import PageShell from '../components/layout/PageShell';
import DataTable from '../components/shared/DataTable';

export default function ControlDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: control, isLoading } = useControl(id!);
  const recordTest = useControlTest();

  const [testResult, setTestResult] = useState('');
  const [testNotes, setTestNotes] = useState('');

  if (isLoading) return <PageShell><div className="text-ink-700">Loading...</div></PageShell>;
  if (!control) return <PageShell><div className="text-ink-700">Control not found</div></PageShell>;

  const handleRecordTest = async () => {
    if (!testResult) return;
    await recordTest.mutateAsync({ id, result: testResult, notes: testNotes });
    setTestResult('');
    setTestNotes('');
  };

  return (
    <PageShell>
      <button onClick={() => navigate('/controls')} className="text-xs text-ink-700 hover:text-amber-500 mb-4 block">&larr; Back to Controls</button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-xl text-ink-900">
            <span className="font-mono text-ink-700/60">{control.clause?.clauseRef}</span> {control.clause?.title}
          </h1>
          <p className="text-sm text-ink-700 mt-1">{control.clause?.objectiveText}</p>
        </div>
        <span className={`text-xs font-mono px-2 py-1 rounded border ${control.implementationStatus === 'IMPLEMENTED' ? 'bg-risk-low/10 border-risk-low text-risk-low' : 'bg-risk-medium/10 border-risk-medium text-risk-medium'}`}>
          {control.implementationStatus}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg border border-line-200 p-4">
          <h2 className="font-serif text-sm text-ink-900 mb-3">Details</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex"><dt className="w-32 text-ink-700/60 font-mono text-xs">Applicability</dt><dd>{control.applicability}</dd></div>
            {control.applicabilityJustification && <div className="flex"><dt className="w-32 text-ink-700/60 font-mono text-xs">Justification</dt><dd className="text-ink-700/80">{control.applicabilityJustification}</dd></div>}
            <div className="flex"><dt className="w-32 text-ink-700/60 font-mono text-xs">Owner</dt><dd>{control.controlOwner?.fullName || 'Unassigned'}</dd></div>
            <div className="flex"><dt className="w-32 text-ink-700/60 font-mono text-xs">Last Tested</dt><dd>{control.lastTestedAt ? new Date(control.lastTestedAt).toLocaleDateString() : 'Never'}</dd></div>
            <div className="flex"><dt className="w-32 text-ink-700/60 font-mono text-xs">Next Test Due</dt><dd>{control.nextTestDue ? new Date(control.nextTestDue).toLocaleDateString() : '-'}</dd></div>
          </dl>
        </div>

        <div className="bg-white rounded-lg border border-line-200 p-4">
          <h2 className="font-serif text-sm text-ink-900 mb-3">Record Test</h2>
          <div className="space-y-3">
            <select value={testResult} onChange={e => setTestResult(e.target.value)} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm">
              <option value="">Select result...</option>
              <option value="EFFECTIVE">Effective</option>
              <option value="PARTIALLY_EFFECTIVE">Partially Effective</option>
              <option value="INEFFECTIVE">Ineffective</option>
            </select>
            <textarea value={testNotes} onChange={e => setTestNotes(e.target.value)} placeholder="Notes..." className="w-full border border-line-200 rounded px-3 py-1.5 text-sm" rows={2} />
            <button onClick={handleRecordTest} disabled={!testResult} className="px-4 py-1.5 bg-ink-900 text-white text-sm rounded hover:bg-ink-700 disabled:opacity-40">
              Record Test
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-line-200 p-4 mb-6">
        <h2 className="font-serif text-sm text-ink-900 mb-3">Test History</h2>
        <DataTable
          columns={[
            { key: 'testedAt', header: 'Date', render: (t: any) => new Date(t.testedAt).toLocaleDateString() },
            { key: 'result', header: 'Result' },
            { key: 'testedBy', header: 'By', render: (t: any) => t.testedBy?.fullName ?? '' },
            { key: 'notes', header: 'Notes' },
          ]}
          data={control.tests ?? []}
        />
      </div>

      <div className="bg-white rounded-lg border border-line-200 p-4">
        <h2 className="font-serif text-sm text-ink-900 mb-3">Linked Risks</h2>
        <DataTable
          columns={[
            { key: 'risk', header: 'Risk', render: (l: any) => l.risk?.riskCode ?? '' },
            { key: 'risk', header: 'Title', render: (l: any) => l.risk?.title ?? '' },
            { key: 'justification', header: 'Justification' },
          ]}
          data={control.riskLinks ?? []}
        />
      </div>
    </PageShell>
  );
}
