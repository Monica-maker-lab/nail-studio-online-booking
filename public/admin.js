
const bookingList = document.getElementById('bookingList');
const adminMessage = document.getElementById('adminMessage');
const statusFilter = document.getElementById('statusFilter');

let bookings = [];

async function checkAdmin() {
  const response = await fetch('/api/admin/me');

  if (!response.ok) {
    window.location.href = 'admin-login.html';
    return false;
  }

  return true;
}

async function loadBookings() {
  adminMessage.textContent = 'Termine werden geladen...';

  try {
    const response = await fetch('/api/admin/bookings');

    if (!response.ok) {
      throw new Error('Termine konnten nicht geladen werden.');
    }

    bookings = await response.json();

    updateStatistics();
    renderBookings();

    adminMessage.textContent = '';

  } catch (error) {
    adminMessage.textContent = error.message;
  }
}

function updateStatistics() {
  document.getElementById('totalCount').textContent = bookings.length;

  document.getElementById('bookedCount').textContent =
    bookings.filter(b => b.status === 'gebucht').length;

  document.getElementById('paidCount').textContent =
    bookings.filter(b => b.status === 'abgeschlossen_bezahlt').length;

  document.getElementById('cancelledCount').textContent =
    bookings.filter(b => b.status === 'storniert').length;
}

function formatDate(value) {
  return new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Berlin'
  }).format(new Date(value));
}

function statusLabel(status) {
  const labels = {
    gebucht: 'Gebucht',
    storniert: 'Storniert',
    abgeschlossen_bezahlt: 'Abgeschlossen und bezahlt',
    nicht_erschienen: 'Nicht erschienen'
  };

  return labels[status] || status;
}

function renderBookings() {
  bookingList.replaceChildren();

  const filter = statusFilter.value;

  const filteredBookings = bookings.filter(booking =>
    filter === 'alle' || booking.status === filter
  );

  if (filteredBookings.length === 0) {
    bookingList.textContent = 'Keine Termine gefunden.';
    return;
  }

  filteredBookings.forEach(booking => {
    const card = document.createElement('article');
    card.className = 'admin-booking-card';

    const details = document.createElement('div');
    details.className = 'admin-booking-details';

    const customer = document.createElement('h3');
    customer.textContent = `${booking.firstName} ${booking.lastName}`;

    const service = document.createElement('p');
    service.textContent = booking.serviceName;

    const date = document.createElement('p');
    date.textContent = formatDate(booking.start);

    const contact = document.createElement('p');
    contact.textContent = `${booking.email} · ${booking.phone}`;

    const price = document.createElement('p');
    price.textContent = `Preis: ${(booking.priceCents / 100).toFixed(2)} €`;

    const code = document.createElement('p');
    code.textContent = `Buchungscode: ${booking.bookingCode}`;

    details.append(customer, service, date, contact, price, code);

    const actions = document.createElement('div');
    actions.className = 'admin-booking-actions';

    const status = document.createElement('span');
    status.className = `status-badge status-${booking.status}`;
    status.textContent = statusLabel(booking.status);

    actions.append(status);

    if (booking.status === 'gebucht') {
      const paidButton = document.createElement('button');
      paidButton.className = 'button button-primary';
      paidButton.textContent = 'Bezahlt';
      paidButton.addEventListener('click', () =>
        changeStatus(booking.id, 'abgeschlossen_bezahlt')
      );

      const absentButton = document.createElement('button');
      absentButton.className = 'button button-outline';
      absentButton.textContent = 'Nicht erschienen';
      absentButton.addEventListener('click', () =>
        changeStatus(booking.id, 'nicht_erschienen')
      );

      actions.append(paidButton, absentButton);
    }
    
        if (booking.status === 'gebucht') {
      const cancelButton = document.createElement('button');
      cancelButton.className = 'button button-outline';
      cancelButton.textContent = 'Termin stornieren';

      cancelButton.addEventListener('click', () =>
        cancelBooking(booking.id)
      );

      actions.append(cancelButton);
    }
    card.append(details, actions);
    bookingList.append(card);
  });
}

