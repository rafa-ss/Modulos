const mongoose = require('mongoose');

const educationAssessmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    type: { type: String, default: 'Avaliação Educacional' },
    year: { type: Number, index: true },
    period: { type: String, default: '' },
    description: { type: String, default: '' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EducationAssessment', educationAssessmentSchema);
