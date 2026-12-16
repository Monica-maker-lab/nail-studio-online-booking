
const form = document.getElementById('loginForm');
const message = document.getElementById('loginMessage');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const data = {
    email: form.email.value.trim(),
    password: form.password.value
  };

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
      message.textContent = result.message;
      return;
    }

    message.textContent = 'Erfolgreich angemeldet!';

    setTimeout(() => {
      window.location.href = 'meine-termine.html';
    }, 1000);

  } catch (error) {
    message.textContent = 'Verbindung zum Server fehlgeschlagen.';
  }
});
