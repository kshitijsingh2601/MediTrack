// Creates a demo account with 30 days of realistic history.
// Usage: npm run seed   ->  demo@meditrack.app / demo1234
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Medicine = require('./models/Medicine');
const DoseLog = require('./models/DoseLog');
const Routine = require('./models/Routine');
const HealthLog = require('./models/HealthLog');
const { toKey, lastNDays, dayOfWeek } = require('./utils/date');
const { buildDaySchedule } = require('./utils/schedule');

const rand = (min, max) => Math.random() * (max - min) + min;

async function seed() {
  await connectDB();
  const email = 'demo@meditrack.app';
  const old = await User.findOne({ email });
  if (old) {
    await Promise.all([
      Medicine.deleteMany({ user: old._id }), DoseLog.deleteMany({ user: old._id }),
      Routine.deleteMany({ user: old._id }), HealthLog.deleteMany({ user: old._id }),
    ]);
    await old.deleteOne();
  }

  const user = await User.create({
    name: 'Aarav Sharma', email, password: 'demo1234', age: 34, gender: 'Male', bloodGroup: 'B+',
    heightCm: 175, conditions: 'Type 2 diabetes, mild hypertension', allergies: 'Penicillin',
    emergencyName: 'Priya Sharma', emergencyPhone: '+91 98765 43210', doctorName: 'Dr. Mehta', doctorPhone: '+91 22 4000 1234',
  });

  const today = toKey();
  const days = lastNDays(30, today);
  const start = days[0];

  const meds = await Medicine.insertMany([
    { user: user._id, name: 'Metformin', dosage: '500 mg', form: 'Tablet', times: ['08:00', '20:00'], startDate: start, withFood: 'After food', stock: 38, refillThreshold: 10, color: '#12877f', prescribedBy: 'Dr. Mehta' },
    { user: user._id, name: 'Amlodipine', dosage: '5 mg', form: 'Tablet', times: ['09:00'], startDate: start, withFood: 'Any time', stock: 4, refillThreshold: 7, color: '#3b6fd8', prescribedBy: 'Dr. Mehta' },
    { user: user._id, name: 'Vitamin D3', dosage: '60,000 IU', form: 'Capsule', times: ['10:00'], days: [0], startDate: start, withFood: 'With food', stock: 6, refillThreshold: 2, color: '#e3a018' },
    { user: user._id, name: 'Omega-3', dosage: '1000 mg', form: 'Capsule', times: ['13:30'], startDate: start, withFood: 'With food', stock: 52, refillThreshold: 10, color: '#8a63d2' },
    { user: user._id, name: 'Cough syrup', dosage: '10 ml', form: 'Syrup', times: ['22:00'], startDate: days[22], endDate: toKey(new Date(Date.now() + 3 * 86400000)), withFood: 'After food', stock: 9, refillThreshold: 3, color: '#d9534f', instructions: 'Shake well' },
  ]);

  // Dose history: ~88% taken, some skipped, some missed. Today only up to now.
  const nowHM = new Date().toTimeString().slice(0, 5);
  const logs = [];
  days.forEach((date) => {
    buildDaySchedule(meds, [], date).forEach((d) => {
      if (date === today && d.time > nowHM) return;
      const r = Math.random();
      if (r < 0.88) logs.push({ user: user._id, medicine: d.medicineId, date, time: d.time, status: 'taken', takenAt: new Date(`${date}T${d.time}:00`) });
      else if (r < 0.94) logs.push({ user: user._id, medicine: d.medicineId, date, time: d.time, status: 'skipped' });
    });
  });
  await DoseLog.insertMany(logs);

  const completions = (p, d = [0, 1, 2, 3, 4, 5, 6]) =>
    days.filter((k) => k !== today && d.includes(dayOfWeek(k)) && Math.random() < p);

  await Routine.insertMany([
    { user: user._id, title: 'Morning walk', category: 'Exercise', time: '06:30', completions: completions(0.8) },
    { user: user._id, title: 'Drink 8 glasses of water', category: 'Hydration', time: '', completions: completions(0.7) },
    { user: user._id, title: 'Check blood sugar', category: 'Diet', time: '07:30', completions: completions(0.9) },
    { user: user._id, title: 'Yoga', category: 'Exercise', time: '18:00', days: [1, 3, 5], completions: completions(0.75, [1, 3, 5]) },
    { user: user._id, title: '10-minute meditation', category: 'Mindfulness', time: '21:30', completions: completions(0.6) },
    { user: user._id, title: 'Lights out by 11 pm', category: 'Sleep', time: '23:00', completions: completions(0.55) },
  ]);

  const health = [];
  let weight = 82.4;
  days.forEach((date, i) => {
    const at = (h) => new Date(`${date}T${h}:00`);
    weight += rand(-0.25, 0.15);
    if (i % 2 === 0) health.push({ user: user._id, type: 'weight', value: +weight.toFixed(1), recordedAt: at('07:00') });
    health.push({ user: user._id, type: 'bloodPressure', value: Math.round(rand(118, 138)), value2: Math.round(rand(76, 90)), recordedAt: at('08:30') });
    health.push({ user: user._id, type: 'heartRate', value: Math.round(rand(64, 82)), recordedAt: at('08:30') });
    health.push({ user: user._id, type: 'bloodSugar', value: Math.round(rand(98, 142)), note: 'Fasting', recordedAt: at('07:30') });
    health.push({ user: user._id, type: 'sleep', value: +rand(5.5, 8.2).toFixed(1), recordedAt: at('07:00') });
    health.push({ user: user._id, type: 'water', value: Math.round(rand(4, 10)), recordedAt: at('21:00') });
  });
  await HealthLog.insertMany(health);

  console.log('\nDemo data ready. Sign in with demo@meditrack.app / demo1234\n');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
