
const welcomeMessage = document.getElementById('welcomeMessage');
const loyaltyInfo = document.getElementById('loyaltyInfo');
const appointments = document.getElementById('appointments');
const pageMessage = document.getElementById('pageMessage');

async function loadMyAppointments() {
  try {
    const response = await fetch('/api/customer/meine-termine');
    const result = await response.json();

    if (response.status === 401) {
      window.location.href = 'login.html';
      return;
    }

    if (!response.ok) {
      throw new Error(result.message || 'Fehler beim Laden.');
    }

    welcomeMessage.textContent =
      `Willkommen, ${result.account.firstName} ${result.account.lastName}!`;

    loyaltyInfo.replaceChildren();

    const visits = document.createElement('p');
    visits.textContent = `Bisherige Besuche: ${result.visits}`;

    const nextReward = document.createElement('p');
    nextReward.textContent =
      `Bis zum nächsten Vorteil: ${result.visitsUntilReward} Besuche`;

    loyaltyInfo.append(visits, nextReward);

    const rewardTitle = document.createElement('h3');
    rewardTitle.textContent = 'Meine Belohnungen';
    loyaltyInfo.appendChild(rewardTitle);

    if (result.rewards.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = 'Noch keine Belohnungen vorhanden.';
      loyaltyInfo.appendChild(empty);
    } else {
      result.rewards.forEach(reward => {
        const item = document.createElement('p');
        const type = reward.type === 'RABATT_10'
          ? '10 % Rabatt'
          : 'Kostenlose Behandlung bis 40 €';

        const status = reward.status === 'verfuegbar'
          ? 'Verfügbar'
          : 'Eingelöst';

        item.textContent =
          `${reward.milestone}. Besuch – ${type} – ${status}`;

        loyaltyInfo.appendChild(item);
      });
    }

    appointments.replaceChildren();

    if (result.appointments.length === 0) {
      appointments.textContent = 'Sie haben noch keine Termine.';
      return;
    }

    result.appointments.forEach(appointment => {
      const card = document.createElement('article');
      card.className = 'appointment-card';

      const service = document.createElement('h3');
      service.textContent = appointment.serviceName;

      const date = document.createElement('p');
      date.textContent = `Datum: ${appointment.date}`;

      const time = document.createElement('p');
      time.textContent = `Uhrzeit: ${appointment.time}`;

      const status = document.createElement('p');
      status.textContent = `Status: ${appointment.status}`;

      card.append(service, date, time, status);
      appointments.appendChild(card);
    });

  } catch (error) {
    pageMessage.textContent = error.message;
  }
}

document.getElementById('logoutButton').addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.href = 'login.html';
});

loadMyAppointments();
