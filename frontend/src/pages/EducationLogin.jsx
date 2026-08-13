import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Calculator,
  Eye,
  EyeOff,
  FlaskConical,
  Globe,
  Lightbulb,
  Loader2,
  Lock,
  Mail,
  Monitor,
  School,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const FLOATERS = [
  {
    Icon: BookOpen,
    label: 'Leitura',
    caption: 'Conhecimento em movimento',
    position: 'left-[4%] top-[16%]',
    depth: 0.8,
    delay: '0s',
    tone: 'from-emerald-400/30 to-cyan-300/10',
  },
  {
    Icon: BarChart3,
    label: 'Indicadores',
    caption: 'Dados que orientam decisões',
    position: 'right-[5%] top-[17%]',
    depth: 1.1,
    delay: '-1.8s',
    tone: 'from-cyan-400/30 to-blue-300/10',
  },
  {
    Icon: FlaskConical,
    label: 'Ciência',
    caption: 'Curiosidade para descobrir',
    position: 'left-[7%] bottom-[16%]',
    depth: 1.2,
    delay: '-3.4s',
    tone: 'from-violet-400/25 to-emerald-300/10',
  },
  {
    Icon: Lightbulb,
    label: 'Criatividade',
    caption: 'Ideias que transformam',
    position: 'right-[7%] bottom-[18%]',
    depth: 0.7,
    delay: '-5s',
    tone: 'from-amber-300/30 to-emerald-300/10',
  },
  {
    Icon: School,
    label: 'Escola',
    caption: 'O futuro começa aqui',
    position: 'left-[17%] top-[7%]',
    depth: 0.5,
    delay: '-2.5s',
    tone: 'from-blue-400/25 to-cyan-300/10',
  },
  {
    Icon: Calculator,
    label: 'Aprendizagem',
    caption: 'Cada dado conta',
    position: 'right-[18%] bottom-[7%]',
    depth: 0.55,
    delay: '-4.2s',
    tone: 'from-rose-300/20 to-violet-300/10',
  },
];

const PARTICLES = [
  ['8%', '30%', 4, '0s', '7s'],
  ['14%', '72%', 3, '-2s', '9s'],
  ['22%', '42%', 5, '-4s', '8s'],
  ['29%', '13%', 3, '-1s', '10s'],
  ['36%', '82%', 4, '-5s', '7s'],
  ['45%', '9%', 3, '-3s', '11s'],
  ['54%', '88%', 5, '-6s', '9s'],
  ['63%', '15%', 3, '-2.5s', '8s'],
  ['71%', '76%', 4, '-5.5s', '10s'],
  ['78%', '35%', 3, '-1.5s', '7s'],
  ['86%', '61%', 5, '-4.5s', '9s'],
  ['93%', '27%', 3, '-7s', '11s'],
  ['17%', '55%', 2, '-6.5s', '8s'],
  ['82%', '87%', 2, '-3.5s', '7s'],
];

export default function EducationLogin() {
  const { user, loginModule, hasModuleAccess, isSuperAdmin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  if (user && (isSuperAdmin() || hasModuleAccess('education_analytics'))) {
    return <Navigate to="/educacional" replace />;
  }

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    setPointer({
      x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
    });
  }

  function handlePointerLeave() {
    setPointer({ x: 0, y: 0 });
  }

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
    <div
      className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-5 text-white"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <EducationBackdrop pointer={pointer} />

      <form
        onSubmit={onSubmit}
        className="relative z-20 w-full max-w-md rounded-[2rem] border border-white/15 bg-slate-950/55 p-8 shadow-2xl shadow-emerald-950/50 backdrop-blur-2xl sm:p-10"
      >
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950 shadow-xl shadow-emerald-500/25 ring-8 ring-emerald-300/10">
          <BarChart3 size={42} />
        </div>

        <div className="mt-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-200">
            <Sparkles size={12} /> Plataforma educacional
          </div>
          <h1 className="mt-4 text-2xl font-black tracking-tight">Análise Estratégica Educacional</h1>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            Transforme avaliações em decisões que fortalecem a aprendizagem.
          </p>
        </div>

        <div className="mt-8 space-y-4">
          <label className="block text-sm font-semibold text-slate-100">
            E-mail
            <div className="relative mt-2">
              <Mail className="absolute left-3 top-3 text-slate-500" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/95 py-3 pl-10 pr-3 text-slate-900 outline-none ring-emerald-400/40 transition focus:ring-4"
                placeholder="seu.email@semec.pa.gov.br"
              />
            </div>
          </label>

          <label className="block text-sm font-semibold text-slate-100">
            Senha
            <div className="relative mt-2">
              <Lock className="absolute left-3 top-3 text-slate-500" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/95 py-3 pl-10 pr-12 text-slate-900 outline-none ring-emerald-400/40 transition focus:ring-4"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-3 text-slate-500 transition hover:text-slate-900"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          <button
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3 font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:from-emerald-400 hover:to-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Entrar no módulo'}
          </button>
        </div>

        <div className="mt-7 flex items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500">
          <span>Aprender</span>
          <span className="h-1 w-1 rounded-full bg-emerald-400" />
          <span>Analisar</span>
          <span className="h-1 w-1 rounded-full bg-cyan-400" />
          <span>Transformar</span>
        </div>
      </form>
    </div>
  );
}

