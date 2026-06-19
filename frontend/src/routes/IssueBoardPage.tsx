import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIssues, useCreateIssue } from '../hooks/useApi';
import PageShell from '../components/layout/PageShell';
import RiskBadge from '../components/shared/RiskBadge';

const states = ['NEW', 'ANALYSE', 'RESPOND', 'REVIEW', 'CLOSED'];

export default function IssueBoardPage() {
  const navigate = useNavigate();
  const { data } = useIssues();
  const createIssue = useCreateIssue();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', issueRating: 'MEDIUM' });

  const grouped: Record<string, any[]> = { NEW: [], ANALYSE: [], RESPOND: [], REVIEW: [], CLOSED: [] };
  (data?.items ?? []).forEach((i: any) => { if (grouped[i.state]) grouped[i.state].push(i); });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createIssue.mutateAsync(form);
    setShowForm(false);
    setForm({ title: '', description: '', issueRating: 'MEDIUM' });
  };

  return (
    <PageShell>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-xl text-ink-900">Issues</h1>
        <button onClick={() => setShowForm(!showForm)} className="px-3 py-1.5 bg-amber-500 text-white text-sm rounded hover:bg-amber-600">
          {showForm ? 'Cancel' : 'New Issue'}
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
              <label className="block text-xs font-mono text-ink-700 mb-1">Description</label>
              <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-700 mb-1">Rating</label>
              <select value={form.issueRating} onChange={e => setForm({ ...form, issueRating: e.target.value })} className="w-full border border-line-200 rounded px-3 py-1.5 text-sm">
                <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="CRITICAL">Critical</option>
              </select>
            </div>
          </div>
          <button type="submit" className="px-4 py-1.5 bg-ink-900 text-white text-sm rounded hover:bg-ink-700">Create Issue</button>
        </form>
      )}

      <div className="grid grid-cols-5 gap-3" style={{ minHeight: '60vh' }}>
        {states.map(s => (
          <div key={s} className="bg-paper-100 rounded-lg border border-line-200 p-2">
            <h3 className="text-xs font-mono text-ink-700 uppercase tracking-wider mb-2 px-1">{s} ({grouped[s]?.length || 0})</h3>
            <div className="space-y-2">
              {(grouped[s] ?? []).map((issue: any) => (
                <div
                  key={issue.id}
                  onClick={() => navigate(`/issues/${issue.id}`)}
                  className="bg-white rounded border border-line-200 p-2 cursor-pointer hover:border-amber-500/50 transition-colors"
                >
                  <div className="flex items-center gap-1 mb-1">
                    <RiskBadge label={issue.issueRating} />
                    <span className="text-xs font-mono text-ink-700/60">{issue.issueCode}</span>
                  </div>
                  <p className="text-xs text-ink-900 line-clamp-2">{issue.title}</p>
                  {issue.dueDate && new Date(issue.dueDate) < new Date() && issue.state !== 'CLOSED' && (
                    <p className="text-xs text-risk-critical mt-1 font-mono">OVERDUE</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
