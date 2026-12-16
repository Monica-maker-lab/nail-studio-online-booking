const { DateTime } = require('luxon');

const ZONE = 'Europe/Berlin';
const RASTER_MIN = 30;        // Terminbeginn im 30-Minuten-Raster
const MIN_VORLAUF_H = 24;     // frühestens 24 Stunden im Voraus
const MAX_VORLAUF_TAGE = 60;  // spätestens 60 Tage im Voraus

function parseTime(t) {
  const [hour, minute] = t.split(':').map(Number);
  return { hour, minute };
}

// true, wenn [startMs, endMs) einen Eintrag der Liste überschneidet
function overlaps(startMs, endMs, list) {
  return list.some(x =>
    startMs < new Date(x.end_ts).getTime() && endMs > new Date(x.start_ts).getTime());
}

function computeSlots({ now, durationMin, workingHours, bookings, blocked }) {
  const nowDt = DateTime.fromJSDate(now, { zone: ZONE });
  const earliest = nowDt.plus({ hours: MIN_VORLAUF_H });
  const latest = nowDt.plus({ days: MAX_VORLAUF_TAGE });
  const days = [];

  for (let d = 0; d <= MAX_VORLAUF_TAGE + 1; d++) {
    const day = nowDt.startOf('day').plus({ days: d });
    const wh = workingHours.find(w => w.weekday === day.weekday);
    if (!wh || wh.closed) continue;

    const open = day.set(parseTime(wh.start_time));
    const close = day.set(parseTime(wh.end_time));
    const times = [];

    for (let start = open;
         start.plus({ minutes: durationMin }) <= close;
         start = start.plus({ minutes: RASTER_MIN })) {
      if (start < earliest || start > latest) continue;
      const end = start.plus({ minutes: durationMin });
      const s = start.toMillis();
      const e = end.toMillis();
      if (overlaps(s, e, bookings) || overlaps(s, e, blocked)) continue;
      times.push({ start: start.toISO(), label: start.toFormat('HH:mm') });
    }

    if (times.length > 0) days.push({ date: day.toISODate(), times });
  }
  return days;
}

module.exports = { computeSlots };