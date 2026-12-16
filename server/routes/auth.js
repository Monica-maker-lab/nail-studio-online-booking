
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { normalizeEmail } = require('../logic/validation');

const NAME_RE = /^[\p{L}][\p{L} -]{0,49}$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+ ]{6,20}$/;

function publicAccount(account) {
  return {
    id: account.id,
    email: account.email,
    firstName: account.first_name,
    lastName: account.last_name,
    phone: account.phone
  };
}

function createSession(req, accountId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate(error => {
      if (error) return reject(error);

      req.session.accountId = accountId;

      req.session.save(error => {
        if (error) return reject(error);
        resolve();
      });
    });
  });
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const body = req.body || {};

    const firstName = String(body.firstName || '').trim();
    const lastName = String(body.lastName || '').trim();
    const email = normalizeEmail(body.email);
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');

    if (
      !NAME_RE.test(firstName) ||
      !NAME_RE.test(lastName) ||
      !EMAIL_RE.test(email) ||
      !PHONE_RE.test(phone) ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: 'Bitte überprüfen Sie Ihre Angaben. Das Passwort muss mindestens 8 Zeichen haben.'
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO account
       (email, password_hash, first_name, last_name, phone)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, first_name, last_name, phone`,
      [email, passwordHash, firstName, lastName, phone]
    );

    const account = result.rows[0];

// Associer les anciennes réservations avec la même adresse e-mail.
await pool.query(
  `UPDATE booking
   SET account_id = $1
   WHERE email = $2 AND account_id IS NULL`,
  [account.id, account.email]
);

await createSession(req, account.id);

    res.status(201).json({
      message: 'Ihr Konto wurde erfolgreich erstellt.',
      account: publicAccount(account)
    });

  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        message: 'Diese E-Mail-Adresse ist bereits registriert.'
      });
    }

    next(error);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');

    if (!EMAIL_RE.test(email) || !password) {
      return res.status(400).json({
        message: 'Bitte geben Sie E-Mail und Passwort ein.'
      });
    }

    const result = await pool.query(
      `SELECT id, email, password_hash, first_name, last_name, phone
       FROM account WHERE email = $1`,
      [email]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({
        message: 'E-Mail-Adresse oder Passwort ist falsch.'
      });
    }

    const account = result.rows[0];
    const passwordCorrect = await bcrypt.compare(
      password,
      account.password_hash
    );

    if (!passwordCorrect) {
      return res.status(401).json({
        message: 'E-Mail-Adresse oder Passwort ist falsch.'
      });
    }

    await createSession(req, account.id);

    res.json({
      message: 'Sie sind erfolgreich angemeldet.',
      account: publicAccount(account)
    });

  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me
router.get('/me', async (req, res, next) => {
  try {
    if (!req.session.accountId) {
      return res.status(401).json({
        message: 'Sie sind nicht angemeldet.'
      });
    }

    const result = await pool.query(
      `SELECT id, email, first_name, last_name, phone
       FROM account WHERE id = $1`,
      [req.session.accountId]
    );

    if (result.rowCount === 0) {
      return req.session.destroy(() => {
        res.status(401).json({
          message: 'Konto nicht gefunden.'
        });
      });
    }

    res.json({
      account: publicAccount(result.rows[0])
    });

  } catch (error) {
    next(error);
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(error => {
    if (error) {
      return res.status(500).json({
        message: 'Abmeldung fehlgeschlagen.'
      });
    }

    res.clearCookie('connect.sid');
    res.json({
      message: 'Sie wurden erfolgreich abgemeldet.'
    });
  });
});

module.exports = router;
