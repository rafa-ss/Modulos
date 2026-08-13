import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import ProtectedModuleRoute from './routes/ProtectedModuleRoute';
import AppLayout from './layouts/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Equipment from './pages/Equipment';
import Laboratories from './pages/Laboratories';
import LaboratoryDetail from './pages/LaboratoryDetail';
import Chat from './pages/Chat';
import Profile from './pages/Profile';
import EquipmentDetail from './pages/EquipmentDetail';
import Schools from './pages/Schools';
import Users from './pages/Users';
import Reports from './pages/Reports';
import ModulePortal from './pages/ModulePortal';
import EducationLogin from './pages/EducationLogin';
import EducationDashboard from './pages/EducationDashboard';
import CentralAdminLogin from './pages/CentralAdminLogin';
import CentralAdmin from './pages/CentralAdmin';

function LegacyTiosRedirect() {
  const location = useLocation();
  return <Navigate to={`/tios${location.pathname}${location.search || ''}`} replace />;
}

function TiosRoutes() {
  return (
    <Route
      path="/tios"
      element={
        <ProtectedRoute>
          <AppLayout />
        </ProtectedRoute>
      }
    >
      <Route index element={<Dashboard />} />
      <Route path="ordens" element={<Orders />} />
      <Route path="ordens/:id" element={<OrderDetail />} />
      <Route path="equipamentos" element={<ProtectedRoute roles={['admin','tecnico']}><Equipment /></ProtectedRoute>} />
      <Route path="laboratorios" element={<ProtectedRoute roles={['admin','tecnico']}><Laboratories /></ProtectedRoute>} />
      <Route path="laboratorios/:id" element={<ProtectedRoute roles={['admin','tecnico']}><LaboratoryDetail /></ProtectedRoute>} />
      <Route path="kits" element={<Navigate to="/tios/equipamentos" replace />} />
      <Route path="equipamentos/:id" element={<ProtectedRoute roles={['admin','tecnico']}><EquipmentDetail /></ProtectedRoute>} />
      <Route path="escolas" element={<Schools />} />
      <Route path="chat" element={<Chat />} />
      <Route path="perfil" element={<Profile />} />
      <Route path="relatorios" element={<ProtectedRoute roles={['admin','tecnico']}><Reports /></ProtectedRoute>} />
      <Route path="usuarios" element={<ProtectedRoute roles={['admin']}><Users /></ProtectedRoute>} />
    </Route>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Nova entrada principal: Portal de Módulos. */}
      <Route path="/" element={<ModulePortal />} />

      {/* Login atual do TI.OS mantido visualmente igual. */}
      <Route path="/login" element={<Login />} />

      {TiosRoutes()}

      {/* Redirecionamentos de compatibilidade para links antigos do TI.OS. */}
      <Route path="/ordens/*" element={<LegacyTiosRedirect />} />
      <Route path="/equipamentos/*" element={<LegacyTiosRedirect />} />
      <Route path="/laboratorios/*" element={<LegacyTiosRedirect />} />
      <Route path="/kits" element={<Navigate to="/tios/equipamentos" replace />} />
      <Route path="/escolas" element={<LegacyTiosRedirect />} />
      <Route path="/chat" element={<LegacyTiosRedirect />} />
      <Route path="/perfil" element={<LegacyTiosRedirect />} />
      <Route path="/relatorios" element={<LegacyTiosRedirect />} />
      <Route path="/usuarios" element={<LegacyTiosRedirect />} />

      <Route path="/educacional/login" element={<EducationLogin />} />
      <Route path="/educacional" element={<ProtectedModuleRoute moduleKey="education_analytics" permission="education.dashboard.view" loginPath="/educacional/login"><EducationDashboard /></ProtectedModuleRoute>} />

      <Route path="/admin/login" element={<CentralAdminLogin />} />
      <Route path="/admin" element={<ProtectedModuleRoute adminOnly loginPath="/admin/login"><CentralAdmin /></ProtectedModuleRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
