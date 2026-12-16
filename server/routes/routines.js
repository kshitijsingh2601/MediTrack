const router = require('express').Router();
const Routine = require('../models/Routine');
const ah = require('../utils/asyncHandler');
const { addDays, dayOfWeek, isValidKey } = require('../utils/date');
const { resolveDate } = require('../utils/schedule');

const FIELDS = ['title', 'category', 'time', 'days', 'notes', 'active'];
const pick = (body) => FIELDS.reduce((o, f) => (body[f] !== undefined ? { ...o, [f]: body[f] } : o), {});

const scheduled = (r, key) => (r.days && r.days.length ? r.days : [0, 1, 2, 3, 4, 5, 6]).includes(dayOfWeek(key));

function streakOf(routine, today) {
  const done = new Set(routine.completions);
  let streak = 0;
  let key = today;
  // If today isn't done yet, the streak is still alive from yesterday
  if (scheduled(routine, key) && !done.has(key)) key = addDays(key, -1);
  for (let i = 0; i < 366; i++) {
    if (scheduled(routine, key)) {
      if (done.has(key)) streak += 1;
      else break;
    }
    key = addDays(key, -1);
  }
  return streak;
}

function decorate(routine, today) {
  const obj = routine.toObject();
  obj.streak = streakOf(routine, today);
  obj.scheduledToday = scheduled(routine, today);
  obj.completedToday = routine.completions.includes(today);
  return obj;
}

router.get('/', ah(async (req, res) => {
  const today = resolveDate(req.query.date);
  const routines = await Routine.find({ user: req.user._id }).sort({ time: 1, title: 1 });
  res.json(routines.map((r) => decorate(r, today)));
}));

router.post('/', ah(async (req, res) => {
  const data = pick(req.body);
  if (!data.title) return res.status(400).json({ message: 'Routine name is required' });
  const routine = await Routine.create({ ...data, user: req.user._id });
  res.status(201).json(decorate(routine, resolveDate(req.query.date)));
}));

router.put('/:id', ah(async (req, res) => {
  const routine = await Routine.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    pick(req.body),
    { new: true, runValidators: true }
  );
  if (!routine) return res.status(404).json({ message: 'Routine not found' });
  res.json(decorate(routine, resolveDate(req.query.date)));
}));

router.post('/:id/toggle', ah(async (req, res) => {
  const { date } = req.body;
  if (!isValidKey(date)) return res.status(400).json({ message: 'A valid date is required' });
  const routine = await Routine.findOne({ _id: req.params.id, user: req.user._id });
  if (!routine) return res.status(404).json({ message: 'Routine not found' });
  const i = routine.completions.indexOf(date);
  if (i >= 0) routine.completions.splice(i, 1);
  else routine.completions.push(date);
  await routine.save();
  res.json(decorate(routine, resolveDate(req.query.date || date)));
}));

router.delete('/:id', ah(async (req, res) => {
  const routine = await Routine.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!routine) return res.status(404).json({ message: 'Routine not found' });
  res.json({ message: 'Routine deleted' });
}));

module.exports = router;
