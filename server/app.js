const express = require('express');
const { Pool } = require('pg');

const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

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

app.listen(3000, () => console.log('Server läuft auf http://localhost:3000'));