const router = require('express').Router();
const Medicine = require('../models/Medicine');
const DoseLog = require('../models/DoseLog');
const Routine = require('../models/Routine');
const HealthLog = require('../models/HealthLog');
const ah = require('../utils/asyncHandler');
const { lastNDays, dayOfWeek } = require('../utils/date');
const { buildDaySchedule, adherenceByDay, resolveDate } = require('../utils/schedule');

const sumRate = (rows) => {
  const expected = rows.reduce((s, r) => s + r.expected, 0);
  const taken = rows.reduce((s, r) => s + r.taken, 0);
  return expected ? Math.round((taken / expected) * 100) : null;
};

router.get('/', ah(async (req, res) => {
  const today = resolveDate(req.query.date);
  const days30 = lastNDays(30, today);
  const uid = req.user._id;

  const [meds, logs, routines, latest] = await Promise.all([
    Medicine.find({ user: uid, active: true }),
    DoseLog.find({ user: uid, date: { $gte: days30[0], $lte: today } }),
    Routine.find({ user: uid, active: true }),
    Promise.all(HealthLog.TYPES.map((type) => HealthLog.findOne({ user: uid, type }).sort({ recordedAt: -1 }))),
  ]);

  const todayDoses = buildDaySchedule(meds, logs, today);
  const trend30 = adherenceByDay(meds, logs, days30, today);
  const trend7 = trend30.slice(-7);

  const routinesToday = routines.filter((r) => (r.days.length ? r.days : [0, 1, 2, 3, 4, 5, 6]).includes(dayOfWeek(today)));

  const formCounts = meds.reduce((acc, m) => ({ ...acc, [m.form]: (acc[m.form] || 0) + 1 }), {});

  res.json({
    date: today,
    todayDoses,
    summary: {
      dosesTotal: todayDoses.length,
      dosesTaken: todayDoses.filter((d) => d.status === 'taken').length,
      dosesSkipped: todayDoses.filter((d) => d.status === 'skipped').length,
      activeMedicines: meds.length,
      adherence7: sumRate(trend7),
      adherence30: sumRate(trend30),
      routinesTotal: routinesToday.length,
      routinesDone: routinesToday.filter((r) => r.completions.includes(today)).length,
    },
    trend7,
    lowStock: meds
      .filter((m) => m.stock <= m.refillThreshold)
      .map((m) => ({
        _id: m._id, name: m.name, stock: m.stock, color: m.color, dosage: m.dosage,
        daysLeft: m.times.length ? Math.floor(m.stock / m.times.length) : null,
      })),
    medicinesByForm: Object.entries(formCounts).map(([name, value]) => ({ name, value })),
    latestVitals: latest.filter(Boolean),
  });
}));

module.exports = router;
