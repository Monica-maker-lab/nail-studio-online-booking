// Angaben des Studios. Der Auftraggeber legt sie fest (Annahme A-12).
module.exports = {
  studioAdresse: process.env.STUDIO_ADRESSE || '[Adresse des Studios]',
  studioTelefon: process.env.STUDIO_TELEFON || '[Telefon]'
};