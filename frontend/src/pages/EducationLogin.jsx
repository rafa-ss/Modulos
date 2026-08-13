import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BarChart3, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function EducationLogin() {
  const { user, loginModule, hasModuleAccess, isSuperAdmin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  if (user && (isSuperAdmin() || hasModuleAccess('education_analytics'))) return <Navigate to="/educacional" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await loginModule(email, password, 'education_analytics');
      toast.success('Acesso autorizado ao módulo educacional.');
      navigate('/educacional');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Falha no login do módulo');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-slate-950 to-blue-950 p-5 text-white flex items-center justify-center">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/10 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-emerald-500 to-cyan-500 shadow-xl">
          <BarChart3 size={42} />
        </div>
        <h1 className="mt-6 text-center text-2xl font-black">Análise Estratégica Educacional</h1>
        <p className="mt-2 text-center text-sm text-slate-300">Acesse o dashboard de avaliações, prioridades e indicadores estratégicos.</p>
        <div className="mt-8 space-y-4">
          <label className="block text-sm font-semibold">E-mail
            <div className="relative mt-2"><Mail className="absolute left-3 top-3 text-slate-400" size={18}/><input type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/90 py-3 pl-10 pr-3 text-slate-900 outline-none ring-emerald-400/40 focus:ring-4" /></div>
          </label>
          <label className="block text-sm font-semibold">Senha
            <div className="relative mt-2"><Lock className="absolute left-3 top-3 text-slate-400" size={18}/><input type={showPassword?'text':'password'} required value={password} onChange={(e)=>setPassword(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/90 py-3 pl-10 pr-12 text-slate-900 outline-none ring-emerald-400/40 focus:ring-4"/><button type="button" onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-3 text-slate-500">{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
          </label>
          <button disabled={loading} className="flex w-full items-center justify-center rounded-xl bg-emerald-500 px-5 py-3 font-bold text-white shadow-lg transition hover:bg-emerald-400 disabled:opacity-60">{loading ? <Loader2 className="animate-spin"/> : 'Entrar no módulo'}</button>
        </div>
      </form>
    </div>
  );
}
