const mongoose = require('mongoose');

const priorityCriteriaSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Critério padrão' },
    active: { type: Boolean, default: true, index: true },
    minParticipationHighPriority: { type: Number, default: 70 },
    maxInitialLevelSatisfactory: { type: Number, default: 25 },
    initialLevelHighPriority: { type: Number, default: 50 },
    noEvolutionHighPriority: { type: Boolean, default: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EducationPriorityCriteria', priorityCriteriaSchema);
