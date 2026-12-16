const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    age: Number,
    gender: { type: String, enum: ['', 'Female', 'Male', 'Other'], default: '' },
    bloodGroup: { type: String, default: '' },
    heightCm: Number,
    conditions: { type: String, default: '' },
    allergies: { type: String, default: '' },
    emergencyName: { type: String, default: '' },
    emergencyPhone: { type: String, default: '' },
    doctorName: { type: String, default: '' },
    doctorPhone: { type: String, default: '' },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function matchPassword(plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
