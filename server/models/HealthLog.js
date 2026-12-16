const mongoose = require('mongoose');

const TYPES = ['weight', 'bloodPressure', 'heartRate', 'bloodSugar', 'sleep', 'water'];

const healthLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: TYPES, required: true },
    value: { type: Number, required: true },
    value2: Number, // diastolic for blood pressure
    note: { type: String, default: '' },
    recordedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

healthLogSchema.index({ user: 1, type: 1, recordedAt: -1 });

module.exports = mongoose.model('HealthLog', healthLogSchema);
module.exports.TYPES = TYPES;
