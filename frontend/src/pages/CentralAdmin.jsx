import { useEffect, useState } from 'react';
import { KeyRound, ShieldCheck, Users, Boxes, ScrollText, LayoutDashboard } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import ModuleShell from '../components/ModuleShell';

const menu = [
  { key: 'resumo', label: 'Resumo', icon: LayoutDashboard },
  { key: 'usuarios', label: 'Usuários', icon: Users },
  { key: 'permissoes', label: 'Permissões', icon: KeyRound },
  { key: 'auditoria', label: 'Auditoria', icon: ScrollText },
];

export default function CentralAdmin() {
  const [section, setSection] = useState('resumo');
  const [summary, setSummary] = useState({});
  const [users, setUsers] = useState([]);
  const [audit, setAudit] = useState([]);

  async function load() {
    const [s, u, a] = await Promise.all([api.get('/platform/summary'), api.get('/platform/users'), api.get('/platform/audit')]);
    setSummary(s.data.summary); setUsers(u.data.items || []); setAudit(a.data.items || []);
  }
  useEffect(()=>{ load().catch(()=>toast.error('Falha ao carregar Administração Geral')); },[]);

  async function saveAccess(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const permissions = data.permissions ? data.permissions.split(',').map((p)=>p.trim()).filter(Boolean) : [];
    await api.put(`/platform/users/${data.userId}/module-access`, { moduleKey: data.moduleKey, role: data.role, permissions, active: true });
    toast.success('Permissão atualizada'); e.currentTarget.reset(); load();
  }

  async function toggleUser(user) {
    await api.put(`/platform/users/${user._id}`, { active: !user.active });
    toast.success(user.active ? 'Usuário desativado' : 'Usuário ativado'); load();
  }

  return (
    <ModuleShell
      title="Administração Central da Plataforma"
      subtitle="Usuários, módulos, permissões e auditoria geral"
      logoText="AD"
      accent="blue"
      items={menu}
      active={section}
      onChange={setSection}
    >
      {section === 'resumo' && <Resumo summary={summary} />}
      {section === 'usuarios' && <Usuarios users={users} toggleUser={toggleUser} />}
      {section === 'permissoes' && <Permissoes users={users} saveAccess={saveAccess} />}
      {section === 'auditoria' && <Auditoria audit={audit} />}
    </ModuleShell>
  );
}

function Resumo({ summary }) {
  return <section className="grid gap-4 md:grid-cols-4">
    <Card icon={Users} label="Usuários" value={summary.usersTotal || 0}/>
    <Card icon={Users} label="Ativos" value={summary.activeUsers || 0}/>
    <Card icon={Boxes} label="Módulos" value={summary.modulesTotal || 0}/>
    <Card icon={ScrollText} label="Logs" value={summary.auditTotal || 0}/>
    <div className="rounded-3xl bg-white p-6 shadow dark:bg-slate-900 md:col-span-4">
      <h2 className="flex items-center text-xl font-black"><ShieldCheck className="mr-2 text-blue-700"/> Administração total</h2>
      <p className="mt-2 text-slate-600 dark:text-slate-400">Esta área controla a plataforma inteira sem alterar as regras internas já existentes do TI.OS.</p>
    </div>
  </section>;
}

function Usuarios({ users, toggleUser }) {
  return <section className="rounded-3xl bg-white p-6 shadow dark:bg-slate-900"><h2 className="text-xl font-black">Usuários da plataforma</h2><div className="mt-4 max-h-[70vh] space-y-3 overflow-auto pr-1">{users.map(u=><div key={u._id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="flex flex-wrap items-start justify-between gap-3"><div><strong>{u.name}</strong><p className="text-sm text-slate-500">{u.email}</p><p className="text-xs text-slate-400">TI.OS: {u.role} • Plataforma: {u.platformRole === 'super_admin' ? 'Super Administrador' : 'Usuário'}</p></div><button onClick={()=>toggleUser(u)} className={`rounded-xl px-4 py-2 text-sm font-bold ${u.active ? 'bg-rose-50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-300' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300'}`}>{u.active ? 'Desativar' : 'Ativar'}</button></div><div className="mt-3 flex flex-wrap gap-2">{u.moduleAccess?.map(m=><span key={m.moduleKey} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold dark:bg-slate-800">{m.moduleKey}: {m.role}</span>)}</div></div>)}</div></section>;
}

function Permissoes({ users, saveAccess }) {
  return <form onSubmit={saveAccess} className="rounded-3xl bg-white p-6 shadow dark:bg-slate-900"><h2 className="flex items-center text-xl font-black"><KeyRound className="mr-2"/> Permissões por módulo</h2><p className="mt-2 text-sm text-slate-500">Um mesmo usuário pode ter funções diferentes em cada módulo.</p><div className="mt-4 grid gap-3 lg:grid-cols-2"><select name="userId" required className="input"><option value="">Selecione o usuário</option>{users.map(u=><option key={u._id} value={u._id}>{u.name} — {u.email}</option>)}</select><select name="moduleKey" required className="input"><option value="tios">TI.OS</option><option value="education_analytics">Análise Estratégica Educacional</option></select><select name="role" required className="input"><option value="coordenador">Administrador Coordenador</option><option value="tecnico">Técnico</option><option value="atendente">Atendente</option></select><input name="permissions" placeholder="Permissões específicas separadas por vírgula, opcional" className="input"/><button className="rounded-xl bg-blue-700 px-4 py-3 font-bold text-white lg:col-span-2">Salvar acesso</button></div></form>;
}

function Auditoria({ audit }) {
  return <section className="rounded-3xl bg-white p-6 shadow dark:bg-slate-900"><h2 className="text-xl font-black">Auditoria</h2><div className="mt-4 overflow-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b dark:border-slate-800"><th className="p-2">Data</th><th>Ação</th><th>Módulo</th><th>Usuário</th><th>Registro</th></tr></thead><tbody>{audit.map(i=><tr key={i._id} className="border-b dark:border-slate-800"><td className="p-2">{new Date(i.createdAt).toLocaleString('pt-BR')}</td><td>{i.action}</td><td>{i.moduleKey}</td><td>{i.userEmail}</td><td>{i.entityType} {i.entityId}</td></tr>)}</tbody></table>{!audit.length && <p className="p-4 text-slate-500">Nenhum log registrado.</p>}</div></section>;
}

function Card({ icon: Icon, label, value }) { return <div className="rounded-3xl bg-white p-5 shadow dark:bg-slate-900"><Icon className="text-blue-700"/><p className="mt-4 text-sm text-slate-500">{label}</p><strong className="text-3xl">{value}</strong></div>; }
