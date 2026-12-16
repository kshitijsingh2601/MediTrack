const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    dosage: { type: String, default: '' },
    form: {
      type: String,
      enum: ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Drops', 'Inhaler', 'Cream', 'Other'],
      default: 'Tablet',
    },
    times: { type: [String], default: ['08:00'] },
    days: { type: [Number], default: [0, 1, 2, 3, 4, 5, 6] },
    startDate: { type: String, required: true },
    endDate: { type: String, default: '' },
    withFood: {
      type: String,
      enum: ['Before food', 'After food', 'With food', 'Any time'],
      default: 'Any time',
    },
    instructions: { type: String, default: '' },
    prescribedBy: { type: String, default: '' },
    stock: { type: Number, default: 0, min: 0 },
    refillThreshold: { type: Number, default: 5, min: 0 },
    color: { type: String, default: '#12877f' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Medicine', medicineSchema);
