
const serviceInfo = document.getElementById('serviceInfo');
const daysContainer = document.getElementById('daysContainer');
const timesContainer = document.getElementById('timesContainer');
const selectionSummary = document.getElementById('selectionSummary');
const selectedAppointment = document.getElementById('selectedAppointment');
const continueButton = document.getElementById('continueButton');
const calendarMessage = document.getElementById('calendarMessage');

// Récupérer l'identifiant de la prestation dans l'URL
const params = new URLSearchParams(window.location.search);
const serviceId = Number(params.get('serviceId'));

let selectedStart = null;
let selectedDay = null;
let selectedService = null;

// Afficher une erreur
function showError(message) {
  calendarMessage.hidden = false;
  calendarMessage.textContent = message;
}

// Formater une date en allemand
function formatDate(dateString) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString('de-DE', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

// Charger les créneaux depuis le backend
async function loadAvailability() {
  if (!Number.isInteger(serviceId) || serviceId <= 0) {
    showError('Bitte wählen Sie zuerst eine gültige Leistung aus.');
    serviceInfo.textContent = 'Keine Leistung ausgewählt.';
    daysContainer.innerHTML = '';
    return;
  }

  try {
    const response = await fetch(
      `/api/availability?serviceId=${encodeURIComponent(serviceId)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Die Termine konnten nicht geladen werden.');
    }

    selectedService = data.service;

    serviceInfo.innerHTML = '';

    const title = document.createElement('h3');
    title.textContent = selectedService.name;

    const details = document.createElement('p');
    details.textContent =
      `${(selectedService.priceCents / 100).toFixed(2).replace('.', ',')} € · ${selectedService.durationMin} Minuten`;

    serviceInfo.append(title, details);

    displayDays(data.days);

  } catch (error) {
    showError(error.message);
    daysContainer.innerHTML = '';
  }
}

// Afficher les jours disponibles
function displayDays(days) {
  daysContainer.innerHTML = '';

  if (days.length === 0) {
    daysContainer.textContent = 'Zurzeit sind keine Termine verfügbar.';
    return;
  }

  days.forEach(day => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'day-button';
    button.textContent = formatDate(day.date);

    button.addEventListener('click', () => {
      selectedDay = day;
      selectedStart = null;

      selectionSummary.hidden = true;

      document.querySelectorAll('.day-button').forEach(item => {
        item.classList.remove('selected');
      });

      button.classList.add('selected');

      displayTimes(day.times);
    });

    daysContainer.appendChild(button);
  });
}

// Afficher les heures disponibles du jour choisi
function displayTimes(times) {
  timesContainer.innerHTML = '';

  if (times.length === 0) {
    timesContainer.textContent = 'Keine Uhrzeiten verfügbar.';
    return;
  }

  times.forEach(time => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'time-button';
    button.textContent = time.label;

    button.addEventListener('click', () => {
      selectedStart = time.start;

      document.querySelectorAll('.time-button').forEach(item => {
        item.classList.remove('selected');
      });

      button.classList.add('selected');

      selectedAppointment.textContent =
        `${formatDate(selectedDay.date)} um ${time.label} Uhr`;

      selectionSummary.hidden = false;
    });

    timesContainer.appendChild(button);
  });
}

// Continuer vers le formulaire de réservation
continueButton.addEventListener('click', () => {
  if (!selectedService || !selectedStart) {
    return;
  }

  const nextUrl = new URL('buchen.html', window.location.href);
  nextUrl.searchParams.set('serviceId', selectedService.id);
  nextUrl.searchParams.set('start', selectedStart);

  window.location.href = nextUrl.toString();
});

// Démarrer
loadAvailability();