function EducationBackdrop({ pointer }) {
  const glowX = `${50 + pointer.x * 18}%`;
  const glowY = `${50 + pointer.y * 18}%`;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(16,185,129,.28),transparent_32%),radial-gradient(circle_at_85%_85%,rgba(14,165,233,.25),transparent_34%),linear-gradient(135deg,#022c22_0%,#082f49_48%,#111827_100%)]" />
      <div className="education-login-grid absolute inset-0 opacity-30" />
      <div
        className="absolute -inset-20 opacity-90 transition-[background] duration-700"
        style={{
          background: `radial-gradient(circle at ${glowX} ${glowY}, rgba(110, 231, 183, .24), transparent 20%), radial-gradient(circle at ${glowX} ${glowY}, rgba(34, 211, 238, .12), transparent 42%)`,
        }}
      />

      <svg className="absolute inset-0 h-full w-full opacity-35" viewBox="0 0 1200 800" preserveAspectRatio="none">
        <defs>
          <linearGradient id="educationLine" x1="0" x2="1">
            <stop offset="0" stopColor="#6ee7b7" stopOpacity="0" />
            <stop offset="0.5" stopColor="#67e8f9" stopOpacity="0.9" />
            <stop offset="1" stopColor="#6ee7b7" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M-50 580 C170 410 260 700 470 520 S770 210 1250 370" fill="none" stroke="url(#educationLine)" strokeWidth="2" />
        <path d="M-60 250 C180 400 280 70 520 250 S850 640 1260 470" fill="none" stroke="url(#educationLine)" strokeOpacity=".5" />
        <circle cx="470" cy="520" r="5" fill="#a7f3d0" className="education-pulse" />
        <circle cx="770" cy="320" r="4" fill="#67e8f9" className="education-pulse" />
        <circle cx="520" cy="250" r="4" fill="#a7f3d0" className="education-pulse" />
      </svg>

      {PARTICLES.map(([left, top, size, delay, duration], index) => (
        <span
          key={index}
          className="education-particle absolute rounded-full bg-emerald-200/70 shadow-[0_0_14px_rgba(110,231,183,.9)]"
          style={{
            left,
            top,
            width: size,
            height: size,
            animationDelay: delay,
            animationDuration: duration,
          }}
        />
      ))}

      <div className="absolute left-1/2 top-1/2 h-[min(84vw,760px)] w-[min(84vw,760px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-emerald-200/10" style={{ transform: `translate(-50%, -50%) rotate(${pointer.x * 3}deg)` }} />
      <div className="absolute left-1/2 top-1/2 h-[min(68vw,610px)] w-[min(68vw,610px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-200/10 border-dashed" style={{ transform: `translate(-50%, -50%) rotate(${-pointer.y * 5}deg)` }} />

      {FLOATERS.map(({ Icon, label, caption, position, depth, delay, tone }) => (
        <div
          key={label}
          className={`absolute hidden transition-transform duration-700 ease-out sm:block ${position}`}
          style={{ transform: `translate3d(${pointer.x * depth * 18}px, ${pointer.y * depth * 18}px, 0)` }}
        >
          <div
            className={`education-float-card flex items-center gap-3 rounded-2xl border border-white/15 bg-gradient-to-br ${tone} px-4 py-3 shadow-xl shadow-emerald-950/20 backdrop-blur-md`}
            style={{ animation: `educationFloat 8s ease-in-out ${delay} infinite` }}
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-emerald-100 ring-1 ring-white/15">
              <Icon size={20} />
            </span>
            <span>
              <strong className="block text-sm text-white">{label}</strong>
              <small className="block max-w-[145px] text-[10px] leading-4 text-emerald-100/70">{caption}</small>
            </span>
          </div>
        </div>
      ))}

      <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[10px] font-bold uppercase tracking-[0.35em] text-emerald-100/35 sm:flex">
        <Monitor size={14} /> Educação orientada por evidências <Globe size={14} />
      </div>

      <style>{`
        .education-login-grid {
          background-image: linear-gradient(rgba(167, 243, 208, .16) 1px, transparent 1px), linear-gradient(90deg, rgba(103, 232, 249, .14) 1px, transparent 1px);
          background-size: 58px 58px;
          mask-image: linear-gradient(to bottom, transparent, black 18%, black 78%, transparent);
        }

        @keyframes educationFloat {
          0%, 100% { transform: translateY(0) rotate(-1deg); }
          50% { transform: translateY(-13px) rotate(1deg); }
        }

        @keyframes educationParticle {
          0%, 100% { opacity: .2; transform: translateY(0) scale(.8); }
          50% { opacity: .95; transform: translateY(-18px) scale(1.25); }
        }

        @keyframes educationPulse {
          0%, 100% { opacity: .25; r: 3px; }
          50% { opacity: 1; r: 7px; }
        }

        .education-particle { animation-name: educationParticle; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
        .education-pulse { animation: educationPulse 3s ease-in-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .education-float-card,
          .education-particle,
          .education-pulse { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
