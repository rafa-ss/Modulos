const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');
const AppError = require('../utils/AppError');
const { isSuperAdmin, getModuleAccess } = require('../middlewares/moduleAccess');

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const data = await authService.login(email, password);
  res.json({ success: true, ...data });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

exports.loginModule = asyncHandler(async (req, res) => {
  const { email, password, moduleKey } = req.body;
  if (!moduleKey) throw new AppError('Informe o módulo de acesso', 400);

  const data = await authService.login(email, password);
  const user = data.user;

  if (moduleKey === 'platform_admin') {
    if (!isSuperAdmin(user)) {
      throw new AppError('Acesso negado — Você não possui permissão para acessar a Administração Geral.', 403);
    }
    return res.json({ success: true, moduleAccess: { role: 'super_admin', permissions: ['*'] }, ...data });
  }

  if (!isSuperAdmin(user)) {
    const access = getModuleAccess(user, moduleKey);
    if (!access) throw new AppError('Acesso negado — Você não possui permissão para acessar este módulo.', 403);
  }

  res.json({
    success: true,
    moduleAccess: isSuperAdmin(user) ? { role: 'super_admin', permissions: ['*'] } : getModuleAccess(user, moduleKey),
    ...data,
  });
});
