const express = require('express');
const pool = require('./db');
const msg = require('./messages');

const app = express();
app.use(express.json());
app.use(express.static('public'));

app.get('/api/health', async (req, res) => {
  try {
    const r = await pool.query('SELECT NOW() AS jetzt');
    res.json({ status: 'ok', dbZeit: r.rows[0].jetzt });
  } catch (e) {
    res.status(500).json({ status: 'fehler' });
  }
});

app.use('/api/services', require('./routes/services'));
app.use('/api/availability', require('./routes/availability'));
app.use('/api/bookings', require('./routes/bookings'));

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') { // kaputtes JSON in der Anfrage
    return res.status(400).json({ code: 'M-02', message: msg.M02 });
  }
  console.error(err);
  res.status(500).json({ message: 'Interner Fehler.' });
});

// Nur starten, wenn direkt aufgerufen (die Tests importieren die App ohne Start)
if (require.main === module) {
  app.listen(3000, '0.0.0.0', () => {
  console.log('Server läuft auf Port 3000');
});
}

module.exports = app;