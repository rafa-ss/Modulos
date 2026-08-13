const mongoose = require('mongoose');

const educationResultSchema = new mongoose.Schema(
  {
    assessment: { type: mongoose.Schema.Types.ObjectId, ref: 'EducationAssessment', index: true },
    assessmentName: { type: String, default: '', index: true },
    year: { type: Number, index: true },
    period: { type: String, default: '', index: true },
    schoolName: { type: String, required: true, trim: true, index: true },
    className: { type: String, default: '', index: true },
    studentName: { type: String, default: '', index: true },
    expectedStudents: { type: Number, default: 0 },
    evaluatedStudents: { type: Number, default: 0 },
    proficiencyLevel: { type: String, default: '', index: true },
    score: { type: Number, default: null },
    rowData: { type: mongoose.Schema.Types.Mixed, default: {} },
    importBatch: { type: String, default: '', index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EducationResult', educationResultSchema);
