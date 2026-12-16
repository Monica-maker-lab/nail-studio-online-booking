
const form = document.getElementById('registerForm');
const message = document.getElementById('registerMessage');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const data = {
    firstName: form.firstName.value.trim(),
    lastName: form.lastName.value.trim(),
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    password: form.password.value
  };

  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
      message.textContent = result.message;
      return;
    }

    message.textContent = 'Konto erfolgreich erstellt! Sie werden weitergeleitet...';

    setTimeout(() => {
      window.location.href = 'meine-termine.html';
    }, 1000);

  } catch (error) {
    message.textContent = 'Verbindung zum Server fehlgeschlagen.';
  }
});
