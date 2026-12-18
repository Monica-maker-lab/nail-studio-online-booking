
const servicesContainer = document.getElementById('servicesContainer');
const servicesError = document.getElementById('servicesError');

// Récupérer les prestations depuis le backend
async function loadServices() {
  try {
    const response = await fetch('/api/services');

    if (!response.ok) {
      throw new Error('Die Leistungen konnten nicht geladen werden.');
    }

    const services = await response.json();

    servicesContainer.innerHTML = '';

    if (services.length === 0) {
      servicesContainer.textContent = 'Zurzeit sind keine Leistungen verfügbar.';
      return;
    }

    services.forEach(service => {
      const card = document.createElement('article');
      card.className = 'service-card';

      const image = document.createElement('div');
      image.className = 'service-image';
      image.innerHTML = '<span class="service-mark" aria-hidden="true">M</span><span class="service-image-label">Nail care</span>'; 

      const content = document.createElement('div');
      content.className = 'service-content';

      const title = document.createElement('h3');
      title.textContent = service.name;

      const description = document.createElement('p');
      description.textContent = service.description;

      const info = document.createElement('div');
      info.className = 'service-info';

      const duration = document.createElement('span');
      duration.textContent = `◷ ${service.durationMin} Minuten`;

      const price = document.createElement('div');
      price.className = 'service-price';
      price.textContent = new Intl.NumberFormat('de-DE', {
        style: 'currency',
        currency: 'EUR'
      }).format(service.priceCents / 100);

      const button = document.createElement('a');
      button.className = 'service-button';
      button.textContent = 'Termin auswählen →';
      button.href = `termin.html?serviceId=${encodeURIComponent(service.id)}`;

      info.appendChild(duration);

      content.appendChild(title);
      content.appendChild(description);
      content.appendChild(info);
      content.appendChild(price);
      content.appendChild(button);

      card.appendChild(image);
      card.appendChild(content);

      servicesContainer.appendChild(card);
    });

  } catch (error) {
    servicesError.hidden = false;
    servicesError.textContent = error.message;
    servicesContainer.innerHTML = '';
  }
}

// Mobile navigation
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

menuToggle.addEventListener('click', () => {
  navLinks.classList.toggle('active');
});

// Fermer le menu après avoir choisi un lien
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('active');
  });
});

// Charger les prestations au démarrage
loadServices();
