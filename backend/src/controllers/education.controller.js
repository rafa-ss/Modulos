const crypto = require('crypto');
const XLSX = require('xlsx');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const Assessment = require('../models/EducationAssessment');
const Result = require('../models/EducationResult');
const PriorityCriteria = require('../models/EducationPriorityCriteria');
const { logAction } = require('../services/audit.service');
const { MODULES } = require('../config/modules');

function num(v) {
  if (v === undefined || v === null || v === '') return 0;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

function detectValue(row, keys) {
  const normalized = Object.fromEntries(Object.entries(row).map(([k, v]) => [String(k).toLowerCase().trim(), v]));
  for (const k of keys) {
    const hit = normalized[String(k).toLowerCase()];
    if (hit !== undefined) return hit;
  }
  return '';
}

async function getCriteria() {
  let criteria = await PriorityCriteria.findOne({ active: true }).sort({ updatedAt: -1 });
  if (!criteria) criteria = await PriorityCriteria.create({ name: 'Critério padrão' });
  return criteria;
}

function classifySchool(school, criteria) {
  const reasons = [];
  const participation = school.expectedStudents > 0 ? (school.evaluatedStudents / school.expectedStudents) * 100 : 0;
  const initialPct = school.evaluatedStudents > 0 ? (school.initialCount / school.evaluatedStudents) * 100 : 0;

  if (school.expectedStudents > 0 && participation < criteria.minParticipationHighPriority) reasons.push('baixa participação');
  if (initialPct >= criteria.initialLevelHighPriority) reasons.push('percentual elevado de alunos em nível inicial');
  if (school.criticalClasses?.length) reasons.push('turma apresentando resultado crítico');

  if (reasons.length >= 2) return { priority: 'alta', label: '🔴 Prioridade Alta', reasons };
  if (reasons.length === 1) return { priority: 'atencao', label: '🟠 Atenção', reasons };
  if (initialPct > criteria.maxInitialLevelSatisfactory) return { priority: 'monitoramento', label: '🟡 Monitoramento', reasons: ['necessita acompanhamento dos níveis de proficiência'] };
  return { priority: 'satisfatoria', label: '🟢 Situação Satisfatória', reasons: ['indicadores dentro dos critérios configurados'] };
}

exports.createAssessment = asyncHandler(async (req, res) => {
  const assessment = await Assessment.create(req.body);
  await logAction({ req, moduleKey: MODULES.EDUCATION_ANALYTICS, action: 'assessment.create', entityType: 'EducationAssessment', entityId: assessment._id });
  res.status(201).json({ success: true, assessment });
});

exports.listAssessments = asyncHandler(async (_req, res) => {
  const items = await Assessment.find({}).sort({ year: -1, createdAt: -1 });
  res.json({ success: true, items });
});

exports.manualResult = asyncHandler(async (req, res) => {
  const result = await Result.create({ ...req.body, createdBy: req.user._id });
  await logAction({ req, moduleKey: MODULES.EDUCATION_ANALYTICS, action: 'result.manual.create', entityType: 'EducationResult', entityId: result._id });
  res.status(201).json({ success: true, result });
});

exports.previewImport = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Envie um arquivo XLSX, XLS ou CSV no campo file', 400);
  const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  const columns = rows[0] ? Object.keys(rows[0]) : [];
  res.json({ success: true, columns, sample: rows.slice(0, 20), totalRows: rows.length });
});

