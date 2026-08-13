const AuditLog = require('../models/AuditLog');

async function logAction({ req, moduleKey, action, entityType = '', entityId = '', metadata = {} }) {
  try {
    await AuditLog.create({
      user: req?.user?._id,
      userEmail: req?.user?.email || '',
      moduleKey,
      action,
      entityType,
      entityId: entityId ? String(entityId) : '',
      metadata,
      ip: req?.ip || '',
    });
  } catch (err) {
    // Auditoria não deve derrubar a operação principal.
    // eslint-disable-next-line no-console
    console.error('Falha ao registrar auditoria:', err.message);
  }
}

module.exports = { logAction };
