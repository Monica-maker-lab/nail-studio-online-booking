
async function updateRewards(client, email) {
  // Compter les visites qui donnent réellement droit à une progression.
  const result = await client.query(
    `SELECT COUNT(*)::INTEGER AS visits
     FROM booking b
     WHERE b.email = $1
       AND b.status = 'abgeschlossen_bezahlt'
       AND (
         b.reward_id IS NULL
         OR EXISTS (
           SELECT 1
           FROM reward r
           WHERE r.id = b.reward_id
             AND r.type = 'RABATT_10'
         )
       )`,
    [email]
  );

  const visits = result.rows[0].visits;

  // Créer une récompense à chaque étape de 5 visites.
  for (let milestone = 5; milestone <= visits; milestone += 5) {
    const type = milestone % 10 === 0
      ? 'GRATIS'
      : 'RABATT_10';

    await client.query(
      `INSERT INTO reward (email, milestone, type)
       VALUES ($1, $2, $3)
       ON CONFLICT (email, milestone) DO NOTHING`,
      [email, milestone, type]
    );
  }
}

module.exports = { updateRewards };


module.exports = { updateRewards };

