import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssets, useCreateAsset } from '../hooks/useApi';
import PageShell from '../components/layout/PageShell';
import DataTable from '../components/shared/DataTable';
import RiskBadge from '../components/shared/RiskBadge';

export default function AssetsPage() {
  const navigate = useNavigate();
  const { data } = useAssets();
  const createAsset = useCreateAsset();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', category: '', criticality: 'MEDIUM', dataClassification: 'INTERNAL' });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createAsset.mutateAsync(form);
    setShowForm(false);
    setForm({ name: '', category: '', criticality: 'MEDIUM', dataClassification: 'INTERNAL' });
  };

  return (
    <PageShell>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-xl text-ink-900">Assets</h1>
        <button onClick={() => setShowForm(!showForm)} className="px-3 py-1.5 bg-amber-500 text-white text-sm rounded hover:bg-amber-600">
          {showForm ? 'Cancel' : 'New Asset'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-lg border border-line-200 p-4 mb-6 space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-ink-700 mb-1">Name</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm" required />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-700 mb-1">Category</label>
              <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm" required />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-700 mb-1">Criticality</label>
              <select value={form.criticality} onChange={e => setForm({ ...form, criticality: e.target.value })} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm">
                <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="CRITICAL">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-700 mb-1">Data Classification</label>
              <select value={form.dataClassification} onChange={e => setForm({ ...form, dataClassification: e.target.value })} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm">
                <option value="PUBLIC">Public</option><option value="INTERNAL">Internal</option><option value="CONFIDENTIAL">Confidential</option><option value="CUSTOMER_PERSONAL_DATA">Customer Personal Data</option><option value="REGULATED">Regulated</option>
              </select>
            </div>
          </div>
          <button type="submit" className="px-4 py-1.5 bg-ink-900 text-white text-sm rounded hover:bg-ink-700">Create Asset</button>
        </form>
      )}

      <div className="bg-white rounded-lg border border-line-200">
        <DataTable
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'category', header: 'Category' },
            { key: 'criticality', header: 'Criticality', render: (a) => <RiskBadge label={a.criticality} /> },
            { key: 'dataClassification', header: 'Data Class' },
          ]}
          data={data?.items ?? []}
          onRowClick={(a) => navigate(`/risks?assetId=${a.id}`)}
        />
      </div>
    </PageShell>
  );
}
