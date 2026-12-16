const router = require('express').Router();
const HealthLog = require('../models/HealthLog');
const ah = require('../utils/asyncHandler');

const { TYPES } = HealthLog;

router.get('/', ah(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.type) filter.type = req.query.type;
  const days = Number(req.query.days);
  if (days > 0) filter.recordedAt = { $gte: new Date(Date.now() - days * 86400000) };
  const logs = await HealthLog.find(filter).sort({ recordedAt: 1 });
  res.json(logs);
}));

router.get('/latest', ah(async (req, res) => {
  const latest = await Promise.all(
    TYPES.map((type) => HealthLog.findOne({ user: req.user._id, type }).sort({ recordedAt: -1 }))
  );
  res.json(latest.filter(Boolean));
}));

router.post('/', ah(async (req, res) => {
  const { type, value, value2, note, recordedAt } = req.body;
  if (!TYPES.includes(type)) return res.status(400).json({ message: 'Choose a valid reading type' });
  if (value === undefined || value === '' || Number.isNaN(Number(value))) {
    return res.status(400).json({ message: 'Enter a numeric value' });
  }
  if (type === 'bloodPressure' && (value2 === undefined || value2 === '')) {
    return res.status(400).json({ message: 'Enter both systolic and diastolic values' });
  }
  const log = await HealthLog.create({
    user: req.user._id,
    type,
    value: Number(value),
    value2: value2 !== undefined && value2 !== '' ? Number(value2) : undefined,
    note,
    recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
  });
  res.status(201).json(log);
}));

router.delete('/:id', ah(async (req, res) => {
  const log = await HealthLog.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!log) return res.status(404).json({ message: 'Reading not found' });
  res.json({ message: 'Reading deleted' });
}));

module.exports = router;