async function changeStatus(id, status) {
  const confirmed = confirm(
    status === 'abgeschlossen_bezahlt'
      ? 'Termin als bezahlt markieren?'
      : 'Termin als nicht erschienen markieren?'
  );

  if (!confirmed) return;

  try {
    const response = await fetch(`/api/admin/bookings/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Status konnte nicht geändert werden.');
    }

    await loadBookings();

  } catch (error) {
    adminMessage.textContent = error.message;
  }
}

async function cancelBooking(id) {
  const confirmed = confirm(
    'Möchtest du diesen Termin wirklich stornieren?'
  );

  if (!confirmed) return;

  try {
    const response = await fetch(`/api/admin/bookings/${id}/cancel`, {
      method: 'PATCH'
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Stornierung fehlgeschlagen.');
    }

    adminMessage.textContent = 'Termin erfolgreich storniert.';
    await loadBookings();

  } catch (error) {
    adminMessage.textContent = error.message;
  }
}
statusFilter.addEventListener('change', renderBookings);

document.getElementById('adminLogout').addEventListener('click', async () => {
  try {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = 'admin-login.html';
  } catch (error) {
    adminMessage.textContent = 'Abmeldung fehlgeschlagen.';
  }
});

async function init() {
  const authenticated = await checkAdmin();

  if (authenticated) {
    await loadBookings();
  }
}

init();


// DIENSTLEISTUNGEN VERWALTEN

const serviceForm = document.getElementById('serviceForm');
const serviceList = document.getElementById('serviceList');
const serviceMessage = document.getElementById('serviceMessage');

async function loadServices() {
  try {
    const response = await fetch('/api/admin/services');

    if (!response.ok) {
      throw new Error('Services konnten nicht geladen werden.');
    }

    const services = await response.json();
    renderServices(services);
  } catch (error) {
    serviceMessage.textContent = error.message;
  }
}

function renderServices(services) {
  serviceList.replaceChildren();

  services.forEach(service => {
    const card = document.createElement('article');
    card.className = 'admin-booking-card';

    const details = document.createElement('div');
    details.className = 'admin-booking-details';

    const name = document.createElement('h3');
    name.textContent = service.name;

    const description = document.createElement('p');
    description.textContent = service.description;

    const price = document.createElement('p');
    price.textContent = `Preis: ${(service.priceCents / 100).toFixed(2)} €`;

    const duration = document.createElement('p');
    duration.textContent = `Dauer: ${service.durationMin} Minuten`;

    const active = document.createElement('p');
    active.textContent = service.active ? 'Aktiv' : 'Deaktiviert';

    details.append(name, description, price, duration, active);

    const actions = document.createElement('div');
    actions.className = 'admin-booking-actions';

    const edit = document.createElement('button');
    edit.className = 'button button-outline';
    edit.textContent = 'Bearbeiten';
    edit.addEventListener('click', () => editService(service));

    const toggle = document.createElement('button');
    toggle.className = 'button button-primary';
    toggle.textContent = service.active ? 'Deaktivieren' : 'Aktivieren';
    toggle.addEventListener('click', () =>
      toggleService(service.id, !service.active)
    );

    actions.append(edit, toggle);
    card.append(details, actions);
    serviceList.append(card);
  });
}

function editService(service) {
  document.getElementById('serviceId').value = service.id;
  document.getElementById('serviceName').value = service.name;
  document.getElementById('serviceDescription').value = service.description;
  document.getElementById('servicePrice').value =
    (service.priceCents / 100).toFixed(2);
  document.getElementById('serviceDuration').value = service.durationMin;

  document.getElementById('serviceFormTitle').textContent =
    'Service bearbeiten';

  serviceForm.scrollIntoView({ behavior: 'smooth' });
}

serviceForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const id = document.getElementById('serviceId').value;

  const data = {
    name: document.getElementById('serviceName').value.trim(),
    description: document.getElementById('serviceDescription').value.trim(),
    priceCents: Math.round(
      Number(document.getElementById('servicePrice').value) * 100
    ),
    durationMin: Number(
      document.getElementById('serviceDuration').value
    )
  };

  try {
    const response = await fetch(
      id ? `/api/admin/services/${id}` : '/api/admin/services',
      {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Speichern fehlgeschlagen.');
    }

    serviceMessage.textContent = 'Service erfolgreich gespeichert.';
    serviceForm.reset();
    document.getElementById('serviceId').value = '';
    document.getElementById('serviceFormTitle').textContent =
      'Neuen Service hinzufügen';

    await loadServices();
  } catch (error) {
    serviceMessage.textContent = error.message;
  }
});

async function toggleService(id, active) {
  try {
    const response = await fetch(`/api/admin/services/${id}/active`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Änderung fehlgeschlagen.');
    }

    await loadServices();
  } catch (error) {
    serviceMessage.textContent = error.message;
  }
}

document.getElementById('cancelServiceEdit').addEventListener('click', () => {
  serviceForm.reset();
  document.getElementById('serviceId').value = '';
  document.getElementById('serviceFormTitle').textContent =
    'Neuen Service hinzufügen';
  serviceMessage.textContent = '';
});

loadServices();


// ÖFFNUNGSZEITEN VERWALTEN

const weekdayNames = [
  'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag',
  'Freitag', 'Samstag', 'Sonntag'
];

async function loadWorkingHours() {
  const list = document.getElementById('hoursList');
  const message = document.getElementById('hoursMessage');

  try {
    const response = await fetch('/api/admin/working-hours');
    if (!response.ok) throw new Error('Öffnungszeiten konnten nicht geladen werden.');

    const hours = await response.json();
    list.replaceChildren();

    hours.forEach(day => {
      const row = document.createElement('div');
      row.className = 'hours-row';

      const title = document.createElement('strong');
      title.textContent = weekdayNames[day.weekday - 1];

      const start = document.createElement('input');
      start.type = 'time';
      start.value = day.startTime ? day.startTime.slice(0, 5) : '10:00';

      const end = document.createElement('input');
      end.type = 'time';
      end.value = day.endTime ? day.endTime.slice(0, 5) : '18:00';

      const closedLabel = document.createElement('label');
      const closed = document.createElement('input');
      closed.type = 'checkbox';
      closed.checked = day.closed;
      closedLabel.append(closed, ' Geschlossen');

      const save = document.createElement('button');
      save.className = 'button button-primary';
      save.textContent = 'Speichern';

      save.addEventListener('click', async () => {
        try {
          const result = await fetch(
            `/api/admin/working-hours/${day.weekday}`,
            {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                startTime: start.value,
                endTime: end.value,
                closed: closed.checked
              })
            }
          );

          const data = await result.json();
          if (!result.ok) throw new Error(data.message);

          message.textContent =
            `${weekdayNames[day.weekday - 1]} gespeichert.`;
        } catch (error) {
          message.textContent = error.message;
        }
      });

      row.append(title, start, end, closedLabel, save);
      list.append(row);
    });
  } catch (error) {
    message.textContent = error.message;
  }
}

// GESPERRTE ZEITRÄUME VERWALTEN

async function loadBlockedPeriods() {
  const list = document.getElementById('blockedList');
  const message = document.getElementById('blockedMessage');

  try {
    const response = await fetch('/api/admin/blocked-periods');
    if (!response.ok) throw new Error('Sperrzeiten konnten nicht geladen werden.');

    const periods = await response.json();
    list.replaceChildren();

    if (periods.length === 0) {
      list.textContent = 'Keine gesperrten Zeiträume vorhanden.';
      return;
    }

    periods.forEach(period => {
      const card = document.createElement('article');
      card.className = 'admin-booking-card';

      const details = document.createElement('div');
      details.className = 'admin-booking-details';

      const date = document.createElement('p');
      date.textContent =
        `${formatDate(period.start)} – ${formatDate(period.end)}`;

      const reason = document.createElement('p');
      reason.textContent = period.reason || 'Kein Grund angegeben';

      const remove = document.createElement('button');
      remove.className = 'button button-outline';
      remove.textContent = 'Löschen';

      remove.addEventListener('click', async () => {
        if (!confirm('Diesen Zeitraum wirklich löschen?')) return;

        try {
          const result = await fetch(
            `/api/admin/blocked-periods/${period.id}`,
            { method: 'DELETE' }
          );

          const data = await result.json();
          if (!result.ok) throw new Error(data.message);

          message.textContent = 'Sperrzeit gelöscht.';
          await loadBlockedPeriods();
        } catch (error) {
          message.textContent = error.message;
        }
      });

      details.append(date, reason);
      card.append(details, remove);
      list.append(card);
    });
  } catch (error) {
    message.textContent = error.message;
  }
}

document.getElementById('blockedForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  const message = document.getElementById('blockedMessage');

  const start = document.getElementById('blockedStart').value;
  const end = document.getElementById('blockedEnd').value;
  const reason = document.getElementById('blockedReason').value;

  try {
    const response = await fetch('/api/admin/blocked-periods', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        start: new Date(start).toISOString(),
        end: new Date(end).toISOString(),
        reason
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    message.textContent = 'Zeitraum erfolgreich gesperrt.';
    document.getElementById('blockedForm').reset();

    await loadBlockedPeriods();
  } catch (error) {
    message.textContent = error.message;
  }
});

loadWorkingHours();
loadBlockedPeriods();


// KUNDEN UND TREUEPROGRAMM ANZEIGEN

async function loadCustomers() {
  const list = document.getElementById('customerList');
  const message = document.getElementById('customerMessage');

  try {
    const response = await fetch('/api/admin/customers');

    if (!response.ok) {
      throw new Error('Kunden konnten nicht geladen werden.');
    }

    const customers = await response.json();
    list.replaceChildren();

    if (customers.length === 0) {
      list.textContent = 'Noch keine Kunden registriert.';
      return;
    }

    customers.forEach(customer => {
      const card = document.createElement('article');
      card.className = 'admin-booking-card';

      const details = document.createElement('div');
      details.className = 'admin-booking-details';

      const name = document.createElement('h3');
      name.textContent = `${customer.firstName} ${customer.lastName}`;

      const email = document.createElement('p');
      email.textContent = customer.email;

      const phone = document.createElement('p');
      phone.textContent = customer.phone;

      const visits = document.createElement('p');
      visits.textContent = `Abgeschlossene Besuche: ${customer.visits}`;

      const nextReward = document.createElement('p');
      const remainder = customer.visits % 10;
      const untilReward = 5 - (remainder % 5);

      nextReward.textContent =
        `Besuche bis zur nächsten Prämie: ${untilReward}`;

      const rewards = document.createElement('p');
      rewards.textContent =
        `Verfügbare Prämien: ${customer.availableRewards} | ` +
        `Eingelöste Prämien: ${customer.redeemedRewards}`;

      details.append(name, email, phone, visits, nextReward, rewards);
      card.append(details);
      list.append(card);
    });

  } catch (error) {
    message.textContent = error.message;
  }
}

loadCustomers();

