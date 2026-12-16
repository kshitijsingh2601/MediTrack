const { dayOfWeek, isValidKey, toKey } = require('./date');

function isScheduledOn(med, dateKey) {
  if (!med.active) return false;
  if (med.startDate && dateKey < med.startDate) return false;
  if (med.endDate && dateKey > med.endDate) return false;
  const days = med.days && med.days.length ? med.days : [0, 1, 2, 3, 4, 5, 6];
  return days.includes(dayOfWeek(dateKey));
}

function logKey(medId, date, time) {
  return `${medId}|${date}|${time}`;
}

// Build the list of doses for a single day, merged with logs
function buildDaySchedule(meds, logs, dateKey) {
  const logMap = new Map(logs.map((l) => [logKey(l.medicine, l.date, l.time), l]));
  const doses = [];
  meds.forEach((med) => {
    if (!isScheduledOn(med, dateKey)) return;
    (med.times || []).forEach((time) => {
      const log = logMap.get(logKey(med._id, dateKey, time));
      doses.push({
        medicineId: med._id,
        name: med.name,
        dosage: med.dosage,
        form: med.form,
        color: med.color,
        withFood: med.withFood,
        instructions: med.instructions,
        stock: med.stock,
        date: dateKey,
        time,
        status: log ? log.status : 'pending',
        takenAt: log ? log.takenAt : null,
      });
    });
  });
  return doses.sort((a, b) => a.time.localeCompare(b.time));
}

// Per-day adherence across a range of date keys
function adherenceByDay(meds, logs, dateKeys, todayKey = toKey()) {
  return dateKeys.map((date) => {
    const doses = buildDaySchedule(meds, logs, date);
    const taken = doses.filter((d) => d.status === 'taken').length;
    const skipped = doses.filter((d) => d.status === 'skipped').length;
    const pending = doses.filter((d) => d.status === 'pending').length;
    const missed = date < todayKey ? pending : 0;
    return {
      date,
      expected: doses.length,
      taken,
      skipped,
      missed,
      pending: date < todayKey ? 0 : pending,
      rate: doses.length ? Math.round((taken / doses.length) * 100) : null,
    };
  });
}

function resolveDate(q) {
  return isValidKey(q) ? q : toKey();
}

module.exports = { isScheduledOn, buildDaySchedule, adherenceByDay, resolveDate };