exports.confirmImport = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Envie um arquivo XLSX, XLS ou CSV no campo file', 400);
  const { mapping = {}, assessmentId } = req.body;
  const parsedMapping = typeof mapping === 'string' ? JSON.parse(mapping || '{}') : mapping;
  const assessment = assessmentId ? await Assessment.findById(assessmentId) : null;
  const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '' });
  const importBatch = crypto.randomUUID();
  const seen = new Set();
  const errors = [];
  const docs = [];

  rows.forEach((row, index) => {
    const schoolName = row[parsedMapping.schoolName] || detectValue(row, ['escola', 'unidade', 'schoolName', 'school']);
    if (!schoolName) {
      errors.push({ row: index + 2, message: 'Escola não informada' });
      return;
    }
    const className = row[parsedMapping.className] || detectValue(row, ['turma', 'className']);
    const studentName = row[parsedMapping.studentName] || detectValue(row, ['aluno', 'studentName', 'estudante']);
    const duplicateKey = `${schoolName}|${className}|${studentName}|${assessmentId || ''}`.toLowerCase();
    if (seen.has(duplicateKey)) errors.push({ row: index + 2, message: 'Duplicidade detectada na planilha' });
    seen.add(duplicateKey);
    docs.push({
      assessment: assessment?._id,
      assessmentName: assessment?.name || row[parsedMapping.assessmentName] || detectValue(row, ['avaliação', 'avaliacao', 'assessment']) || 'Avaliação importada',
      year: num(row[parsedMapping.year] || detectValue(row, ['ano', 'year'])) || new Date().getFullYear(),
      period: row[parsedMapping.period] || detectValue(row, ['periodo', 'período', 'entrada', 'period']),
      schoolName: String(schoolName).trim(),
      className: String(className || '').trim(),
      studentName: String(studentName || '').trim(),
      expectedStudents: num(row[parsedMapping.expectedStudents] || detectValue(row, ['previstos', 'alunos previstos', 'expectedStudents'])),
      evaluatedStudents: num(row[parsedMapping.evaluatedStudents] || detectValue(row, ['avaliados', 'alunos avaliados', 'evaluatedStudents'])),
      proficiencyLevel: row[parsedMapping.proficiencyLevel] || detectValue(row, ['nível', 'nivel', 'proficiencia', 'proficiência', 'proficiencyLevel']),
      score: num(row[parsedMapping.score] || detectValue(row, ['nota', 'score', 'pontuação', 'pontuacao'])) || null,
      rowData: row,
      importBatch,
      createdBy: req.user._id,
    });
  });

  if (errors.some((e) => e.message === 'Escola não informada')) {
    return res.status(422).json({ success: false, message: 'Foram encontrados erros de validação', errors });
  }
  if (docs.length) await Result.insertMany(docs, { ordered: false });
  await logAction({ req, moduleKey: MODULES.EDUCATION_ANALYTICS, action: 'import.confirm', entityType: 'EducationResult', entityId: importBatch, metadata: { totalRows: rows.length, imported: docs.length, errors } });
  res.json({ success: true, importBatch, imported: docs.length, warnings: errors });
});

exports.dashboard = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.assessmentId) filter.assessment = req.query.assessmentId;
  if (req.query.year) filter.year = Number(req.query.year);
  if (req.query.period) filter.period = req.query.period;
  if (req.query.school) filter.schoolName = new RegExp(req.query.school, 'i');
  if (req.query.className) filter.className = req.query.className;

  const results = await Result.find(filter).lean();
  const criteria = await getCriteria();
  const schools = new Map();
  const levels = {};
  let expected = 0;
  let evaluated = 0;

  for (const r of results) {
    expected += r.expectedStudents || 0;
    evaluated += r.evaluatedStudents || 0;
    const level = r.proficiencyLevel || 'Não informado';
    levels[level] = (levels[level] || 0) + Math.max(1, r.evaluatedStudents || 0);
    if (!schools.has(r.schoolName)) schools.set(r.schoolName, { schoolName: r.schoolName, expectedStudents: 0, evaluatedStudents: 0, initialCount: 0, criticalClasses: [] });
    const s = schools.get(r.schoolName);
    s.expectedStudents += r.expectedStudents || 0;
    s.evaluatedStudents += r.evaluatedStudents || 0;
    if (/inicial|pré|pre|nao leitor|não leitor/i.test(level)) s.initialCount += Math.max(1, r.evaluatedStudents || 0);
    if (r.className && /inicial|crítico|critico/i.test(level) && !s.criticalClasses.includes(r.className)) s.criticalClasses.push(r.className);
  }

  const classifiedSchools = Array.from(schools.values()).map((s) => ({ ...s, ...classifySchool(s, criteria) }));
  res.json({
    success: true,
    indicators: {
      totalSchools: schools.size,
      totalStudents: Math.max(expected, evaluated),
      expectedStudents: expected,
      evaluatedStudents: evaluated,
      participationPct: expected > 0 ? Number(((evaluated / expected) * 100).toFixed(2)) : 0,
      levels: Object.entries(levels).map(([name, value]) => ({ name, value })),
    },
    prioritySchools: classifiedSchools.sort((a, b) => ['alta','atencao','monitoramento','satisfatoria'].indexOf(a.priority) - ['alta','atencao','monitoramento','satisfatoria'].indexOf(b.priority)).slice(0, 20),
  });
});

exports.getCriteria = asyncHandler(async (_req, res) => {
  const criteria = await getCriteria();
  res.json({ success: true, criteria });
});

exports.updateCriteria = asyncHandler(async (req, res) => {
  await PriorityCriteria.updateMany({}, { active: false });
  const criteria = await PriorityCriteria.create({ ...req.body, active: true, updatedBy: req.user._id });
  await logAction({ req, moduleKey: MODULES.EDUCATION_ANALYTICS, action: 'priority.criteria.update', entityType: 'EducationPriorityCriteria', entityId: criteria._id, metadata: req.body });
  res.json({ success: true, criteria });
});
