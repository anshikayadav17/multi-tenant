import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SiloGauge from './SiloGauge';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-bg">
        <SiloGauge percent={65} height={56} segments={10} />
        <p className="text-sm text-ink-faint">Loading your workspace…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
