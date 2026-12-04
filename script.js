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
  document.querySelectorAll('.service-card, .project-card, .contact-card, .detail-card, .project-art, .intro-photo').forEach((card) => {
    card.classList.add(card.classList.contains('tilt3d') ? 'tilt3d' : 'tilt');
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--rx', `${(-((event.clientY - box.top) / box.height - 0.5) * 9).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${(((event.clientX - box.left) / box.width - 0.5) * 9).toFixed(2)}deg`);
      card.classList.add('tilting');
    });
    card.addEventListener('pointerleave', () => card.classList.remove('tilting'));
  });
}

// Home page 3D scene: loaded only where it can run; the photo stays otherwise
if (document.querySelector('#stage') && !navigator.connection?.saveData) {
  const probe = document.createElement('canvas');
  if (probe.getContext('webgl2')) {
    const scene = document.createElement('script');
    scene.src = 'hero3d.min.js';
    document.body.appendChild(scene);
  }
}

// Rotating skills globe (stays a plain list with reduced motion)
const globe = document.querySelector('#globe');
if (globe && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  globe.classList.add('spinning');
  const tags = [...globe.children];
  const points = tags.map((_, i) => {
    const y = 1 - ((i + 0.5) / tags.length) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
  let angle = 0, speed = 0.004, onScreen = false, frame = 0;
  const draw = () => {
    angle += speed;
    const radiusX = Math.max(80, globe.clientWidth / 2 - 75);
    const radiusY = globe.clientHeight / 2 - 30;
    tags.forEach((tag, i) => {
      const [x, y, z] = points[i];
      const rx = x * Math.cos(angle) + z * Math.sin(angle);
      const depth = (z * Math.cos(angle) - x * Math.sin(angle) + 1) / 2;
      tag.style.transform = `translate(-50%, -50%) translate(${rx * radiusX}px, ${y * radiusY}px) scale(${0.7 + depth * 0.5})`;
      tag.style.opacity = 0.3 + depth * 0.7;
      tag.style.zIndex = Math.round(depth * 10);
    });
    frame = onScreen ? requestAnimationFrame(draw) : 0;
  };
  globe.addEventListener('pointermove', (event) => {
    const box = globe.getBoundingClientRect();
    speed = ((event.clientX - box.left) / box.width - 0.5) * 0.03;
  });
  globe.addEventListener('pointerleave', () => { speed = 0.004; });
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen && !frame) draw();
  }).observe(globe);
  draw();
}
