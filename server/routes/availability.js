const router = require('express').Router();
const pool = require('../db');
const { computeSlots } = require('../logic/slots');

router.get('/', async (req, res, next) => {
  try {
    const serviceId = Number(req.query.serviceId);
    if (!Number.isInteger(serviceId)) {
      return res.status(400).json({ message: 'Ungültige Anfrage.' });
    }

    const sv = await pool.query(
      'SELECT id, name, price_cents AS "priceCents", duration_min AS "durationMin" ' +
      'FROM service WHERE id = $1 AND active', [serviceId]);
    if (sv.rowCount === 0) {
      return res.status(404).json({ message: 'Dienstleistung nicht gefunden.' });
    }

    const [wh, bk, bl] = await Promise.all([
      pool.query('SELECT weekday, start_time, end_time, closed FROM working_hours'),
      pool.query("SELECT start_ts, end_ts FROM booking " +
                 "WHERE status IN ('gebucht', 'abgeschlossen_bezahlt') AND end_ts > now()"),
      pool.query('SELECT start_ts, end_ts FROM blocked_period WHERE end_ts > now()')
    ]);

    const days = computeSlots({
      now: new Date(),
      durationMin: sv.rows[0].durationMin,
      workingHours: wh.rows,
      bookings: bk.rows,
      blocked: bl.rows
    });
    res.json({ service: sv.rows[0], days });
  } catch (e) {
    next(e);
  }
});

module.exports = router;