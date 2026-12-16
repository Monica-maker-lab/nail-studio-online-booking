// Formate aus dem Lastenheft, Kapitel 5 (Daten und Formate)
const NAME_RE = /^[\p{L}][\p{L} -]{0,49}$/u;   // 1-50 Zeichen: Buchstaben, Leerzeichen, Bindestrich
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+ ]{6,20}$/;            // 6-20 Zeichen: Ziffern, +, Leerzeichen

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function validateBooking(body) {
  const errors = [];
  const values = {
    serviceId: Number(body.serviceId),
    start: typeof body.start === 'string' ? body.start.trim() : '',
    firstName: String(body.firstName || '').trim(),
    lastName: String(body.lastName || '').trim(),
    email: normalizeEmail(body.email),
    phone: String(body.phone || '').trim(),
    note: String(body.note || '').trim()
  };

  if (!Number.isInteger(values.serviceId)) errors.push('serviceId');
  if (!values.start) errors.push('start');
  if (!NAME_RE.test(values.firstName)) errors.push('firstName');
  if (!NAME_RE.test(values.lastName)) errors.push('lastName');
  if (!EMAIL_RE.test(values.email)) errors.push('email');
  if (!PHONE_RE.test(values.phone)) errors.push('phone');
  if (values.note.length > 300) errors.push('note');
  if (body.privacyAccepted !== true) errors.push('privacyAccepted');

  return { errors, values };
}

module.exports = { validateBooking, normalizeEmail };