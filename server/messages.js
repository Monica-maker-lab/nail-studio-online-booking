const config = require('./config');

// Texte M-01 bis M-07 wörtlich aus dem Lastenheft (Abschnitt 6.3)
module.exports = {
  M01: code => `Ihr Termin wurde gebucht. Buchungscode: ${code}`,
  M02: 'Bitte füllen Sie alle Pflichtfelder korrekt aus.',
  M03: 'Dieser Termin ist leider nicht mehr verfügbar. Bitte wählen Sie einen anderen.',
  M04: 'Ihr Termin wurde storniert.',
  M05: `Eine Online-Stornierung ist nur bis 24 Stunden vor dem Termin möglich. Bitte rufen Sie uns an: ${config.studioTelefon}.`,
  M06: 'In diesem Zeitraum existiert bereits ein Termin.',
  M07: 'Buchungscode oder E-Mail sind falsch.'
};