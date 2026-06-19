import { useNavigate } from 'react-router-dom';

export default function Topbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <header className="h-12 bg-white border-b border-line-200 flex items-center justify-between px-6">
      <span className="text-sm text-ink-700 font-mono">ISO/IEC 27001:2022</span>
      <div className="flex items-center gap-3">
        <span className="text-sm text-ink-700">{user.fullName || 'User'}</span>
        <button onClick={handleLogout} className="text-xs text-ink-700 hover:text-amber-500 transition-colors">
          Logout
        </button>
      </div>
    </header>
  );
}
