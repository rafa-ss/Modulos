import { useEffect, useState } from 'react';
import { BarChart3, FileUp, GraduationCap, Plus, School, Settings, Users, ClipboardList, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ModuleShell from '../components/ModuleShell';

const menu = [
  { key: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { key: 'importacao', label: 'Importações', icon: FileUp },
  { key: 'cadastros', label: 'Cadastros', icon: Plus },
  { key: 'prioridades', label: 'Prioridades', icon: SlidersHorizontal },
  { key: 'avaliacoes', label: 'Avaliações', icon: ClipboardList },
];

export default function EducationDashboard() {
  const { user, hasModuleAccess } = useAuth();
  const [section, setSection] = useState('dashboard');
  const [data, setData] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const canImport = hasModuleAccess('education_analytics', 'education.import');
  const canCreate = hasModuleAccess('education_analytics', 'education.manual.create');
  const canCriteria = hasModuleAccess('education_analytics', 'education.priority.configure');

  async function load() {
    const [dash, ass] = await Promise.all([api.get('/education/dashboard'), api.get('/education/assessments')]);
    setData(dash.data);
    setAssessments(ass.data.items || []);
  }
  useEffect(() => { load().catch(() => toast.error('Não foi possível carregar o módulo educacional')); }, []);

  async function previewImport() {
    if (!file) return toast.error('Selecione uma planilha');
    const form = new FormData(); form.append('file', file);
    const { data } = await api.post('/education/import/preview', form);
    setPreview(data); toast.success('Prévia gerada');
  }
  async function confirmImport() {
    if (!file) return;
    const form = new FormData(); form.append('file', file);
    await api.post('/education/import/confirm', form);
    toast.success('Importação concluída'); setPreview(null); setFile(null); load();
  }
  async function createAssessment(e) {
    e.preventDefault();
    await api.post('/education/assessments', Object.fromEntries(new FormData(e.currentTarget).entries()));
    toast.success('Avaliação cadastrada'); e.currentTarget.reset(); load();
  }
  async function createManualResult(e) {
    e.preventDefault();
    await api.post('/education/results', Object.fromEntries(new FormData(e.currentTarget).entries()));
    toast.success('Resultado cadastrado'); e.currentTarget.reset(); load();
  }

  const indicators = data?.indicators || {};

  return (
    <ModuleShell
      title="Análise Estratégica Educacional"
      subtitle="Avaliações, indicadores, prioridades, importações e cadastros"
      logoText="AE"
      accent="emerald"
      items={menu}
      active={section}
      onChange={setSection}
    >
      {section === 'dashboard' && <DashboardSection indicators={indicators} schools={data?.prioritySchools || []} assessments={assessments} />}
      {section === 'importacao' && <ImportSection canImport={canImport} file={file} setFile={setFile} preview={preview} previewImport={previewImport} confirmImport={confirmImport} />}
      {section === 'cadastros' && <CadastroSection canCreate={canCreate} createAssessment={createAssessment} createManualResult={createManualResult} />}
      {section === 'prioridades' && <PrioridadesSection canCriteria={canCriteria} schools={data?.prioritySchools || []} />}
      {section === 'avaliacoes' && <AvaliacoesSection assessments={assessments} user={user} />}
    </ModuleShell>
  );
}

function DashboardSection({ indicators, schools, assessments }) {
  return <div className="space-y-6">
    <section className="grid gap-4 md:grid-cols-5">
      <Card icon={School} label="Escolas" value={indicators.totalSchools || 0} />
      <Card icon={Users} label="Alunos previstos" value={indicators.expectedStudents || 0} />
      <Card icon={GraduationCap} label="Alunos avaliados" value={indicators.evaluatedStudents || 0} />
      <Card icon={BarChart3} label="Participação" value={`${indicators.participationPct || 0}%`} />
      <Card icon={Settings} label="Avaliações" value={assessments.length} />
    </section>
    <section className="grid gap-6 lg:grid-cols-3">
      <div className="rounded-3xl bg-white p-6 shadow dark:bg-slate-900 lg:col-span-2">
        <h2 className="text-xl font-black">Escolas prioritárias</h2>
        <SchoolList schools={schools} />
      </div>
      <div className="rounded-3xl bg-white p-6 shadow dark:bg-slate-900">
        <h2 className="text-xl font-black">Distribuição por níveis</h2>
        <div className="mt-4 space-y-3">{(indicators.levels || []).map((l)=><div key={l.name}><div className="flex justify-between text-sm"><span>{l.name}</span><b>{l.value}</b></div><div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${Math.min(100, (l.value / Math.max(1, indicators.evaluatedStudents || l.value)) * 100)}%` }} /></div></div>)}</div>
      </div>
    </section>
  </div>;
}

function ImportSection({ canImport, file, setFile, preview, previewImport, confirmImport }) {
  if (!canImport) return <Denied text="Você não possui permissão para importar dados." />;
  return <section className="rounded-3xl bg-white p-6 shadow dark:bg-slate-900"><h2 className="flex items-center text-xl font-black"><FileUp className="mr-2"/> Importação XLSX, XLS ou CSV</h2><p className="mt-2 text-sm text-slate-500">Fluxo: upload, pré-visualização, validação, identificação de colunas, duplicidades e confirmação.</p><div className="mt-4 flex flex-wrap gap-3"><input type="file" accept=".xlsx,.xls,.csv" onChange={(e)=>setFile(e.target.files?.[0])} className="rounded-xl border bg-white p-2 dark:border-slate-700 dark:bg-slate-950"/><button onClick={previewImport} className="rounded-xl bg-slate-900 px-4 py-2 font-bold text-white dark:bg-emerald-700">Pré-visualizar</button>{preview && <button onClick={confirmImport} className="rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white">Confirmar importação</button>}</div>{file && <p className="mt-3 text-sm text-slate-500">Arquivo selecionado: {file.name}</p>}{preview && <div className="mt-4 overflow-auto rounded-xl border dark:border-slate-700"><p className="p-3 text-sm">Linhas: {preview.totalRows} | Colunas: {preview.columns?.join(', ')}</p><pre className="max-h-96 bg-slate-950 p-3 text-xs text-white">{JSON.stringify(preview.sample, null, 2)}</pre></div>}</section>;
}

function CadastroSection({ canCreate, createAssessment, createManualResult }) {
  if (!canCreate) return <Denied text="Você não possui permissão para cadastrar dados manualmente." />;
  return <div className="grid gap-6 xl:grid-cols-2">
    <form onSubmit={createAssessment} className="rounded-3xl bg-white p-6 shadow dark:bg-slate-900"><h2 className="flex items-center text-xl font-black"><Plus className="mr-2"/> Nova avaliação</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><input name="name" required placeholder="Ex.: Fluência Leitora — Entrada 2026" className="input sm:col-span-2"/><input name="type" placeholder="Tipo" className="input"/><input name="year" type="number" placeholder="Ano" className="input"/><input name="period" placeholder="Período" className="input"/><button className="rounded-xl bg-emerald-600 px-4 py-3 font-bold text-white">Cadastrar</button></div></form>
    <form onSubmit={createManualResult} className="rounded-3xl bg-white p-6 shadow dark:bg-slate-900"><h2 className="text-xl font-black">Resultado manual</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><input name="assessmentName" placeholder="Avaliação" className="input sm:col-span-2"/><input name="year" type="number" placeholder="Ano" className="input"/><input name="period" placeholder="Período" className="input"/><input name="schoolName" required placeholder="Escola" className="input sm:col-span-2"/><input name="className" placeholder="Turma" className="input"/><input name="studentName" placeholder="Aluno opcional" className="input"/><input name="expectedStudents" type="number" placeholder="Previstos" className="input"/><input name="evaluatedStudents" type="number" placeholder="Avaliados" className="input"/><input name="proficiencyLevel" placeholder="Nível" className="input"/><input name="score" type="number" step="0.01" placeholder="Nota" className="input"/><button className="rounded-xl bg-slate-900 px-4 py-3 font-bold text-white dark:bg-emerald-700">Salvar resultado</button></div></form>
  </div>;
}

function PrioridadesSection({ canCriteria, schools }) {
  return <div className="space-y-6"><div className="rounded-3xl bg-white p-6 shadow dark:bg-slate-900"><h2 className="text-xl font-black">Critérios e justificativas</h2><p className="mt-2 text-slate-600 dark:text-slate-400">A classificação considera participação, percentual de alunos em nível inicial, evolução e turmas críticas. O backend valida permissão para alterar critérios.</p>{!canCriteria && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">Você pode visualizar, mas não alterar critérios.</p>}</div><div className="rounded-3xl bg-white p-6 shadow dark:bg-slate-900"><SchoolList schools={schools} /></div></div>;
}

function AvaliacoesSection({ assessments }) {
  return <section className="rounded-3xl bg-white p-6 shadow dark:bg-slate-900"><h2 className="text-xl font-black">Avaliações cadastradas</h2><div className="mt-4 overflow-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b dark:border-slate-800"><th className="p-3">Nome</th><th>Tipo</th><th>Ano</th><th>Período</th></tr></thead><tbody>{assessments.map(a=><tr key={a._id} className="border-b dark:border-slate-800"><td className="p-3 font-semibold">{a.name}</td><td>{a.type}</td><td>{a.year}</td><td>{a.period}</td></tr>)}</tbody></table>{!assessments.length && <p className="p-4 text-slate-500">Nenhuma avaliação cadastrada.</p>}</div></section>;
}

function SchoolList({ schools }) { return <div className="mt-4 space-y-3">{schools.map((s) => <div key={s.schoolName} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="flex flex-wrap items-center justify-between gap-2"><strong>{s.schoolName}</strong><span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold dark:bg-slate-800">{s.label}</span></div><p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Motivos: {s.reasons?.join('; ')}</p></div>)}{!schools.length && <p className="text-slate-500">Sem dados importados ainda.</p>}</div>; }
function Card({ icon: Icon, label, value }) { return <div className="rounded-3xl bg-white p-5 shadow dark:bg-slate-900"><Icon className="text-emerald-600"/><p className="mt-4 text-sm text-slate-500">{label}</p><strong className="text-3xl">{value}</strong></div>; }
function Denied({ text }) { return <div className="rounded-3xl bg-white p-8 text-center shadow dark:bg-slate-900"><h2 className="text-xl font-black">Acesso negado</h2><p className="mt-2 text-slate-500">{text}</p></div>; }
