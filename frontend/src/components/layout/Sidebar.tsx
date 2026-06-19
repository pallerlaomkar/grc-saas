import { NavLink } from 'react-router-dom';

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/assets', label: 'Assets' },
  { to: '/risks', label: 'Risk Register' },
  { to: '/controls', label: 'Control Library' },
  { to: '/issues', label: 'Issues' },
  { to: '/compliance', label: 'Compliance' },
  { to: '/gap-analysis', label: 'Gap Analysis' },
];

export default function Sidebar() {
  return (
    <aside className="w-56 bg-ink-900 text-white flex flex-col shrink-0">
      <div className="px-5 py-6 border-b border-white/10">
        <h1 className="font-serif text-lg font-bold tracking-tight">CYTRUSST</h1>
        <p className="text-xs text-white/50 mt-0.5 font-mono">GRC</p>
      </div>
      <nav className="flex-1 py-4">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              `block px-5 py-2.5 text-sm font-medium transition-colors ${
                isActive ? 'bg-white/10 text-amber-500 border-r-2 border-amber-500' : 'text-white/70 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-5 py-4 text-xs text-white/30 border-t border-white/10 font-mono">
        ISO/IEC 27001:2022
      </div>
    </aside>
  );
}
