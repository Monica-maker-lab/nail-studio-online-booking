
const form = document.getElementById('cancellationForm');
const codeInput = document.getElementById('code');
const emailInput = document.getElementById('email');
const messageBox = document.getElementById('cancellationMessage');
const cancelButton = document.getElementById('cancelButton');

function showMessage(message, success = false) {
  messageBox.textContent = message;
  messageBox.hidden = false;

  messageBox.classList.toggle('success-message', success);
}

form.addEventListener('submit', async event => {
  event.preventDefault();

  messageBox.hidden = true;

  const data = {
    code: codeInput.value.trim().toUpperCase(),
    email: emailInput.value.trim()
  };

  cancelButton.disabled = true;
  cancelButton.textContent = 'Wird bearbeitet ...';

  try {
    const response = await fetch('/api/bookings/cancel', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      showMessage(result.message || 'Die Stornierung ist fehlgeschlagen.');
      return;
    }

    showMessage(result.message, true);
    form.reset();

  } catch (error) {
    showMessage('Der Server ist momentan nicht erreichbar.');
  } finally {
    cancelButton.disabled = false;
    cancelButton.textContent = 'Termin stornieren';
  }
});
