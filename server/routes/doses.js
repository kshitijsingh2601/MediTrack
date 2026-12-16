const router = require('express').Router();
const Medicine = require('../models/Medicine');
const DoseLog = require('../models/DoseLog');
const ah = require('../utils/asyncHandler');
const { buildDaySchedule, resolveDate } = require('../utils/schedule');
const { isValidKey } = require('../utils/date');

// Today's (or any day's) schedule
router.get('/', ah(async (req, res) => {
  const date = resolveDate(req.query.date);
  const [meds, logs] = await Promise.all([
    Medicine.find({ user: req.user._id, active: true }),
    DoseLog.find({ user: req.user._id, date }),
  ]);
  res.json({ date, doses: buildDaySchedule(meds, logs, date) });
}));

// Mark a dose taken / skipped / pending (pending removes the log)
router.post('/', ah(async (req, res) => {
  const { medicineId, date, time, status } = req.body;
  if (!medicineId || !isValidKey(date) || !time) {
    return res.status(400).json({ message: 'medicineId, date and time are required' });
  }
  if (!['taken', 'skipped', 'pending'].includes(status)) {
    return res.status(400).json({ message: 'Status must be taken, skipped or pending' });
  }
  const med = await Medicine.findOne({ _id: medicineId, user: req.user._id });
  if (!med) return res.status(404).json({ message: 'Medicine not found' });

  const existing = await DoseLog.findOne({ medicine: med._id, date, time });
  const wasTaken = existing && existing.status === 'taken';
  const willBeTaken = status === 'taken';

  if (status === 'pending') {
    if (existing) await existing.deleteOne();
  } else {
    await DoseLog.findOneAndUpdate(
      { medicine: med._id, date, time },
      { user: req.user._id, status, takenAt: willBeTaken ? new Date() : null },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  // Keep stock in sync with taken doses
  if (!wasTaken && willBeTaken) med.stock = Math.max(0, med.stock - 1);
  if (wasTaken && !willBeTaken) med.stock += 1;
  await med.save();

  res.json({ medicineId: med._id, date, time, status, stock: med.stock });
}));

router.get('/history', ah(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const logs = await DoseLog.find({ user: req.user._id })
    .sort({ date: -1, time: -1 })
    .limit(limit)
    .populate('medicine', 'name dosage color form');
  res.json(logs.filter((l) => l.medicine));
}));

module.exports = router;
