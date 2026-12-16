const router = require('express').Router();
const Medicine = require('../models/Medicine');
const DoseLog = require('../models/DoseLog');
const ah = require('../utils/asyncHandler');
const { toKey } = require('../utils/date');

const FIELDS = ['name', 'dosage', 'form', 'times', 'days', 'startDate', 'endDate', 'withFood',
  'instructions', 'prescribedBy', 'stock', 'refillThreshold', 'color', 'active'];

const pick = (body) => FIELDS.reduce((o, f) => (body[f] !== undefined ? { ...o, [f]: body[f] } : o), {});

function clean(data) {
  if (Array.isArray(data.times)) {
    data.times = [...new Set(data.times.filter((t) => /^\d{2}:\d{2}$/.test(t)))].sort();
  }
  if (Array.isArray(data.days)) data.days = [...new Set(data.days.map(Number))].sort();
  return data;
}

router.get('/', ah(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.active === 'true') filter.active = true;
  const meds = await Medicine.find(filter).sort({ active: -1, name: 1 });
  res.json(meds);
}));

router.get('/:id', ah(async (req, res) => {
  const med = await Medicine.findOne({ _id: req.params.id, user: req.user._id });
  if (!med) return res.status(404).json({ message: 'Medicine not found' });
  res.json(med);
}));

router.post('/', ah(async (req, res) => {
  const data = clean(pick(req.body));
  if (!data.name) return res.status(400).json({ message: 'Medicine name is required' });
  if (!data.times || !data.times.length) return res.status(400).json({ message: 'Add at least one dose time' });
  if (!data.startDate) data.startDate = toKey();
  const med = await Medicine.create({ ...data, user: req.user._id });
  res.status(201).json(med);
}));

router.put('/:id', ah(async (req, res) => {
  const data = clean(pick(req.body));
  if (data.times && !data.times.length) return res.status(400).json({ message: 'Add at least one dose time' });
  const med = await Medicine.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    data,
    { new: true, runValidators: true }
  );
  if (!med) return res.status(404).json({ message: 'Medicine not found' });
  res.json(med);
}));

router.post('/:id/refill', ah(async (req, res) => {
  const qty = Number(req.body.quantity);
  if (!qty || qty <= 0) return res.status(400).json({ message: 'Enter a quantity greater than 0' });
  const med = await Medicine.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $inc: { stock: qty } },
    { new: true }
  );
  if (!med) return res.status(404).json({ message: 'Medicine not found' });
  res.json(med);
}));

router.delete('/:id', ah(async (req, res) => {
  const med = await Medicine.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!med) return res.status(404).json({ message: 'Medicine not found' });
  await DoseLog.deleteMany({ medicine: med._id });
  res.json({ message: 'Medicine deleted' });
}));

module.exports = router;
