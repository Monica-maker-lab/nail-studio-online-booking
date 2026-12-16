
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { updateRewards } = require('../server/logic/rewards');

async function simulateRewards(visits) {
  const createdRewards = [];

  const client = {
    async query(sql, params) {
      if (sql.includes('COUNT(*)')) {
        return { rows: [{ visits }] };
      }

      if (sql.includes('INSERT INTO reward')) {
        createdRewards.push({
          email: params[0],
          milestone: params[1],
          type: params[2]
        });

        return { rowCount: 1 };
      }

      throw new Error('Requête SQL inattendue');
    }
  };

  await updateRewards(client, 'test@example.com');
  return createdRewards;
}

test('0 visites : aucune récompense', async () => {
  assert.deepEqual(await simulateRewards(0), []);
});

test('5 visites : réduction de 10 %', async () => {
  assert.deepEqual(await simulateRewards(5), [
    { email: 'test@example.com', milestone: 5, type: 'RABATT_10' }
  ]);
});

test('10 visites : réduction et prestation gratuite', async () => {
  assert.deepEqual(await simulateRewards(10), [
    { email: 'test@example.com', milestone: 5, type: 'RABATT_10' },
    { email: 'test@example.com', milestone: 10, type: 'GRATIS' }
  ]);
});

test('15 visites : troisième récompense de 10 %', async () => {
  const rewards = await simulateRewards(15);

  assert.equal(rewards.length, 3);
  assert.equal(rewards[2].milestone, 15);
  assert.equal(rewards[2].type, 'RABATT_10');
});

test('20 visites : quatrième récompense gratuite', async () => {
  const rewards = await simulateRewards(20);

  assert.equal(rewards.length, 4);
  assert.equal(rewards[3].milestone, 20);
  assert.equal(rewards[3].type, 'GRATIS');
});
