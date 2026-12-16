const mongoose = require('mongoose');

const routineSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Exercise', 'Hydration', 'Sleep', 'Diet', 'Mindfulness', 'Other'],
      default: 'Other',
    },
    time: { type: String, default: '' },
    days: { type: [Number], default: [0, 1, 2, 3, 4, 5, 6] },
    notes: { type: String, default: '' },
    completions: { type: [String], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Routine', routineSchema);
