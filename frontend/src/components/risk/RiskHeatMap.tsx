interface HeatMapEntry {
  likelihood: number;
  impact: number;
  _count: number;
}

export default function RiskHeatMap({ data }: { data: HeatMapEntry[] }) {
  const levels = [1, 2, 3, 4, 5];

  const getCount = (l: number, i: number) => {
    const entry = data.find(d => d.likelihood === l && d.impact === i);
    return entry?._count ?? 0;
  };

  const cellColor = (count: number) => {
    if (count === 0) return 'bg-paper-100';
    if (count <= 1) return 'bg-risk-low/20';
    if (count <= 3) return 'bg-risk-medium/30';
    if (count <= 5) return 'bg-risk-high/40';
    return 'bg-risk-critical/50';
  };

  return (
    <div className="inline-block">
      <div className="grid grid-cols-6 gap-1">
        <div className="text-xs font-mono text-ink-700/60 self-end pb-1">L\I</div>
        {levels.map(i => (
          <div key={i} className="text-xs font-mono text-ink-700/60 text-center pb-1">{i}</div>
        ))}
        {levels.map(l => (
          <>
            <div key={`l-${l}`} className="text-xs font-mono text-ink-700/60 flex items-center">{l}</div>
            {levels.map(i => {
              const count = getCount(l, i);
              return (
                <div
                  key={`${l}-${i}`}
                  className={`aspect-square rounded flex items-center justify-center text-xs font-mono ${cellColor(count)} border border-line-200`}
                >
                  {count > 0 ? count : ''}
                </div>
              );
            })}
          </>
        ))}
      </div>
    </div>
  );
}
