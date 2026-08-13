import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/Loading';

export default function ProtectedModuleRoute({ children, moduleKey, permission, adminOnly = false, loginPath = '/' }) {
  const { user, loading, isSuperAdmin, hasModuleAccess } = useAuth();
  const loc = useLocation();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to={loginPath} state={{ from: loc }} replace />;
  if (adminOnly && !isSuperAdmin()) return <AccessDenied />;
  if (moduleKey && !hasModuleAccess(moduleKey, permission)) return <AccessDenied />;
  return children;
}

function AccessDenied() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
      <div className="max-w-lg rounded-3xl bg-white p-8 text-center shadow-2xl">
        <h1 className="text-2xl font-bold text-slate-900">Acesso negado</h1>
        <p className="mt-3 text-slate-600">Você não possui permissão para acessar esta área.</p>
        <a href="/" className="mt-6 inline-flex rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800">Voltar ao Portal</a>
      </div>
    </div>
  );
}
