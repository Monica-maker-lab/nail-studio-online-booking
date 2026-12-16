const router = require('express').Router();
const pool = require('../db');

router.get('/', async (req, res, next) => {
  try {
    const r = await pool.query(
      'SELECT id, name, description, price_cents AS "priceCents", duration_min AS "durationMin" ' +
      'FROM service WHERE active ORDER BY id');
    res.json(r.rows);
  } catch (e) {
    next(e);
  }
});

module.exports = router;