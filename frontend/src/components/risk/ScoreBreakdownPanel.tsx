export default function ScoreBreakdownPanel({ scoringRationale }: { scoringRationale: string }) {
  const parts = scoringRationale.split('|').map(s => s.trim());
  return (
    <div className="bg-paper-100 rounded p-3 border border-line-200">
      <p className="text-xs font-mono text-ink-700 mb-2 uppercase tracking-wider">Score Breakdown</p>
      {parts.map((p, i) => (
        <div key={i} className="text-xs text-ink-700 py-0.5 border-l-2 border-amber-500/50 pl-2 mb-1">
          {p}
        </div>
      ))}
    </div>
  );
}
