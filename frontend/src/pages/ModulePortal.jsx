import { ArrowRight, BarChart3, ShieldCheck, Sparkles, MonitorCog, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const modules = [
  {
    key: 'tios',
    title: 'TI.OS',
    description: 'Gestão de Ordens de Serviço e Tecnologia da Informação',
    icon: MonitorCog,
    to: '/login?module=tios',
    color: 'from-blue-600 to-cyan-500',
  },
  {
    key: 'education_analytics',
    title: 'Análise Estratégica Educacional',
    description: 'Transformar dados das avaliações educacionais em informações estratégicas para apoiar a tomada de decisão da Secretaria de Educação.',
    icon: BarChart3,
    to: '/educacional/login',
    color: 'from-emerald-600 to-teal-500',
  },
];

export default function ModulePortal() {
  const { user, isSuperAdmin, hasModuleAccess } = useAuth();

  const canOpen = (m) => !user || isSuperAdmin() || m.key === 'tios' || hasModuleAccess(m.key);
  const showAdminLink = !user || isSuperAdmin();

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,.35),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,.25),transparent_30%)]" />
      <div className="absolute inset-0 opacity-[0.10]" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '64px 64px' }} />

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
            <Building2 className="text-cyan-200" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-200">Sistemas Integrados</p>
            <h1 className="font-bold">SEMEC</h1>
          </div>
        </div>
        {showAdminLink && (
          <Link to="/admin/login" className="hidden rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white/85 shadow-lg backdrop-blur transition hover:bg-white/20 sm:inline-flex">
            <ShieldCheck size={16} className="mr-2" /> Administração Geral
          </Link>
        )}
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-16 pt-8 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-100">
            <Sparkles size={16} /> Plataforma modular e segura
          </div>
          <h2 className="text-4xl font-black tracking-tight sm:text-6xl">SISTEMAS INTEGRADOS — SEMEC</h2>
          <p className="mt-5 text-lg leading-8 text-slate-300">Selecione o módulo que deseja acessar. Cada sistema possui autenticação, permissões e área de trabalho independentes dentro de uma única plataforma.</p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {modules.map((module) => {
            const Icon = module.icon;
            const allowed = canOpen(module);
            return (
              <article key={module.key} className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.08] p-6 shadow-2xl shadow-black/30 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-white/[0.12] hover:shadow-cyan-950/50 sm:p-8">
                <div className={`absolute -right-20 -top-20 h-52 w-52 rounded-full bg-gradient-to-br ${module.color} opacity-25 blur-2xl transition group-hover:opacity-40`} />
                <div className={`grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br ${module.color} shadow-xl`}>
                  <Icon size={34} />
                </div>
                <h3 className="mt-8 text-3xl font-extrabold">{module.title}</h3>
                <p className="mt-4 min-h-[84px] text-base leading-7 text-slate-300">{module.description}</p>
                <div className="mt-8 flex items-center justify-between gap-4">
                  {allowed ? (
                    <Link to={module.to} className="inline-flex items-center rounded-2xl bg-white px-5 py-3 font-bold text-slate-950 transition hover:scale-[1.02]">
                      Acessar <ArrowRight size={18} className="ml-2" />
                    </Link>
                  ) : (
                    <button disabled className="inline-flex cursor-not-allowed items-center rounded-2xl bg-slate-400/20 px-5 py-3 font-bold text-slate-400">Sem acesso</button>
                  )}
                  <span className="text-sm text-slate-400">Módulo independente</span>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
