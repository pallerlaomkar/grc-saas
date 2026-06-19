import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './routes/LoginPage';
import DashboardPage from './routes/DashboardPage';
import AssetsPage from './routes/AssetsPage';
import RiskRegisterPage from './routes/RiskRegisterPage';
import RiskDetailPage from './routes/RiskDetailPage';
import ControlLibraryPage from './routes/ControlLibraryPage';
import ControlDetailPage from './routes/ControlDetailPage';
import IssueBoardPage from './routes/IssueBoardPage';
import IssueDetailPage from './routes/IssueDetailPage';
import ComplianceExplorerPage from './routes/ComplianceExplorerPage';
import GapAnalysisPage from './routes/GapAnalysisPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('accessToken');
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/assets" element={<ProtectedRoute><AssetsPage /></ProtectedRoute>} />
        <Route path="/risks" element={<ProtectedRoute><RiskRegisterPage /></ProtectedRoute>} />
        <Route path="/risks/:id" element={<ProtectedRoute><RiskDetailPage /></ProtectedRoute>} />
        <Route path="/controls" element={<ProtectedRoute><ControlLibraryPage /></ProtectedRoute>} />
        <Route path="/controls/:id" element={<ProtectedRoute><ControlDetailPage /></ProtectedRoute>} />
        <Route path="/issues" element={<ProtectedRoute><IssueBoardPage /></ProtectedRoute>} />
        <Route path="/issues/:id" element={<ProtectedRoute><IssueDetailPage /></ProtectedRoute>} />
        <Route path="/compliance" element={<ProtectedRoute><ComplianceExplorerPage /></ProtectedRoute>} />
        <Route path="/gap-analysis" element={<ProtectedRoute><GapAnalysisPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
