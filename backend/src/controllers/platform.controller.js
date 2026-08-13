const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const AppError = require('../utils/AppError');
const { logAction } = require('../services/audit.service');
const { MODULES, EDUCATION_PERMISSIONS, ROLE_PRESETS } = require('../config/modules');

const MODULE_CATALOG = [
  {
    key: MODULES.TIOS,
    name: 'TI.OS',
    description: 'Gestão de Ordens de Serviço e Tecnologia da Informação',
    status: 'active',
  },
  {
    key: MODULES.EDUCATION_ANALYTICS,
    name: 'Análise Estratégica Educacional',
    description: 'Transformar avaliações educacionais em informações estratégicas.',
    status: 'active',
  },
];

exports.modules = asyncHandler(async (_req, res) => {
  res.json({ success: true, items: MODULE_CATALOG });
});

exports.summary = asyncHandler(async (_req, res) => {
  const [usersTotal, activeUsers, superAdmins, auditTotal] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ active: true }),
    User.countDocuments({ platformRole: 'super_admin' }),
    AuditLog.countDocuments(),
  ]);
  res.json({ success: true, summary: { usersTotal, activeUsers, superAdmins, auditTotal, modulesTotal: MODULE_CATALOG.length } });
});

exports.listUsers = asyncHandler(async (req, res) => {
  const { q, moduleKey, active } = req.query;
  const filter = {};
  if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }];
  if (active !== undefined) filter.active = active === 'true';
  if (moduleKey) filter['moduleAccess.moduleKey'] = moduleKey;
  const users = await User.find(filter).sort({ name: 1 }).limit(300);
  res.json({ success: true, items: users });
});

exports.createUser = asyncHandler(async (req, res) => {
  const exists = await User.findOne({ email: req.body.email?.toLowerCase() });
  if (exists) throw new AppError('E-mail já cadastrado', 409);
  const user = await User.create(req.body);
  await logAction({ req, moduleKey: 'platform', action: 'user.create', entityType: 'User', entityId: user._id, metadata: { email: user.email } });
  res.status(201).json({ success: true, user });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('Usuário não encontrado', 404);
  Object.assign(user, req.body);
  await user.save();
  await logAction({ req, moduleKey: 'platform', action: 'user.update', entityType: 'User', entityId: user._id, metadata: req.body });
  res.json({ success: true, user });
});

exports.setModuleAccess = asyncHandler(async (req, res) => {
  const { moduleKey, role, permissions = [], active = true } = req.body;
  if (!moduleKey || !role) throw new AppError('Informe módulo e perfil', 400);
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('Usuário não encontrado', 404);
  const current = user.moduleAccess.find((m) => m.moduleKey === moduleKey);
  const finalPermissions = permissions.length ? permissions : ROLE_PRESETS[role] || [];
  if (current) {
    current.role = role;
    current.permissions = finalPermissions;
    current.active = active;
  } else {
    user.moduleAccess.push({ moduleKey, role, permissions: finalPermissions, active });
  }
  await user.save();
  await logAction({ req, moduleKey: 'platform', action: 'permission.set', entityType: 'User', entityId: user._id, metadata: { moduleKey, role, permissions: finalPermissions, active } });
  res.json({ success: true, user });
});

exports.audit = asyncHandler(async (req, res) => {
  const { moduleKey, action } = req.query;
  const filter = {};
  if (moduleKey) filter.moduleKey = moduleKey;
  if (action) filter.action = action;
  const items = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(300).lean();
  res.json({ success: true, items });
});

exports.permissionCatalog = asyncHandler(async (_req, res) => {
  res.json({ success: true, modules: MODULE_CATALOG, educationPermissions: EDUCATION_PERMISSIONS, rolePresets: ROLE_PRESETS });
});
