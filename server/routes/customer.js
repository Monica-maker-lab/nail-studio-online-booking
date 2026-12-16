
const router = require('express').Router();
const pool = require('../db');

// GET /api/customer/meine-termine
router.get('/meine-termine', async (req, res, next) => {
  try {
    if (!req.session.accountId) {
      return res.status(401).json({
        message: 'Sie sind nicht angemeldet.'
      });
    }

    const accountResult = await pool.query(
      `SELECT id, email, first_name, last_name
       FROM account
       WHERE id = $1`,
      [req.session.accountId]
    );

    if (accountResult.rowCount === 0) {
      return res.status(401).json({
        message: 'Konto nicht gefunden.'
      });
    }

    const account = accountResult.rows[0];

    const visitsResult = await pool.query(
      `SELECT COUNT(*)::INTEGER AS visits
       FROM booking
       WHERE (account_id = $1 OR email = $2)
         AND status = 'abgeschlossen_bezahlt'`,
      [account.id, account.email]
    );

    const visits = visitsResult.rows[0].visits;
    const nextMilestone = Math.floor(visits / 5) * 5 + 5;

    const appointmentsResult = await pool.query(
      `SELECT
         s.name AS service_name,
         to_char(b.start_ts AT TIME ZONE 'Europe/Berlin', 'DD.MM.YYYY') AS date,
         to_char(b.start_ts AT TIME ZONE 'Europe/Berlin', 'HH24:MI') AS time,
         CASE b.status
           WHEN 'gebucht' THEN 'Gebucht'
           WHEN 'storniert' THEN 'Storniert'
           WHEN 'abgeschlossen_bezahlt' THEN 'Abgeschlossen und bezahlt'
           WHEN 'nicht_erschienen' THEN 'Nicht erschienen'
         END AS status
       FROM booking b
       JOIN service s ON s.id = b.service_id
       WHERE b.account_id = $1 OR b.email = $2
       ORDER BY b.start_ts DESC`,
      [account.id, account.email]
    );

    const rewardsResult = await pool.query(
      `SELECT milestone, type, status
       FROM reward
       WHERE email = $1
       ORDER BY milestone`,
      [account.email]
    );

    res.json({
      account: {
        firstName: account.first_name,
        lastName: account.last_name
      },
      visits,
      visitsUntilReward: nextMilestone - visits,
      appointments: appointmentsResult.rows.map(row => ({
        serviceName: row.service_name,
        date: row.date,
        time: row.time,
        status: row.status
      })),
      rewards: rewardsResult.rows
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;
