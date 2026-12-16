const params = new URLSearchParams(window.location.search);

const serviceId = Number(params.get('serviceId'));
const start = params.get('start');

const form = document.getElementById('bookingForm');
const errorBox = document.getElementById('formError');
const submitButton = document.getElementById('submitButton');
const bookingDetails = document.getElementById('bookingDetails');

const fields = ['firstName', 'lastName', 'email', 'phone', 'note'];

function formatPrice(cents) {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR'
  }).format(cents / 100);
}

function formatDate(isoDate) {
  const date = new Date(isoDate);

  return date.toLocaleDateString('de-DE', {
    timeZone: 'Europe/Berlin',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function formatTime(isoDate) {
  return new Date(isoDate).toLocaleTimeString('de-DE', {
    timeZone: 'Europe/Berlin',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function clearError() {
  errorBox.textContent = '';
  errorBox.hidden = true;
}

function displayBooking(service) {
  bookingDetails.innerHTML = '';

  const items = [
    ['Behandlung', service.name],
    ['Datum', formatDate(start)],
    ['Uhrzeit', formatTime(start)],
    ['Dauer', `${service.durationMin} Minuten`],
    ['Preis', formatPrice(service.priceCents)]
  ];

  items.forEach(([label, value]) => {
    const row = document.createElement('p');
    const strong = document.createElement('strong');

    strong.textContent = `${label}: `;
    row.append(strong, document.createTextNode(value));

    bookingDetails.appendChild(row);
  });
}

async function loadBookingDetails() {
  if (!Number.isInteger(serviceId) || serviceId <= 0 || !start) {
    showError('Die Termindaten sind unvollständig. Bitte wählen Sie Ihren Termin erneut.');
    form.querySelector('button[type="submit"]').disabled = true;
    return;
  }

  try {
    const response = await fetch('/api/services');
    const services = await response.json();

    if (!response.ok) {
      throw new Error('Die Behandlungen konnten nicht geladen werden.');
    }

    const service = services.find(item => item.id === serviceId);

    if (!service) {
      throw new Error('Die ausgewählte Behandlung wurde nicht gefunden.');
    }

    displayBooking(service);
  } catch (error) {
    showError(error.message);
    submitButton.disabled = true;
  }
}

fields.forEach(name => {
  const field = document.getElementById(name);

  field.addEventListener('input', () => {
    field.classList.remove('field-invalid');
    field.removeAttribute('aria-invalid');
    clearError();
  });
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  clearError();

  fields.forEach(name => {
    const field = document.getElementById(name);
    field.classList.remove('field-invalid');
    field.removeAttribute('aria-invalid');
  });

  const data = {
    serviceId,
    start,
    firstName: document.getElementById('firstName').value.trim(),
    lastName: document.getElementById('lastName').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    note: document.getElementById('note').value.trim(),
    privacyAccepted: document.getElementById('privacyAccepted').checked
  };

  submitButton.disabled = true;
  submitButton.textContent = 'Wird gebucht ...';

  try {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (Array.isArray(result.fields)) {
        result.fields.forEach(name => {
          const field = document.getElementById(name);

          if (field) {
            field.classList.add('field-invalid');
            field.setAttribute('aria-invalid', 'true');
          }
        });
      }

      throw new Error(
        result.message || 'Die Buchung konnte nicht durchgeführt werden.'
      );
    }

    sessionStorage.setItem(
      'bookingConfirmation',
      JSON.stringify(result)
    );

    window.location.href = 'bestaetigung.html';

  } catch (error) {
    showError(error.message);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Verbindlich buchen →';
  }
});

loadBookingDetails();