document.documentElement.classList.add('has-js');

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.primary-nav');

if (menuButton && menu) {
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menu.classList.remove('open');
  };

  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menu.classList.toggle('open', !isOpen);
  });

  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
}

document.querySelectorAll('[data-year]').forEach((year) => {
  year.textContent = new Date().getFullYear();
});

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('visible'));
}

const enquiry = document.querySelector('#enquiry');
if (enquiry) {
  enquiry.hidden = false;
  enquiry.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(enquiry);
    const text = `Hi Dhiraj, I'm ${data.get('name').trim()}. I need help with: ${data.get('topic')}.\n\n${data.get('message').trim()}`;
    window.open(`https://wa.me/9779764569850?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
}

// 3D tilt: mouse only, skipped when the visitor prefers reduced motion
if (window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  const addTilt = (area, target, strength) => {
    area.addEventListener('pointermove', (event) => {
      const box = area.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      target.style.setProperty('--rx', `${(-y * strength).toFixed(2)}deg`);
      target.style.setProperty('--ry', `${(x * strength).toFixed(2)}deg`);
      target.classList.add('tilting');
    });
    area.addEventListener('pointerleave', () => {
      target.classList.remove('tilting');
      target.style.removeProperty('--rx');
      target.style.removeProperty('--ry');
    });
  };

  const hero = document.querySelector('.hero');
  const heroVisual = document.querySelector('.hero-visual');
  if (hero && heroVisual) addTilt(hero, heroVisual, 16);

  document.querySelectorAll('.service-card, .project-card, .contact-card, .project-art').forEach((card) => {
    card.classList.add('tilt');
    addTilt(card, card, 9);
  });
}
