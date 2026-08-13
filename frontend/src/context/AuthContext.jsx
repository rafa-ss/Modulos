import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadMe = useCallback(async () => {
    const token = localStorage.getItem('os_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      // Cache-buster: força o navegador a buscar do servidor sempre
      const { data } = await api.get('/auth/me', {
        params: { _t: Date.now() },
        headers: { 'Cache-Control': 'no-cache' },
      });
      setUser(data.user);
    } catch {
      localStorage.removeItem('os_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('os_token', data.token);
    setUser(data.user);
    return data.user;
  }

  async function loginModule(email, password, moduleKey) {
    const { data } = await api.post('/auth/login-module', { email, password, moduleKey });
    localStorage.setItem('os_token', data.token);
    localStorage.setItem('active_module', moduleKey);
    setUser(data.user);
    return { user: data.user, moduleAccess: data.moduleAccess };
  }

  function logout() {
    localStorage.removeItem('os_token');
    localStorage.removeItem('active_module');
    setUser(null);
    // O logout é comum a todos os módulos. Depois de sair, o usuário deve
    // retornar ao Portal principal, e não ao login específico do TI.OS.
    window.location.replace('/');
  }

  const hasRole = (...roles) => user && (user.platformRole === 'super_admin' || roles.includes(user.role));
  const isSuperAdmin = () => user?.platformRole === 'super_admin';
  const moduleAccess = (moduleKey) => user?.moduleAccess?.find((m) => m.moduleKey === moduleKey && m.active !== false);
  const hasModuleAccess = (moduleKey, permission) => {
    if (user?.platformRole === 'super_admin') return true;
    const access = moduleAccess(moduleKey);
    if (!access) return false;
    if (access.role === 'coordenador') return true;
    if (!permission) return true;
    return access.permissions?.includes(permission);
  };

  /**
   * Atualiza o usuário em memória imediatamente (sem ir ao backend).
   * Usado quando já temos a resposta nova vinda de uma ação (ex.: upload de avatar).
   */
  function updateUser(partial) {
    setUser((u) => (u ? { ...u, ...partial } : u));
  }

  return (
    <AuthContext.Provider value={{
      user, loading, login, loginModule, logout, hasRole, isSuperAdmin, moduleAccess, hasModuleAccess,
      reload: loadMe,
      updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
