const colors: Record<string, string> = {
  CRITICAL: 'bg-risk-critical text-white',
  HIGH: 'bg-risk-high text-white',
  MEDIUM: 'bg-risk-medium text-white',
  LOW: 'bg-risk-low text-white',
};

export default function RiskBadge({ label }: { label: string }) {
  return (
    <span className={`inline-block px-2 py-0.5 text-xs font-mono font-medium rounded ${colors[label] || 'bg-paper-100 text-ink-700'}`}>
      {label}
    </span>
  );
}
