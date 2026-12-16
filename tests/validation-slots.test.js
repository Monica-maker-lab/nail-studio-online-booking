
const { test } = require('node:test');
const assert = require('node:assert/strict');

const { validateBooking } = require('../server/logic/validation');
const { computeSlots } = require('../server/logic/slots');

const validBooking = {
  serviceId: 1,
  start: '2026-12-14T10:00:00+01:00',
  firstName: 'Monica',
  lastName: 'Djouma',
  email: 'test@example.com',
  phone: '+49123456789',
  note: '',
  privacyAccepted: true
};

test('Réservation valide : aucune erreur', () => {
  const result = validateBooking(validBooking);
  assert.deepEqual(result.errors, []);
});

test('Email invalide : réservation refusée', () => {
  const result = validateBooking({
    ...validBooking,
    email: 'adresse-invalide'
  });

  assert.ok(result.errors.includes('email'));
});

test('Consentement manquant : réservation refusée', () => {
  const result = validateBooking({
    ...validBooking,
    privacyAccepted: false
  });

  assert.ok(result.errors.includes('privacyAccepted'));
});

const workingHours = [{
  weekday: 1,
  start_time: '10:00',
  end_time: '12:00',
  closed: false
}];

const now = new Date('2026-12-13T08:00:00+01:00');

function getSlots(bookings = [], blocked = []) {
  return computeSlots({
    now,
    durationMin: 60,
    workingHours,
    bookings,
    blocked
  });
}

test('Créneaux disponibles selon les horaires', () => {
  const days = getSlots();

  assert.equal(days[0].date, '2026-12-14');
  assert.deepEqual(
    days[0].times.map(slot => slot.label),
    ['10:00', '10:30', '11:00']
  );
});

test('Un rendez-vous existant bloque les créneaux qui se chevauchent', () => {
  const days = getSlots([{
    start_ts: '2026-12-14T10:00:00+01:00',
    end_ts: '2026-12-14T11:00:00+01:00'
  }]);

  assert.deepEqual(
    days[0].times.map(slot => slot.label),
    ['11:00']
  );
});

test('Une période bloquée rend le créneau indisponible', () => {
  const days = getSlots([], [{
    start_ts: '2026-12-14T10:00:00+01:00',
    end_ts: '2026-12-14T11:00:00+01:00'
  }]);

  assert.deepEqual(
    days[0].times.map(slot => slot.label),
    ['11:00']
  );
});
