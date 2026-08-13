const AppError = require('../utils/AppError');

function isSuperAdmin(user) {
  return user?.platformRole === 'super_admin';
}

function getModuleAccess(user, moduleKey) {
  if (!user || !Array.isArray(user.moduleAccess)) return null;
  return user.moduleAccess.find((m) => m.moduleKey === moduleKey && m.active !== false) || null;
}

function hasModulePermission(user, moduleKey, permission) {
  if (isSuperAdmin(user)) return true;
  const access = getModuleAccess(user, moduleKey);
  if (!access) return false;
  if (access.role === 'coordenador') return true;
  if (!permission) return true;
  return Array.isArray(access.permissions) && access.permissions.includes(permission);
}

function requirePlatformAdmin(req, _res, next) {
  if (!req.user) return next(new AppError('Não autenticado', 401));
  if (!req.user.active) return next(new AppError('Conta inativa', 403));
  if (!isSuperAdmin(req.user)) return next(new AppError('Acesso negado — Você não possui permissão para acessar esta área.', 403));
  next();
}

function requireModuleAccess(moduleKey, permission) {
  return (req, _res, next) => {
    if (!req.user) return next(new AppError('Não autenticado', 401));
    if (!req.user.active) return next(new AppError('Conta inativa', 403));
    if (!hasModulePermission(req.user, moduleKey, permission)) {
      return next(new AppError('Acesso negado — Você não possui permissão para acessar esta área.', 403));
    }
    req.moduleAccess = isSuperAdmin(req.user) ? { role: 'super_admin', permissions: ['*'] } : getModuleAccess(req.user, moduleKey);
    next();
  };
}

module.exports = { isSuperAdmin, getModuleAccess, hasModulePermission, requirePlatformAdmin, requireModuleAccess };
