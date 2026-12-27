
const express = require('express');
const session = require('express-session');
const pool = require('./db');
const msg = require('./messages');
const path = require('path');

const app = express();

app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'nagelstudio-local-development-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: 8 * 60 * 60 * 1000
  }
}));

app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', async (req, res) => {
  try {
    const r = await pool.query('SELECT NOW() AS jetzt');
    res.json({ status: 'ok', dbZeit: r.rows[0].jetzt });
  } catch (e) {
    res.status(500).json({ status: 'fehler' });
  }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/customer', require('./routes/customer'));
app.use('/api/services', require('./routes/services'));
app.use('/api/availability', require('./routes/availability'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/admin', require('./routes/admin'));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ code: 'M-02', message: msg.M02 });
  }

  console.error(err);
  res.status(500).json({ message: 'Interner Fehler.' });
});

if (require.main === module) {
  app.listen(3000, '0.0.0.0', () => {
    console.log('Server läuft auf Port 3000');
  });
}

module.exports = app;
