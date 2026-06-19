import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useRisks, useCreateRisk, useAssets, useThreats, useSuggestControls } from '../hooks/useApi';
import PageShell from '../components/layout/PageShell';
import DataTable from '../components/shared/DataTable';
import RiskBadge from '../components/shared/RiskBadge';

export default function RiskRegisterPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const assetIdFilter = params.get('assetId') || undefined;
  const { data } = useRisks(assetIdFilter ? { assetId: assetIdFilter } : undefined);
  const { data: assets } = useAssets();
  const { data: threats } = useThreats();
  const createRisk = useCreateRisk();
  const suggestControls = useSuggestControls();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', assetId: '', threatId: '' });
  const [scorePreview, setScorePreview] = useState<{ likelihood?: number; impact?: number }>({});
  const [suggestions, setSuggestions] = useState<any[]>([]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createRisk.mutateAsync(form);
    setShowForm(false);
    setForm({ title: '', assetId: '', threatId: '' });
    setScorePreview({});
    setSuggestions([]);
    if (res?.data?.id) navigate(`/risks/${res.data.id}`);
  };

  const handlePreview = () => {
    if (form.threatId) {
      suggestControls.mutate({ threatId: form.threatId, assetId: form.assetId }, {
        onSuccess: (data) => setSuggestions(data || []),
      });
    }
  };

  return (
    <PageShell>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-xl text-ink-900">Risk Register</h1>
        <button onClick={() => setShowForm(!showForm)} className="px-3 py-1.5 bg-amber-500 text-white text-sm rounded hover:bg-amber-600">
          {showForm ? 'Cancel' : 'New Risk'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-lg border border-line-200 p-4 mb-6 space-y-3">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-mono text-ink-700 mb-1">Title</label>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm" required />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-700 mb-1">Asset</label>
              <select value={form.assetId} onChange={e => setForm({ ...form, assetId: e.target.value })} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm" required>
                <option value="">Select asset...</option>
                {(assets?.items ?? []).map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-700 mb-1">Threat</label>
              <select value={form.threatId} onChange={e => { setForm({ ...form, threatId: e.target.value }); setTimeout(handlePreview, 100); }} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm" required>
                <option value="">Select threat...</option>
                {(threats ?? []).map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>

          {suggestions.length > 0 && (
            <div className="border border-amber-500/30 bg-amber-500/5 rounded p-3">
              <p className="text-xs font-mono text-ink-700 mb-2">Suggested controls ({suggestions.length}):</p>
              <div className="space-y-1">
                {suggestions.slice(0, 3).map((s: any, i: number) => (
                  <div key={i} className="text-xs text-ink-700 flex items-center gap-2">
                    <span className={`px-1.5 py-0.5 rounded font-mono ${s.confidence === 'HIGH' ? 'bg-risk-low text-white' : 'bg-risk-medium text-white'}`}>{s.confidence}</span>
                    <span className="font-mono">{s.clauseRef}</span>
                    <span className="text-ink-700/60">{s.rationale.slice(0, 80)}...</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button type="submit" className="px-4 py-1.5 bg-ink-900 text-white text-sm rounded hover:bg-ink-700">Create Risk & Score</button>
        </form>
      )}

      <div className="bg-white rounded-lg border border-line-200">
        <DataTable
          columns={[
            { key: 'riskCode', header: 'ID', render: (r) => <span className="font-mono text-xs">{r.riskCode}</span> },
            { key: 'title', header: 'Title' },
            { key: 'asset', header: 'Asset', render: (r) => r.asset?.name ?? '' },
            { key: 'threat', header: 'Threat', render: (r) => r.threat?.name ?? '' },
            { key: 'inherentLevel', header: 'Score', render: (r) => <RiskBadge label={r.inherentLevel} /> },
            { key: 'status', header: 'Status', render: (r) => <span className="text-xs font-mono">{r.status}</span> },
            { key: 'nextReviewDate', header: 'Next Review', render: (r) => r.nextReviewDate ? new Date(r.nextReviewDate).toLocaleDateString() : '-' },
          ]}
          data={data?.items ?? []}
          onRowClick={(r) => navigate(`/risks/${r.id}`)}
        />
      </div>
    </PageShell>
  );
}
