const NEWSLETTER_SEEN_KEY = 'lunoraNewsletterPromptSeen';

document.addEventListener('DOMContentLoaded', () => {
  initPageLoadFade();
  initStickyNavbar();
  initMobileMenu();
  initBackToTop();
  initNewsletterForm();
  initNewsletterPopup();
  initWishlistButtons();
  initPasswordToggles();
  initConfirmForms();
  initScrollReveal();
  initFormLoadingState();
  initHeroTypewriter();
});

// Real text is already in the HTML for SEO/no-JS; this just retypes it.
function initHeroTypewriter() {
  const lines = [...document.querySelectorAll('.hero__title-line')];
  if (!lines.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const texts = lines.map((el) => el.textContent);
  lines.forEach((el) => { el.textContent = ''; });

  const cursor = document.createElement('span');
  cursor.className = 'hero__title-cursor';
  lines[0].appendChild(cursor);

  let lineIndex = 0;
  let charIndex = 0;

  function typeNext() {
    const text = texts[lineIndex];

    if (charIndex < text.length) {
      cursor.insertAdjacentText('beforebegin', text[charIndex]);
      charIndex++;
      setTimeout(typeNext, 42);
    } else if (lineIndex < lines.length - 1) {
      lineIndex++;
      charIndex = 0;
      lines[lineIndex].appendChild(cursor);
      setTimeout(typeNext, 260);
    } else {
      setTimeout(() => cursor.remove(), 1300);
    }
  }

  setTimeout(typeNext, 350);
}

function initPageLoadFade() {
  document.body.classList.add('is-loaded');
}

function initStickyNavbar() {
  const navbar = document.getElementById('site-navbar');
  if (!navbar) return;

  const updateState = () => {
    navbar.classList.toggle('navbar--scrolled', window.scrollY > 12);
  };
  updateState();
  window.addEventListener('scroll', updateState, { passive: true });
}

function initMobileMenu() {
  const toggle = document.getElementById('navbar-toggle');
  const panel = document.getElementById('navbar-mobile-panel');
  if (!toggle || !panel) return;

  toggle.addEventListener('click', () => {
    const isOpen = panel.classList.toggle('is-open');
    toggle.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

function initBackToTop() {
  const button = document.getElementById('back-to-top');
  if (!button) return;

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function initNewsletterForm() {
  const form = document.getElementById('newsletter-form');
  if (!form) return;
  const message = document.getElementById('newsletter-message');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = form.querySelector('input[name="email"]').value;

    try {
      const response = await fetch('/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      message.textContent = data.message;
      message.className = response.ok ? 'form-help' : 'field-error';
      if (response.ok) {
        form.reset();
        localStorage.setItem(NEWSLETTER_SEEN_KEY, '1');
      }
    } catch (err) {
      message.textContent = 'Something went wrong. Please try again.';
      message.className = 'field-error';
    }
  });
}

function initNewsletterPopup() {
  const overlay = document.getElementById('newsletter-popup-overlay');
  if (!overlay || localStorage.getItem(NEWSLETTER_SEEN_KEY)) return;

  const closeBtn = document.getElementById('newsletter-popup-close');
  const form = document.getElementById('popup-newsletter-form');
  const message = document.getElementById('popup-newsletter-message');

  const closePopup = () => {
    overlay.classList.remove('is-open');
    localStorage.setItem(NEWSLETTER_SEEN_KEY, '1');
  };

  const timer = setTimeout(() => {
    if (!localStorage.getItem(NEWSLETTER_SEEN_KEY)) overlay.classList.add('is-open');
  }, 6000);

  closeBtn.addEventListener('click', closePopup);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closePopup();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && overlay.classList.contains('is-open')) closePopup();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearTimeout(timer);
    const email = form.querySelector('input[name="email"]').value;

    try {
      const response = await fetch('/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      message.textContent = data.message;
      message.className = response.ok ? 'form-help' : 'field-error';
      if (response.ok) {
        form.reset();
        setTimeout(closePopup, 1600);
      }
    } catch (err) {
      message.textContent = 'Something went wrong. Please try again.';
      message.className = 'field-error';
    }
  });
}

function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const reveal = (el) => el.classList.add('is-visible');

  if (!('IntersectionObserver' in window)) {
    items.forEach(reveal);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        reveal(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -10% 0px' });

  items.forEach((el) => observer.observe(el));

  // Safety net: never leave a section permanently invisible.
  setTimeout(() => {
    items.forEach((el) => {
      if (!el.classList.contains('is-visible')) reveal(el);
    });
  }, 2500);
}

// Prevents a double-click from firing two submissions (e.g. two orders).
function initFormLoadingState() {
  const ajaxOnlyForms = ['newsletter-form', 'popup-newsletter-form'];
  document.querySelectorAll('form').forEach((form) => {
    if (ajaxOnlyForms.includes(form.id)) return;

    form.addEventListener('submit', () => {
      const button = form.querySelector('button[type="submit"]');
      if (!button || button.classList.contains('is-loading')) return;
      button.classList.add('is-loading');
      button.disabled = true;
    });
  });
}

function initWishlistButtons() {
  document.querySelectorAll('.product-card__wishlist').forEach((button) => {
    button.addEventListener('click', async () => {
      const productId = button.dataset.productId;

      const response = await fetch('/wishlist/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });

      if (response.redirected) {
        window.location.href = response.url;
        return;
      }

      const data = await response.json();
      button.setAttribute('aria-pressed', String(data.added));
    });
  });
}

function initPasswordToggles() {
  document.querySelectorAll('.password-toggle').forEach((button) => {
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.target);
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      button.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      button.setAttribute('aria-pressed', String(isHidden));
    });
  });
}

function initConfirmForms() {
  document.querySelectorAll('form[data-confirm]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      if (!window.confirm(form.dataset.confirm)) {
        event.preventDefault();
      }
    });
  });
}

window.updateCartBadge = function updateCartBadge(count) {
  const cartIcon = document.querySelector('.navbar__icon-btn[aria-label="Shopping cart"]');
  if (!cartIcon) return;

  let badge = cartIcon.querySelector('.navbar__cart-count');
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'navbar__cart-count';
    cartIcon.appendChild(badge);
  }
  badge.textContent = count;
  badge.style.display = count > 0 ? 'flex' : 'none';
};
