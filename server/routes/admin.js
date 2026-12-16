

const router = require('express').Router();
const pool = require('../db');
const bcrypt = require('bcryptjs');
const { updateRewards } = require('../logic/rewards');

// Vérifier que l'utilisateur est connecté comme administrateur.
function requireAdmin(req, res, next) {
  if (req.session.isAdmin !== true) {
    return res.status(401).json({
      message: 'Administrateur nicht angemeldet.'
    });
  }

  next();
}

// Connexion administrateur.
router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const adminEmail = String(process.env.ADMIN_EMAIL || '').toLowerCase();
    const adminHash = process.env.ADMIN_PASSWORD_HASH || '';

    if (!adminEmail || !adminHash ||
        email !== adminEmail ||
        !(await bcrypt.compare(password, adminHash))) {
      return res.status(401).json({
        message: 'E-Mail oder Passwort falsch.'
      });
    }

    req.session.regenerate((error) => {
      if (error) return next(error);

      req.session.isAdmin = true;

      req.session.save((saveError) => {
        if (saveError) return next(saveError);

        res.json({ message: 'Admin-Login erfolgreich.' });
      });
    });
  } catch (error) {
    next(error);
  }
});

// Déconnexion administrateur.
router.post('/logout', requireAdmin, (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('connect.sid');
    res.json({ message: 'Abgemeldet.' });
  });
});

// Vérifier la connexion administrateur.
router.get('/me', requireAdmin, (req, res) => {
  res.json({ isAdmin: true });
});

// Toutes les routes suivantes nécessitent une connexion administrateur.
router.use(requireAdmin);

// Liste des rendez-vous.
router.get('/bookings', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        b.id,
        b.first_name AS "firstName",
        b.last_name AS "lastName",
        b.email,
        b.phone,
        b.start_ts AS "start",
        b.end_ts AS "end",
        b.status,
        b.code AS "bookingCode",
        s.name AS "serviceName",
        b.price_cents AS "priceCents"
      FROM booking b
      JOIN service s ON s.id = b.service_id
      ORDER BY b.start_ts DESC
    `);

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

// Modifier le statut d'un rendez-vous.
router.patch('/bookings/:id/status', async (req, res, next) => {
  const id = Number(req.params.id);
  const status = req.body.status;

  if (!Number.isInteger(id) ||
      !['abgeschlossen_bezahlt', 'nicht_erschienen'].includes(status)) {
    return res.status(400).json({
      message: 'Ungültige Buchungs-ID oder Status.'
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await client.query(
      `SELECT id, email, status
       FROM booking
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (result.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        message: 'Termin nicht gefunden.'
      });
    }

    const booking = result.rows[0];

    if (booking.status !== 'gebucht') {
      await client.query('ROLLBACK');
      return res.status(409).json({
        message: 'Dieser Termin wurde bereits bearbeitet.'
      });
    }

    await client.query(
      'UPDATE booking SET status = $1 WHERE id = $2',
      [status, id]
    );

    if (status === 'abgeschlossen_bezahlt') {
      await updateRewards(client, booking.email);
    }

    await client.query('COMMIT');

    res.json({
      message: 'Terminstatus erfolgreich aktualisiert.'
    });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    next(error);
  } finally {
    client.release();
  }
});


