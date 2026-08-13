import { Menu, X, LogOut, Home, Moon, Sun, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Avatar from './Avatar';
import { ROLE_LABEL } from '../utils/format';

export default function ModuleShell({
  title,
  subtitle,
  logoText = 'SEMEC',
  accent = 'blue',
  items = [],
  active,
  onChange,
  children,
}) {
  const [open, setOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);

  const userMenuRef = useRef(null);
  const navigate = useNavigate();

  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();

  useEffect(() => {
    function onClick(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenu(false);
      }
    }

    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const accentMap = {
    blue: {
      gradient: 'from-blue-700 to-cyan-500',
      bg: 'bg-blue-700',
      text: 'text-blue-700',
    },
    emerald: {
      gradient: 'from-emerald-700 to-teal-500',
      bg: 'bg-emerald-700',
      text: 'text-emerald-700',
    },
    indigo: {
      gradient: 'from-indigo-700 to-blue-500',
      bg: 'bg-indigo-700',
      text: 'text-indigo-700',
    },
  };

  const colors = accentMap[accent] || accentMap.blue;

  const userRoleLabel =
    user?.platformRole === 'super_admin'
      ? 'Super Administrador'
      : ROLE_LABEL?.[user?.role] || user?.role || 'Usuário';

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 lg:flex">
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/60 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* SIDEBAR COMPACTA */}
      <aside
        className={`fixed left-0 top-0 z-40 h-screen
          border-r border-slate-200 bg-white shadow-xl
          transition-transform duration-200
          dark:border-slate-800 dark:bg-slate-900
          w-72 lg:w-[72px]
          ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:sticky lg:top-0
          overflow-y-auto lg:overflow-visible`}
      >
        {/* Header da sidebar */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-3 dark:border-slate-800 lg:justify-center">
          <div className="flex items-center gap-3 overflow-hidden">
            <div
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${colors.gradient} font-black text-white shadow-lg`}
            >
              {logoText.slice(0, 2).toUpperCase()}
            </div>

            <div className="lg:hidden">
              <p className="text-sm font-black leading-tight">
                {logoText}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Sistemas Integrados
              </p>
            </div>
          </div>

          <button
            className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            onClick={() => setOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* Menu lateral recuado */}
        <nav className="space-y-1.5 p-2">
          <NavLink
            to="/"
            end
            onClick={() => setOpen(false)}
            className="group/item relative flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:justify-center"
          >
            <Home size={20} className="shrink-0" />
            <span className="whitespace-nowrap lg:hidden">Portal principal</span>
            <span
              className="pointer-events-none absolute left-full top-1/2 z-[60] ml-4 hidden -translate-y-1/2 -translate-x-2 scale-90 whitespace-nowrap rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 px-4 py-2.5 text-sm font-semibold text-white opacity-0 shadow-2xl shadow-slate-900/40 ring-1 ring-white/10 transition-all duration-200 ease-out group-hover/item:translate-x-0 group-hover/item:scale-100 group-hover/item:opacity-100 before:absolute before:right-full before:top-1/2 before:-translate-y-1/2 before:border-[7px] before:border-transparent before:border-r-slate-900 before:content-[''] lg:block"
            >
              Portal principal
            </span>
          </NavLink>

          {items.map((it) => {
            const Icon = it.icon;
            const selected = active === it.key;

            return (
              <button
                key={it.key}
                type="button"
                onClick={() => {
                  onChange(it.key);
                  setOpen(false);
                }}
                className={`group/item relative flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition
                  lg:justify-center
                  ${
                    selected
                      ? `${colors.bg} text-white shadow`
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
              >
                <Icon size={20} className="shrink-0" />

                {/* Nome visível no mobile */}
                <span className="lg:hidden whitespace-nowrap">
                  {it.label}
                </span>

                {/* Nome no hover no desktop */}
                <span
                  className="hidden lg:block pointer-events-none
                    absolute left-full top-1/2 z-[60] ml-4
                    -translate-y-1/2 -translate-x-2 scale-90
                    whitespace-nowrap rounded-xl
                    bg-gradient-to-br from-slate-900 to-slate-800
                    px-4 py-2.5 text-sm font-semibold text-white
                    opacity-0 shadow-2xl shadow-slate-900/40
                    ring-1 ring-white/10
                    transition-all duration-200 ease-out
                    group-hover/item:translate-x-0
                    group-hover/item:scale-100
                    group-hover/item:opacity-100
                    before:absolute before:right-full before:top-1/2
                    before:-translate-y-1/2
                    before:border-[7px] before:border-transparent
                    before:border-r-slate-900
                    before:content-['']"
                >
                  {it.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Rodapé da sidebar */}
        
      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <div className="min-w-0 flex-1">
        {/* NAVBAR SUPERIOR IGUAL AO ESTILO DO OS */}
        <header className="sticky top-0 z-20 h-16 bg-white/85 dark:bg-slate-900/85 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="h-full px-4 lg:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                className="lg:hidden btn-ghost p-2"
                onClick={() => setOpen(true)}
              >
                <Menu size={20} />
              </button>

              <div className="hidden md:block">
                <h1 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {title}
                </h1>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {subtitle}
                </p>
              </div>

              <div className="md:hidden">
                <h1 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {logoText}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Botão claro/escuro */}
              <button
                onClick={toggle}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
              >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              {/* Menu do usuário */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenu((o) => !o)}
                  className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Avatar
                    src={user?.avatarUrl}
                    name={user?.name}
                    role={user?.role}
                    size={32}
                  />

                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-tight">
                      {user?.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                      {userRoleLabel}
                    </p>
                  </div>
                </button>

                {userMenu && (
                  <div className="absolute right-0 mt-2 w-56 card z-30">
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
                      <Avatar
                        src={user?.avatarUrl}
                        name={user?.name}
                        role={user?.role}
                        size={40}
                      />

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {user?.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {user?.email}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setUserMenu(false);
                        navigate('/tios/perfil');
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <User size={16} />
                      Meu perfil
                    </button>

                    <button
                      onClick={logout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                    >
                      <LogOut size={16} />
                      Sair
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}