import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      navigate('/dashboard');
    } catch {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen bg-ink-900 flex items-center justify-center">
      <div className="bg-white rounded-lg p-8 w-full max-w-sm shadow-xl">
        <h1 className="font-serif text-2xl text-ink-900 mb-1">Cytrusst GRC</h1>
        <p className="text-sm text-ink-700 mb-6">Governance, Risk & Compliance</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-ink-700 mb-1 uppercase tracking-wider">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full border border-line-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-ink-700 mb-1 uppercase tracking-wider">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full border border-line-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
              required
            />
          </div>
          {error && <p className="text-risk-critical text-xs">{error}</p>}
          <button type="submit" className="w-full bg-amber-500 text-white py-2 rounded text-sm font-medium hover:bg-amber-600 transition-colors">
            Sign in
          </button>
          <p className="text-xs text-ink-700 text-center">
            Demo: admin@cytrusst.grc / admin123
          </p>
        </form>
      </div>
    </div>
  );
}
