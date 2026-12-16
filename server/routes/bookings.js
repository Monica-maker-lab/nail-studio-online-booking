const router = require('express').Router();
const { DateTime } = require('luxon');
const pool = require('../db');
const msg = require('../messages');
const config = require('../config');
const { computeSlots } = require('../logic/slots');
const { validateBooking, normalizeEmail } = require('../logic/validation');
const { generateCode } = require('../logic/bookingCode');

const ZONE = 'Europe/Berlin';

// POST /api/bookings: Termin buchen (FA-05 bis FA-09)
router.post('/', async (req, res, next) => {
  const { errors, values } = validateBooking(req.body || {});
  const start = DateTime.fromISO(values.start, { zone: ZONE });
  if (errors.length > 0 || !start.isValid) {
    return res.status(400).json({ code: 'M-02', message: msg.M02, fields: errors });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const sv = await client.query(
      'SELECT id, name, price_cents, duration_min FROM service WHERE id = $1 AND active',
      [values.serviceId]);
    if (sv.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Dienstleistung nicht gefunden.' });
    }
    const service = sv.rows[0];

    // FA-07 / FA-10: Verfügbarkeit beim Absenden erneut prüfen
    const [wh, bk, bl] = await Promise.all([
      client.query('SELECT weekday, start_time, end_time, closed FROM working_hours'),
      client.query("SELECT start_ts, end_ts FROM booking " +
                   "WHERE status IN ('gebucht', 'abgeschlossen_bezahlt') AND end_ts > now()"),
      client.query('SELECT start_ts, end_ts FROM blocked_period WHERE end_ts > now()')
    ]);
    const days = computeSlots({
      now: new Date(),
      durationMin: service.duration_min,
      workingHours: wh.rows,
      bookings: bk.rows,
      blocked: bl.rows
    });
    const wanted = start.toMillis();
    const isFree = days.some(d => d.times.some(t => DateTime.fromISO(t.start).toMillis() === wanted));
    if (!isFree) {
      await client.query('ROLLBACK');
      return res.status(409).json({ code: 'M-03', message: msg.M03 });
    }

    // Speichern. Die Datenbank-Regel "keine_ueberschneidung" fängt gleichzeitige Buchungen ab (FA-09).
    const end = start.plus({ minutes: service.duration_min });
    let booking = null;
    for (let versuch = 0; versuch < 5 && !booking; versuch++) {
      await client.query('SAVEPOINT einfuegen');
      try {
        const r = await client.query(
          'INSERT INTO booking (code, service_id, start_ts, end_ts, first_name, last_name, ' +
          'email, phone, note, price_cents) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING code',
          [generateCode(), service.id, start.toJSDate(), end.toJSDate(), values.firstName,
           values.lastName, values.email, values.phone, values.note, service.price_cents]);
        booking = r.rows[0];
        await client.query('RELEASE SAVEPOINT einfuegen');
      } catch (e) {
        await client.query('ROLLBACK TO SAVEPOINT einfuegen');
        if (e.code === '23505') continue; // Buchungscode schon vergeben: neuen Code versuchen
        throw e;
      }
    }
    if (!booking) throw new Error('Kein freier Buchungscode gefunden');

    await client.query('COMMIT');
    res.status(201).json({
      code: booking.code,
      message: msg.M01(booking.code),
      service: service.name,
      start: start.toISO(),
      end: end.toISO(),
      priceCents: service.price_cents,
      address: config.studioAdresse
    });
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    if (e.code === '23P01') { // verletzt die Regel "keine_ueberschneidung"
      return res.status(409).json({ code: 'M-03', message: msg.M03 });
    }
    next(e);
  } finally {
    client.release();
  }
});

// POST /api/bookings/cancel: stornieren mit Buchungscode und E-Mail (FA-10 bis FA-12)
router.post('/cancel', async (req, res, next) => {
  const body = req.body || {};
  const code = String(body.code || '').trim().toUpperCase();
  const email = normalizeEmail(body.email);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const r = await client.query(
      'SELECT id, status, start_ts, reward_id FROM booking WHERE code = $1 AND email = $2 FOR UPDATE',
      [code, email]);
    if (r.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ code: 'M-07', message: msg.M07 });
    }
    const b = r.rows[0];

    if (b.status !== 'gebucht') { // Annahme A-07 / A-15
      await client.query('ROLLBACK');
      return res.status(409).json({
        code: 'NICHT_STORNIERBAR',
        message: 'Dieser Termin kann nicht storniert werden.'
      });
    }

    const stundenBisTermin = (new Date(b.start_ts).getTime() - Date.now()) / 3600000;
    if (stundenBisTermin < 24) { // FA-11
      await client.query('ROLLBACK');
      return res.status(409).json({ code: 'M-05', message: msg.M05 });
    }

    await client.query("UPDATE booking SET status = 'storniert' WHERE id = $1", [b.id]);
    if (b.reward_id) { // FA-12: eingelöste Belohnung wird wieder verfügbar
      await client.query("UPDATE reward SET status = 'verfuegbar' WHERE id = $1", [b.reward_id]);
    }
    await client.query('COMMIT');
    res.json({ code: 'M-04', message: msg.M04 });
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    next(e);
  } finally {
    client.release();
  }
});

module.exports = router;