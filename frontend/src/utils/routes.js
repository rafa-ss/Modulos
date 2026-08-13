export const PORTAL_PATH = '/';
export const TIOS_PATH = '/tios';

const LEGACY_TIOS_PREFIXES = [
  '/ordens',
  '/equipamentos',
  '/laboratorios',
  '/kits',
  '/escolas',
  '/chat',
  '/perfil',
  '/relatorios',
  '/usuarios',
];

/**
 * Monta uma rota pertencente ao módulo TI.OS.
 * O módulo possui um prefixo próprio para não misturar suas rotas com o
 * Portal principal e com os demais módulos da plataforma.
 */
export function tiosPath(path = '') {
  const value = String(path || '');
  if (!value || value === '/') return TIOS_PATH;
  const normalized = value.startsWith('/') ? value : `/${value}`;
  return `${TIOS_PATH}${normalized}`;
}

/**
 * Converte links antigos gravados pela API para o namespace atual do TI.OS.
 * Isso mantém notificações antigas funcionando depois da migração das rotas.
 */
export function normalizeAppLink(link) {
  if (!link || link === '#') return link || '#';
  if (/^(https?:|mailto:|tel:|javascript:)/i.test(link)) return link;
  if (link === TIOS_PATH || link.startsWith(`${TIOS_PATH}/`)) return link;

  const isLegacyTiosLink = LEGACY_TIOS_PREFIXES.some(
    (prefix) => link === prefix || link.startsWith(`${prefix}/`) || link.startsWith(`${prefix}?`)
  );

  return isLegacyTiosLink ? tiosPath(link) : link;
}

export function isAuthPath(pathname = '') {
  return ['/login', '/admin/login', '/educacional/login'].includes(pathname);
}

/**
 * Define para qual login uma sessão expirada deve ser encaminhada.
 * No Portal não há necessidade de mandar o usuário para o login do TI.OS:
 * o Portal pode ser exibido mesmo sem autenticação.
 */
export function getLoginPath(pathname = '') {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return '/admin/login';
  if (pathname === '/educacional' || pathname.startsWith('/educacional/')) return '/educacional/login';
  if (
    pathname === TIOS_PATH ||
    pathname.startsWith(`${TIOS_PATH}/`) ||
    LEGACY_TIOS_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
  ) {
    return '/login';
  }
  return PORTAL_PATH;
}
