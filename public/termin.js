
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
let availableDays = [];
let visibleMonth = new Date();
visibleMonth.setDate(1);
const monthLabel = document.getElementById("monthLabel");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");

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

    availableDays = data.days;
  const firstAvailable = availableDays[0]?.date;
  if (firstAvailable) { visibleMonth = new Date(`${firstAvailable}T12:00:00`); visibleMonth.setDate(1); }
  displayCalendar();

  } catch (error) {
    showError(error.message);
    daysContainer.innerHTML = '';
  }
}

// Kalender als Monatsansicht statt endloser Datums-Liste
function displayCalendar() {
  daysContainer.innerHTML = '';
  monthLabel.textContent = visibleMonth.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
  const monthKeys = availableDays.map(item => item.date.slice(0, 7)).sort();
  const currentKey = `${visibleMonth.getFullYear()}-${String(visibleMonth.getMonth() + 1).padStart(2, '0')}`;
  prevMonth.disabled = monthKeys.length === 0 || currentKey <= monthKeys[0];
  nextMonth.disabled = monthKeys.length === 0 || currentKey >= monthKeys[monthKeys.length - 1];
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let i = 0; i < firstWeekday; i++) {
    const blank = document.createElement('span'); blank.className = 'calendar-empty'; daysContainer.appendChild(blank);
  }
  for (let number = 1; number <= daysInMonth; number++) {
    const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(number).padStart(2, '0')}`;
    const day = availableDays.find(item => item.date === date);
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'day-button calendar-day'; button.textContent = number;
    if (!day) { button.disabled = true; button.classList.add('unavailable'); }
    else { button.classList.add('available'); button.setAttribute('aria-label', formatDate(date));
      button.addEventListener('click', () => {
        selectedDay = day; selectedStart = null; selectionSummary.hidden = true;
        document.querySelectorAll('.day-button').forEach(item => item.classList.remove('selected'));
        button.classList.add('selected'); displayTimes(day.times);
      });
    }
    daysContainer.appendChild(button);
  }
  timesContainer.innerHTML = '<p>Bitte wählen Sie zuerst einen verfügbaren Tag.</p>';
}

prevMonth.addEventListener('click', () => {
  if (!prevMonth.disabled) { visibleMonth.setMonth(visibleMonth.getMonth() - 1); displayCalendar(); }
});
nextMonth.addEventListener('click', () => {
  if (!nextMonth.disabled) { visibleMonth.setMonth(visibleMonth.getMonth() + 1); displayCalendar(); }
});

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
