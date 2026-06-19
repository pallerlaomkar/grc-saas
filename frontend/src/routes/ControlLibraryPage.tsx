import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useControls, useSoaSummary } from '../hooks/useApi';
import PageShell from '../components/layout/PageShell';
import DataTable from '../components/shared/DataTable';

export default function ControlLibraryPage() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState('');
  const { data } = useControls({ theme });
  const { data: soa } = useSoaSummary();

  return (
    <PageShell>
      <h1 className="font-serif text-xl text-ink-900 mb-6">Control Library</h1>

      {soa && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          {soa.themes?.map((t: any) => (
            <div key={t.theme} className="bg-white rounded-lg border border-line-200 p-3">
              <p className="text-xs font-mono text-ink-700 uppercase tracking-wider mb-1">{t.theme}</p>
              <p className="text-lg font-mono font-medium text-ink-900">{t.implemented}/{t.applicable}</p>
              <p className="text-xs text-ink-700">{t.pctImplemented}% implemented</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2 mb-4">
        {['', 'ORGANISATIONAL', 'PEOPLE', 'PHYSICAL', 'TECHNOLOGICAL'].map(t => (
          <button
            key={t}
            onClick={() => setTheme(t)}
            className={`px-3 py-1 text-xs rounded border ${theme === t ? 'bg-ink-900 text-white border-ink-900' : 'bg-white text-ink-700 border-line-200 hover:bg-paper-100'}`}
          >
            {t || 'All'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-line-200">
        <DataTable
          columns={[
            { key: 'clause', header: 'Ref', render: (c: any) => <span className="font-mono text-xs">{c.clause?.clauseRef}</span> },
            { key: 'clause', header: 'Title', render: (c: any) => c.clause?.title ?? '' },
            { key: 'applicability', header: 'Applicable', render: (c: any) => <span className="text-xs font-mono">{c.applicability}</span> },
            { key: 'implementationStatus', header: 'Status', render: (c: any) => <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${c.implementationStatus === 'IMPLEMENTED' ? 'bg-risk-low/20 text-risk-low' : 'bg-risk-medium/20 text-risk-medium'}`}>{c.implementationStatus}</span> },
            { key: 'lastTestedAt', header: 'Last Tested', render: (c: any) => c.lastTestedAt ? new Date(c.lastTestedAt).toLocaleDateString() : '-' },
          ]}
          data={data?.items ?? []}
          onRowClick={(c) => navigate(`/controls/${c.id}`)}
        />
      </div>
    </PageShell>
  );
}
