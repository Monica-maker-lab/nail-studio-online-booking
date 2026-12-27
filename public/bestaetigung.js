const message = document.getElementById('confirmationMessage');
const details = document.getElementById('confirmationDetails');
const addressBox = document.getElementById('confirmationAddress');

function addDetail(label, value) {
  const paragraph = document.createElement('p');
  const strong = document.createElement('strong');

  strong.textContent = `${label}: `;
  paragraph.append(strong, document.createTextNode(value));

  details.appendChild(paragraph);
}

function formatPrice(cents) {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR'
  }).format(cents / 100);
}

function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('de-DE', {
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

const savedData = sessionStorage.getItem('bookingConfirmation');

if (!savedData) {
  message.textContent =
    'Keine Buchungsbestätigung gefunden. Bitte buchen Sie Ihren Termin erneut.';
} else {
  try {
    const booking = JSON.parse(savedData);

    message.textContent = booking.message;

    addDetail('Buchungscode', booking.code);
    addDetail('Behandlung', booking.service);
    addDetail('Datum', formatDate(booking.start));
    addDetail('Uhrzeit', formatTime(booking.start));
    addDetail('Preis', formatPrice(booking.priceCents));

    const addressTitle = document.createElement('h3');
    addressTitle.textContent = 'Adresse des Studios';

    const addressText = document.createElement('p');
    addressText.textContent = 'Vennfelder Straße 10, 47805 Krefeld';

    addressBox.append(addressTitle, addressText);

  } catch (error) {
    message.textContent =
      'Die Buchungsbestätigung konnte nicht angezeigt werden.';
  }
}