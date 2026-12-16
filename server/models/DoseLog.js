const mongoose = require('mongoose');

const doseLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    status: { type: String, enum: ['taken', 'skipped'], required: true },
    takenAt: Date,
  },
  { timestamps: true }
);

doseLogSchema.index({ medicine: 1, date: 1, time: 1 }, { unique: true });
doseLogSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model('DoseLog', doseLogSchema);
