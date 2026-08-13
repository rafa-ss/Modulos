import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function CentralAdminLogin() {
  const { user, isSuperAdmin, loginModule } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  if (user && isSuperAdmin()) return <Navigate to="/admin" replace />;
  async function submit(e) {
    e.preventDefault(); setLoading(true);
    try { await loginModule(email, password, 'platform_admin'); toast.success('Administração Geral liberada.'); navigate('/admin'); }
    catch (err) { toast.error(err.response?.data?.message || 'Acesso administrativo negado'); }
    finally { setLoading(false); }
  }
  return <div className="flex min-h-screen items-center justify-center bg-slate-950 p-5 text-white"><form onSubmit={submit} className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/10 p-8 shadow-2xl backdrop-blur"><div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-blue-600"><ShieldCheck size={34}/></div><h1 className="mt-6 text-center text-2xl font-black">Administração Geral</h1><p className="mt-2 text-center text-sm text-slate-300">Acesso restrito ao Super Administrador.</p><div className="mt-8 space-y-4"><div className="relative"><Mail className="absolute left-3 top-3 text-slate-400" size={18}/><input type="email" required placeholder="E-mail" value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full rounded-xl bg-white py-3 pl-10 pr-3 text-slate-900"/></div><div className="relative"><Lock className="absolute left-3 top-3 text-slate-400" size={18}/><input type="password" required placeholder="Senha" value={password} onChange={(e)=>setPassword(e.target.value)} className="w-full rounded-xl bg-white py-3 pl-10 pr-3 text-slate-900"/></div><button className="flex w-full justify-center rounded-xl bg-blue-600 px-5 py-3 font-bold hover:bg-blue-500">{loading?<Loader2 className="animate-spin"/>:'Entrar'}</button></div></form></div>;
}
