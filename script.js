const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

// Cursor glow
const glow = document.querySelector('.cursor-glow');
if (glow && hasFinePointer && !prefersReducedMotion) {
  document.addEventListener('pointermove', event => {
    glow.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%,-50%)`;
  }, { passive: true });
} else if (glow) {
  glow.style.display = 'none';
}

// Scroll progress and nav state
const nav = document.querySelector('.nav');
const progressBar = document.querySelector('.scroll-progress span');
const heroGrid = document.querySelector('.hero-grid');
let scrollTicking = false;

const updateScrollUI = () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;

  nav?.classList.toggle('scrolled', window.scrollY > 50);
  if (progressBar) progressBar.style.width = `${progress}%`;
  if (heroGrid && !prefersReducedMotion) {
    heroGrid.style.transform = `translateY(${window.scrollY * 0.08}px)`;
  }

  scrollTicking = false;
};

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    requestAnimationFrame(updateScrollUI);
    scrollTicking = true;
  }
}, { passive: true });
updateScrollUI();

// Counter animation
const animateCounter = el => {
  const target = Number(el.dataset.target || 0);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const duration = 1800;
  const start = performance.now();

  const tick = now => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = `${prefix}${Math.floor(eased * target)}${suffix}`;
    if (progress < 1) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
};

// Reveal on scroll with a little stagger
const revealEls = document.querySelectorAll([
  '.section-tag',
  '.section-title',
  '.about-grid p',
  '.case-meta',
  '.profile-card',
  '.metric',
  '.stage',
  '.content-card',
  '.work-card',
  '.process-strip',
  '.skill-group',
  '.certificate-card',
  '.why-card',
  '.t-item'
].join(','));

revealEls.forEach((el, index) => {
  el.classList.add('reveal');
  if (index % 5 === 1) el.classList.add('from-left');
  if (index % 5 === 2) el.classList.add('from-right');
  if (index % 5 === 3) el.classList.add('zoom');
  el.style.transitionDelay = `${Math.min((index % 6) * 55, 275)}ms`;
});

const revealElement = el => {
  el.classList.add('in');
  if (el.classList.contains('metric')) {
    const counter = el.querySelector('h3');
    if (counter && !counter.dataset.done) {
      animateCounter(counter);
      counter.dataset.done = '1';
    }
  }
  revealObserver.unobserve(el);
};

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) revealElement(entry.target);
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

const revealVisibleElements = () => {
  revealEls.forEach(el => {
    if (el.classList.contains('in')) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) revealElement(el);
  });
};

window.addEventListener('load', () => {
  window.setTimeout(revealVisibleElements, 250);
});
window.setTimeout(revealVisibleElements, 500);

// Pointer spotlight on cards and panels
if (hasFinePointer && !prefersReducedMotion) {
  const spotlightEls = document.querySelectorAll([
    '.growth-console',
    '.profile-card',
    '.metric',
    '.stage',
    '.content-card',
    '.work-card',
    '.skill-group',
    '.certificate-card',
    '.why-card'
  ].join(','));

  spotlightEls.forEach(el => {
    el.addEventListener('pointermove', event => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      el.style.setProperty('--my', `${event.clientY - rect.top}px`);
    }, { passive: true });
  });

  // Magnetic motion for primary actions
  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('pointermove', event => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.18}px, ${y * 0.22}px)`;
    }, { passive: true });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

// Rotating growth words in the dashboard
const rotatingWord = document.querySelector('.rotating-word');
if (rotatingWord && !prefersReducedMotion) {
  const words = rotatingWord.dataset.words
    .split(',')
    .map(word => word.trim())
    .filter(Boolean);
  let wordIndex = 0;

  window.setInterval(() => {
    rotatingWord.classList.add('is-changing');
    window.setTimeout(() => {
      rotatingWord.textContent = words[wordIndex % words.length];
      rotatingWord.classList.remove('is-changing');
      wordIndex += 1;
    }, 220);
  }, 1800);
}

// Active section hint in nav
const navLinks = [...document.querySelectorAll('.nav ul a[href^="#"]')];
const sections = navLinks
  .map(link => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
    });
  });
}, { threshold: 0.35 });

sections.forEach(section => sectionObserver.observe(section));
