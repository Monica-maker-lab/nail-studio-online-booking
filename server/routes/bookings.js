
const router = require('express').Router();
const { DateTime } = require('luxon');
const pool = require('../db');
const msg = require('../messages');
const config = require('../config');
const { computeSlots } = require('../logic/slots');
const { validateBooking, normalizeEmail } = require('../logic/validation');
const { generateCode } = require('../logic/bookingCode');

const ZONE = 'Europe/Berlin';

// POST /api/bookings
router.post('/', async (req, res, next) => {
  const { errors, values } = validateBooking(req.body || {});
  const start = DateTime.fromISO(values.start, { zone: ZONE });

  if (errors.length > 0 || !start.isValid) {
    return res.status(400).json({
      code: 'M-02',
      message: msg.M02,
      fields: errors
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Vérifier si le client est connecté.
    let account = null;

    if (req.session.accountId) {
      const accountResult = await client.query(
        `SELECT id, email, first_name, last_name, phone
         FROM account WHERE id = $1`,
        [req.session.accountId]
      );

      if (accountResult.rowCount === 0) {
        await client.query('ROLLBACK');
        return res.status(401).json({
          message: 'Bitte melden Sie sich erneut an.'
        });
      }

      account = accountResult.rows[0];
    }

    // Récupérer la prestation.
    const serviceResult = await client.query(
      `SELECT id, name, price_cents, duration_min
       FROM service WHERE id = $1 AND active`,
      [values.serviceId]
    );

    if (serviceResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        message: 'Dienstleistung nicht gefunden.'
      });
    }

    const service = serviceResult.rows[0];

    // Vérifier à nouveau la disponibilité.
    const wh = await client.query(
      'SELECT weekday, start_time, end_time, closed FROM working_hours'
    );

    const bk = await client.query(
      `SELECT start_ts, end_ts FROM booking
       WHERE status IN ('gebucht', 'abgeschlossen_bezahlt')
       AND end_ts > now()`
    );

    const bl = await client.query(
      'SELECT start_ts, end_ts FROM blocked_period WHERE end_ts > now()'
    );

    const days = computeSlots({
      now: new Date(),
      durationMin: service.duration_min,
      workingHours: wh.rows,
      bookings: bk.rows,
      blocked: bl.rows
    });

    const wanted = start.toMillis();

    const isFree = days.some(day =>
      day.times.some(time =>
        DateTime.fromISO(time.start).toMillis() === wanted
      )
    );

    if (!isFree) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        code: 'M-03',
        message: msg.M03
      });
    }

    // Pour un client connecté, utiliser les données de son compte.
    const customer = account
      ? {
          firstName: account.first_name,
          lastName: account.last_name,
          email: account.email,
          phone: account.phone
        }
      : values;

    let finalPrice = service.price_cents;
    let rewardId = null;

    // Vérifier et appliquer une récompense si elle a été sélectionnée.
    if (req.body.rewardId) {
      if (!account) {
        await client.query('ROLLBACK');
        return res.status(401).json({
          message: 'Bitte melden Sie sich an, um Belohnungen einzulösen.'
        });
      }

      const rewardResult = await client.query(
        `SELECT id, milestone, type, status
         FROM reward
         WHERE id = $1 AND email = $2
         FOR UPDATE`,
        [Number(req.body.rewardId), account.email]
      );

      if (rewardResult.rowCount === 0 ||
          rewardResult.rows[0].status !== 'verfuegbar') {
        await client.query('ROLLBACK');
        return res.status(400).json({
          message: 'Diese Belohnung ist nicht verfügbar.'
        });
      }

      const reward = rewardResult.rows[0];

      if (reward.type === 'GRATIS') {
        if (service.price_cents > 4000) {
          await client.query('ROLLBACK');
          return res.status(400).json({
            message: 'Diese kostenlose Behandlung gilt nur bis 40 Euro.'
          });
        }

        finalPrice = 0;

      } else if (reward.type === 'RABATT_10') {
        finalPrice = Math.round(service.price_cents * 0.9);

      } else {
        await client.query('ROLLBACK');
        return res.status(400).json({
          message: 'Ungültige Belohnung.'
        });
      }

      await client.query(
        `UPDATE reward SET status = 'eingeloest'
         WHERE id = $1`,
        [reward.id]
      );

      rewardId = reward.id;
    }

    // Créer la réservation.
    const end = start.plus({ minutes: service.duration_min });
    let booking = null;

    for (let attempt = 0; attempt < 5 && !booking; attempt++) {
      await client.query('SAVEPOINT einfuegen');

      try {
        const result = await client.query(
          `INSERT INTO booking
           (code, service_id, start_ts, end_ts, first_name, last_name,
            email, phone, note, price_cents, account_id, reward_id)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
           RETURNING code`,
          [
            generateCode(),
            service.id,
            start.toJSDate(),
            end.toJSDate(),
            customer.firstName,
            customer.lastName,
            customer.email,
            customer.phone,
            values.note,
            finalPrice,
            account ? account.id : null,
            rewardId
          ]
        );

        booking = result.rows[0];
        await client.query('RELEASE SAVEPOINT einfuegen');

      } catch (error) {
        await client.query('ROLLBACK TO SAVEPOINT einfuegen');

        if (error.code === '23505') continue;
        throw error;
      }
    }

    if (!booking) {
      throw new Error('Kein freier Buchungscode gefunden');
    }

    await client.query('COMMIT');

    res.status(201).json({
      code: booking.code,
      message: msg.M01(booking.code),
      service: service.name,
      start: start.toISO(),
      end: end.toISO(),
      priceCents: finalPrice,
      address: config.studioAdresse
    });

  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});

    if (error.code === '23P01') {
      return res.status(409).json({
        code: 'M-03',
        message: msg.M03
      });
    }

    next(error);

  } finally {
    client.release();
  }
});

// POST /api/bookings/cancel
router.post('/cancel', async (req, res, next) => {
  const body = req.body || {};
  const code = String(body.code || '').trim().toUpperCase();
  const email = normalizeEmail(body.email);

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await client.query(
      `SELECT id, status, start_ts, reward_id
       FROM booking
       WHERE code = $1 AND email = $2
       FOR UPDATE`,
      [code, email]
    );

    if (result.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        code: 'M-07',
        message: msg.M07
      });
    }

    const booking = result.rows[0];

    if (booking.status !== 'gebucht') {
      await client.query('ROLLBACK');
      return res.status(409).json({
        code: 'NICHT_STORNIERBAR',
        message: 'Dieser Termin kann nicht storniert werden.'
      });
    }

    const hoursUntilAppointment =
      (new Date(booking.start_ts).getTime() - Date.now()) / 3600000;

    if (hoursUntilAppointment < 24) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        code: 'M-05',
        message: msg.M05
      });
    }

    await client.query(
      `UPDATE booking SET status = 'storniert' WHERE id = $1`,
      [booking.id]
    );

    // Restituer la récompense après annulation.
    if (booking.reward_id) {
      await client.query(
        `UPDATE reward SET status = 'verfuegbar'
         WHERE id = $1`,
        [booking.reward_id]
      );
    }

    await client.query('COMMIT');

    res.json({
      code: 'M-04',
      message: msg.M04
    });

  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    next(error);

  } finally {
    client.release();
  }
});

module.exports = router;