// Administrateur: rendez-vous jederzeit stornieren.
router.patch('/bookings/:id/cancel', async (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'Ungültige Buchungs-ID.'
    });
  }

  let client;

  try {
    client = await pool.connect();
    await client.query('BEGIN');

    const result = await client.query(
      `SELECT id, status, reward_id AS "rewardId"
       FROM booking
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (result.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        message: 'Termin nicht gefunden.'
      });
    }

    const booking = result.rows[0];

    if (booking.status !== 'gebucht') {
      await client.query('ROLLBACK');
      return res.status(409).json({
        message: 'Dieser Termin kann nicht mehr storniert werden.'
      });
    }

    await client.query(
      `UPDATE booking
       SET status = 'storniert'
       WHERE id = $1`,
      [id]
    );

    // Eine verwendete Prämie wird wieder verfügbar.
    if (booking.rewardId !== null) {
      await client.query(
        `UPDATE reward
         SET status = 'verfuegbar'
         WHERE id = $1
           AND status = 'eingeloest'`,
        [booking.rewardId]
      );
    }

    await client.query('COMMIT');

    res.json({
      message: 'Termin erfolgreich storniert.'
    });
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {});
    }
    next(error);
  } finally {
    if (client) client.release();
  }
});

  // SERVICES: Liste aller Services für die Administration.
  router.get('/services', async (req, res, next) => {
    try {
      const result = await pool.query(`
        SELECT id, name, description,
               price_cents AS "priceCents",
               duration_min AS "durationMin",
               active
        FROM service
        ORDER BY id
      `);

      res.json(result.rows);
    } catch (error) {
      next(error);
    }
  });

  // Neuen Service erstellen.
  router.post('/services', async (req, res, next) => {
    try {
      const { name, description, priceCents, durationMin } = req.body;

      if (
        typeof name !== 'string' || !name.trim() ||
        !Number.isInteger(priceCents) || priceCents < 0 ||
        !Number.isInteger(durationMin) || durationMin <= 0 ||
        durationMin % 15 !== 0
      ) {
        return res.status(400).json({
          message: 'Ungültige Service-Daten.'
        });
      }

      const result = await pool.query(`
        INSERT INTO service (name, description, price_cents, duration_min)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, description,
                  price_cents AS "priceCents",
                  duration_min AS "durationMin",
                  active
      `, [
        name.trim(),
        String(description || '').trim(),
        priceCents,
        durationMin
      ]);

      res.status(201).json(result.rows[0]);
    } catch (error) {
      next(error);
    }
  });

  // Service bearbeiten.
  router.put('/services/:id', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const { name, description, priceCents, durationMin } = req.body;

      if (
        !Number.isInteger(id) || id <= 0 ||
        typeof name !== 'string' || !name.trim() ||
        !Number.isInteger(priceCents) || priceCents < 0 ||
        !Number.isInteger(durationMin) || durationMin <= 0 ||
        durationMin % 15 !== 0
      ) {
        return res.status(400).json({
          message: 'Ungültige Service-Daten.'
        });
      }

      const result = await pool.query(`
        UPDATE service
        SET name = $1,
            description = $2,
            price_cents = $3,
            duration_min = $4
        WHERE id = $5
        RETURNING id, name, description,
                  price_cents AS "priceCents",
                  duration_min AS "durationMin",
                  active
      `, [
        name.trim(),
        String(description || '').trim(),
        priceCents,
        durationMin,
        id
      ]);

      if (result.rowCount === 0) {
        return res.status(404).json({
          message: 'Service nicht gefunden.'
        });
      }

      res.json(result.rows[0]);
    } catch (error) {
      next(error);
    }
  });

  // Service aktivieren oder deaktivieren.
  router.patch('/services/:id/active', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const { active } = req.body;

      if (!Number.isInteger(id) || id <= 0 ||
          typeof active !== 'boolean') {
        return res.status(400).json({
          message: 'Ungültige Angaben.'
        });
      }

      const result = await pool.query(`
        UPDATE service
        SET active = $1
        WHERE id = $2
        RETURNING id, name, active
      `, [active, id]);

      if (result.rowCount === 0) {
        return res.status(404).json({
          message: 'Service nicht gefunden.'
        });
      }

      res.json(result.rows[0]);
    } catch (error) {
      next(error);
    }
  });

// ÖFFNUNGSZEITEN: Alle Wochentage anzeigen.
router.get('/working-hours', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT weekday,
             start_time AS "startTime",
             end_time AS "endTime",
             closed
      FROM working_hours
      ORDER BY weekday
    `);

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

// Öffnungszeiten eines Wochentags ändern.
router.put('/working-hours/:weekday', async (req, res, next) => {
  try {
    const weekday = Number(req.params.weekday);
    const { startTime, endTime, closed } = req.body;

    if (!Number.isInteger(weekday) || weekday < 1 || weekday > 7 ||
        typeof closed !== 'boolean') {
      return res.status(400).json({ message: 'Ungültige Angaben.' });
    }

    if (!closed) {
      const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

      if (!timePattern.test(startTime || '') ||
          !timePattern.test(endTime || '') ||
          startTime >= endTime) {
        return res.status(400).json({
          message: 'Bitte gültige Öffnungszeiten eingeben.'
        });
      }
    }

    const result = await pool.query(`
      UPDATE working_hours
      SET start_time = $1,
          end_time = $2,
          closed = $3
      WHERE weekday = $4
      RETURNING weekday,
                start_time AS "startTime",
                end_time AS "endTime",
                closed
    `, [closed ? null : startTime, closed ? null : endTime, closed, weekday]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Wochentag nicht gefunden.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// GESPERRTE ZEITRÄUME: Alle Sperrzeiten anzeigen.
router.get('/blocked-periods', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT id,
             start_ts AS "start",
             end_ts AS "end",
             reason
      FROM blocked_period
      ORDER BY start_ts
    `);

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

// Neuen gesperrten Zeitraum erstellen.
router.post('/blocked-periods', async (req, res, next) => {
  try {
    const { start, end, reason } = req.body;
    const startDate = new Date(start);
    const endDate = new Date(end);

    if (!start || !end ||
        !Number.isFinite(startDate.getTime()) ||
        !Number.isFinite(endDate.getTime()) ||
        endDate <= startDate) {
      return res.status(400).json({
        message: 'Bitte einen gültigen Zeitraum eingeben.'
      });
    }

    const conflict = await pool.query(`
      SELECT id
      FROM booking
      WHERE status IN ('gebucht', 'abgeschlossen_bezahlt')
        AND start_ts < $2
        AND end_ts > $1
      LIMIT 1
    `, [startDate, endDate]);

    if (conflict.rowCount > 0) {
      return res.status(409).json({
        message: 'In diesem Zeitraum existiert bereits ein Termin.'
      });
    }

    const result = await pool.query(`
      INSERT INTO blocked_period (start_ts, end_ts, reason)
      VALUES ($1, $2, $3)
      RETURNING id, start_ts AS "start",
                end_ts AS "end", reason
    `, [startDate, endDate, String(reason || '').trim()]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// Gesperrten Zeitraum löschen.
router.delete('/blocked-periods/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Ungültige ID.' });
    }

    const result = await pool.query(
      'DELETE FROM blocked_period WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Sperrzeit nicht gefunden.'
      });
    }

    res.json({ message: 'Sperrzeit gelöscht.' });
  } catch (error) {
    next(error);
  }
});


 // KUNDEN UND TREUEPROGRAMM VERWALTEN
router.get('/customers', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        a.id,
        a.first_name AS "firstName",
        a.last_name AS "lastName",
        a.email,
        a.phone,

        (
          SELECT COUNT(*)
          FROM booking b
          WHERE b.email = a.email
            AND b.status = 'abgeschlossen_bezahlt'
            AND (
              b.reward_id IS NULL
              OR EXISTS (
                SELECT 1
                FROM reward r
                WHERE r.id = b.reward_id
                  AND r.type = 'RABATT_10'
              )
            )
        )::INTEGER AS visits,

        (
          SELECT COUNT(*)
          FROM reward r
          WHERE r.email = a.email
            AND r.status = 'verfuegbar'
        )::INTEGER AS "availableRewards",

        (
          SELECT COUNT(*)
          FROM reward r
          WHERE r.email = a.email
            AND r.status = 'eingeloest'
        )::INTEGER AS "redeemedRewards"

      FROM account a
      ORDER BY a.last_name, a.first_name
    `);

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});


module.exports = router;

