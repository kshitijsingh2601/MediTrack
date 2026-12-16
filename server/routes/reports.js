const router = require('express').Router();
const Medicine = require('../models/Medicine');
const DoseLog = require('../models/DoseLog');
const Routine = require('../models/Routine');
const ah = require('../utils/asyncHandler');
const { lastNDays, dayOfWeek } = require('../utils/date');
const { adherenceByDay, buildDaySchedule, resolveDate } = require('../utils/schedule');

const partOfDay = (time) => {
  const h = Number(time.slice(0, 2));
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  if (h < 21) return 'Evening';
  return 'Night';
};

router.get('/', ah(async (req, res) => {
  const today = resolveDate(req.query.date);
  const range = [7, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
  const keys = lastNDays(range, today);
  const uid = req.user._id;

  const [meds, logs, routines] = await Promise.all([
    Medicine.find({ user: uid }),
    DoseLog.find({ user: uid, date: { $gte: keys[0], $lte: today } }),
    Routine.find({ user: uid, active: true }),
  ]);
  const activeMeds = meds.filter((m) => m.active);

  const daily = adherenceByDay(activeMeds, logs, keys, today);
  const totals = daily.reduce(
    (t, d) => ({
      expected: t.expected + d.expected,
      taken: t.taken + d.taken,
      skipped: t.skipped + d.skipped,
      missed: t.missed + d.missed,
      pending: t.pending + d.pending,
    }),
    { expected: 0, taken: 0, skipped: 0, missed: 0, pending: 0 }
  );

  // Per medicine + time of day, from every scheduled dose in range
  const perMed = {};
  const tod = { Morning: { taken: 0, expected: 0 }, Afternoon: { taken: 0, expected: 0 }, Evening: { taken: 0, expected: 0 }, Night: { taken: 0, expected: 0 } };
  keys.forEach((date) => {
    buildDaySchedule(activeMeds, logs, date).forEach((d) => {
      if (date === today && d.status === 'pending') return; // don't penalise the rest of today
      const id = String(d.medicineId);
      perMed[id] = perMed[id] || { name: d.name, color: d.color, expected: 0, taken: 0 };
      perMed[id].expected += 1;
      const slot = tod[partOfDay(d.time)];
      slot.expected += 1;
      if (d.status === 'taken') {
        perMed[id].taken += 1;
        slot.taken += 1;
      }
    });
  });

  const routineRows = routines.map((r) => {
    const days = r.days.length ? r.days : [0, 1, 2, 3, 4, 5, 6];
    const sched = keys.filter((k) => days.includes(dayOfWeek(k)));
    const done = sched.filter((k) => r.completions.includes(k)).length;
    return { name: r.title, category: r.category, done, expected: sched.length, rate: sched.length ? Math.round((done / sched.length) * 100) : 0 };
  });

  const rated = daily.filter((d) => d.rate !== null);
  const best = rated.reduce((b, d) => (!b || d.rate > b.rate ? d : b), null);
  let perfectStreak = 0;
  for (let i = daily.length - 1; i >= 0; i--) {
    const d = daily[i];
    if (d.date === today && d.pending) continue;
    if (d.expected && d.taken === d.expected) perfectStreak += 1;
    else if (d.expected) break;
  }

  res.json({
    range,
    daily,
    totals: {
      ...totals,
      adherence: totals.expected - totals.pending ? Math.round((totals.taken / (totals.expected - totals.pending)) * 100) : null,
    },
    perMedicine: Object.values(perMed)
      .map((m) => ({ ...m, rate: m.expected ? Math.round((m.taken / m.expected) * 100) : 0 }))
      .sort((a, b) => b.rate - a.rate),
    timeOfDay: Object.entries(tod).map(([name, v]) => ({ name, ...v, rate: v.expected ? Math.round((v.taken / v.expected) * 100) : 0 })),
    routines: routineRows,
    highlights: { bestDay: best, perfectStreak },
  });
}));

module.exports = router;
