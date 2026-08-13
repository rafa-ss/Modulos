const MODULES = Object.freeze({
  TIOS: 'tios',
  EDUCATION_ANALYTICS: 'education_analytics',
});

const PLATFORM_PERMISSIONS = Object.freeze({
  CENTRAL_ADMIN: 'platform.central_admin',
  USER_MANAGE: 'platform.users.manage',
  AUDIT_VIEW: 'platform.audit.view',
});

const EDUCATION_PERMISSIONS = Object.freeze({
  VIEW: 'education.view',
  DASHBOARD: 'education.dashboard.view',
  IMPORT: 'education.import',
  MANUAL_CREATE: 'education.manual.create',
  MANUAL_EDIT: 'education.manual.edit',
  REPORTS: 'education.reports',
  PRIORITY_CONFIG: 'education.priority.configure',
  ADMIN: 'education.admin',
});

const ROLE_PRESETS = Object.freeze({
  coordenador: Object.values(EDUCATION_PERMISSIONS),
  tecnico: [
    EDUCATION_PERMISSIONS.VIEW,
    EDUCATION_PERMISSIONS.DASHBOARD,
    EDUCATION_PERMISSIONS.IMPORT,
    EDUCATION_PERMISSIONS.MANUAL_CREATE,
    EDUCATION_PERMISSIONS.MANUAL_EDIT,
    EDUCATION_PERMISSIONS.REPORTS,
  ],
  atendente: [EDUCATION_PERMISSIONS.VIEW, EDUCATION_PERMISSIONS.DASHBOARD],
});

module.exports = { MODULES, PLATFORM_PERMISSIONS, EDUCATION_PERMISSIONS, ROLE_PRESETS };
