

const form = document.getElementById('loginForm');
const message = document.getElementById('loginMessage');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = form.email.value.trim();
  const password = form.password.value;

  message.textContent = 'Anmeldung läuft...';

  try {
    // Zuerst prüfen, ob es sich um den Administrator handelt.
    const adminResponse = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (adminResponse.ok) {
      window.location.href = 'admin.html';
      return;
    }

    // Andernfalls als Kundenkonto anmelden.
    const customerResponse = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const result = await customerResponse.json();

    if (!customerResponse.ok) {
      message.textContent = result.message || 'E-Mail oder Passwort falsch.';
      return;
    }

    message.textContent = 'Erfolgreich angemeldet!';

    setTimeout(() => {
      window.location.href = 'meine-termine.html';
    }, 700);

  } catch (error) {
    message.textContent = 'Verbindung zum Server fehlgeschlagen.';
  }
});
