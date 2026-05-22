/* ============================================================
   IFEBAKINS PORTFOLIO — script.js
   Custom cursor · Nav scroll · Typing effect · Reveal on scroll
   Counter animation · Service accordion · Form handler · Progress bar
   ============================================================ */

'use strict';

/* ── Utility ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ════════════════════════════════════════════
   1. CUSTOM CURSOR
   ════════════════════════════════════════════ */
function initCursor() {
  const cursor    = $('#cursor');
  const cursorDot = $('#cursor-dot');
  if (!cursor || !cursorDot) return;

  // Hide on touch devices
  if (window.matchMedia('(pointer: coarse)').matches) {
    cursor.style.display    = 'none';
    cursorDot.style.display = 'none';
    return;
  }

  let mouseX = 0, mouseY = 0;
  let dotX   = 0, dotY   = 0;
  let ringX  = 0, ringY  = 0;
  let raf;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateCursor() {
    // Dot follows instantly
    dotX += (mouseX - dotX) * 0.95;
    dotY += (mouseY - dotY) * 0.95;

    // Ring lags behind
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;

    cursorDot.style.left = `${dotX}px`;
    cursorDot.style.top  = `${dotY}px`;
    cursor.style.left    = `${ringX}px`;
    cursor.style.top     = `${ringY}px`;

    raf = requestAnimationFrame(animateCursor);
  }
  raf = requestAnimationFrame(animateCursor);

  // Hover state on interactive elements
  const hoverTargets = 'a, button, [role="button"], input, textarea, .skill-tag, .project-card';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverTargets)) cursor.classList.add('cursor-hover');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverTargets)) cursor.classList.remove('cursor-hover');
  });

  // Hide when leaving window
  document.addEventListener('mouseleave', () => {
    cursor.style.opacity    = '0';
    cursorDot.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity    = '1';
    cursorDot.style.opacity = '1';
  });
}

/* ════════════════════════════════════════════
   2. SCROLL PROGRESS BAR
   ════════════════════════════════════════════ */
function initProgressBar() {
  const bar = $('#progress-bar');
  if (!bar) return;

  function updateBar() {
    const scrollTop    = window.scrollY;
    const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
    const progress     = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width    = `${Math.min(progress, 100)}%`;
  }

  window.addEventListener('scroll', updateBar, { passive: true });
  updateBar();
}

/* ════════════════════════════════════════════
   3. NAVBAR — scroll shrink + mobile toggle
   ════════════════════════════════════════════ */
function initNavbar() {
  const navbar    = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks  = $('#nav-links');
  if (!navbar) return;

  // Scroll class
  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('active', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    $$('.nav-link', navLinks).forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on outside click
    document.addEventListener('click', e => {
      if (navLinks.classList.contains('open') &&
          !navbar.contains(e.target)) {
        navLinks.classList.remove('open');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  // Active link highlight on scroll
  const sections = $$('section[id]');
  const links    = $$('.nav-link');

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = links.find(l => l.getAttribute('href') === `#${entry.target.id}`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => sectionObserver.observe(s));
}

/* ════════════════════════════════════════════
   4. TYPING EFFECT
   ════════════════════════════════════════════ */
function initTyping() {
  const el = $('.typed-text');
  if (!el) return;

  const words     = ['Visual Storyteller', 'Creative Thinker', 'Problem Solver', 'UX Researcher', 'Brand Builder'];
  let wordIndex   = 0;
  let charIndex   = 0;
  let isDeleting  = false;
  let pauseTimer  = null;

  const TYPE_SPEED   = 80;
  const DELETE_SPEED = 45;
  const PAUSE_AFTER  = 1800;
  const PAUSE_BEFORE = 400;

  function type() {
    const currentWord = words[wordIndex];

    if (isDeleting) {
      el.textContent = currentWord.slice(0, --charIndex);
    } else {
      el.textContent = currentWord.slice(0, ++charIndex);
    }

    if (!isDeleting && charIndex === currentWord.length) {
      // Finished typing — pause then delete
      pauseTimer = setTimeout(() => {
        isDeleting = true;
        type();
      }, PAUSE_AFTER);
      return;
    }

    if (isDeleting && charIndex === 0) {
      // Finished deleting — move to next word
      isDeleting  = false;
      wordIndex   = (wordIndex + 1) % words.length;
      pauseTimer  = setTimeout(type, PAUSE_BEFORE);
      return;
    }

    setTimeout(type, isDeleting ? DELETE_SPEED : TYPE_SPEED);
  }

  // Respect reduced motion
  if (prefersReducedMotion()) {
    el.textContent = words[0];
  } else {
    setTimeout(type, 800);
  }
}

/* ════════════════════════════════════════════
   5. SCROLL REVEAL
   ════════════════════════════════════════════ */
function initReveal() {
  const elements = $$('.reveal');
  if (!elements.length) return;

  if (prefersReducedMotion()) {
    elements.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  elements.forEach(el => observer.observe(el));
}

/* ════════════════════════════════════════════
   6. COUNTER ANIMATION
   ════════════════════════════════════════════ */
function initCounters() {
  const counters = $$('.stat-number[data-target]');
  if (!counters.length) return;

  if (prefersReducedMotion()) {
    counters.forEach(el => { el.textContent = el.dataset.target; });
    return;
  }

  function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

  function animateCounter(el) {
    const target   = parseInt(el.dataset.target, 10);
    const duration = 1600;
    const start    = performance.now();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.round(easeOutQuart(progress) * target);
      el.textContent = value;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

/* ════════════════════════════════════════════
   7. SERVICE ACCORDION
   ════════════════════════════════════════════ */
function initAccordion() {
  const toggles = $$('.service-toggle');
  if (!toggles.length) return;

  toggles.forEach(btn => {
    const details = btn.closest('.service-item')?.querySelector('.service-details');
    if (!details) return;

    // Animate open/close with max-height technique
    details.style.overflow   = 'hidden';
    details.style.maxHeight  = '0';
    details.style.transition = 'max-height 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease';
    details.style.opacity    = '0';
    details.removeAttribute('hidden');

    btn.addEventListener('click', () => {
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';

      // Collapse all others
      toggles.forEach(otherBtn => {
        if (otherBtn === btn) return;
        const otherDetails = otherBtn.closest('.service-item')?.querySelector('.service-details');
        otherBtn.setAttribute('aria-expanded', 'false');
        if (otherDetails) {
          otherDetails.style.maxHeight = '0';
          otherDetails.style.opacity   = '0';
        }
      });

      // Toggle current
      btn.setAttribute('aria-expanded', String(!isExpanded));
      if (!isExpanded) {
        details.style.maxHeight = details.scrollHeight + 'px';
        details.style.opacity   = '1';
      } else {
        details.style.maxHeight = '0';
        details.style.opacity   = '0';
      }
    });
  });
}

/* ════════════════════════════════════════════
   8. CONTACT FORM
   ════════════════════════════════════════════ */
function initContactForm() {
  const form   = $('#contact-form');
  const status = $('#form-status');
  if (!form || !status) return;

  // Real-time validation feedback
  const inputs = $$('input, textarea', form);
  inputs.forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(input);
    });
  });

  function validateField(field) {
    const isValid = field.checkValidity();
    field.classList.toggle('error', !isValid);
    field.classList.toggle('valid', isValid);

    let msg = field.nextElementSibling;
    if (msg && msg.classList.contains('field-error')) msg.remove();

    if (!isValid) {
      const err = document.createElement('p');
      err.className   = 'field-error';
      err.textContent = field.validationMessage;
      err.style.cssText = 'font-size:0.75rem;color:#850e35;margin-top:0.25rem;';
      field.insertAdjacentElement('afterend', err);
    }
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();

    // Validate all fields
    let allValid = true;
    inputs.forEach(input => {
      validateField(input);
      if (!input.checkValidity()) allValid = false;
    });
    if (!allValid) return;

    const btn = $('button[type="submit"]', form);
    btn.disabled   = true;
    btn.textContent = 'Sending…';
    status.textContent = '';

    // Simulate async send (replace with real fetch/emailjs in production)
    await new Promise(res => setTimeout(res, 1400));

    btn.disabled    = false;
    btn.textContent = 'Send Message';
    status.textContent  = '✓ Message sent! I\'ll get back to you soon.';
    status.style.color  = '#850e35';
    form.reset();
    inputs.forEach(i => i.classList.remove('valid', 'error'));

    // Clear status after a few seconds
    setTimeout(() => { status.textContent = ''; }, 5000);
  });
}

/* ════════════════════════════════════════════
   9. SMOOTH ANCHOR SCROLL
   ════════════════════════════════════════════ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH   = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
      const top    = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ════════════════════════════════════════════
   10. PARALLAX HERO BLOB (subtle)
   ════════════════════════════════════════════ */
function initParallax() {
  const blob = $('.hero-blob');
  if (!blob || prefersReducedMotion()) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY * 0.12;
        blob.style.transform = `translateY(${y}px)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ════════════════════════════════════════════
   11. TILT EFFECT ON CARDS (desktop only)
   ════════════════════════════════════════════ */
function initTilt() {
  if (window.matchMedia('(pointer: coarse)').matches || prefersReducedMotion()) return;

  const cards = $$('.project-card, .skill-category');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect    = card.getBoundingClientRect();
      const x       = e.clientX - rect.left;
      const y       = e.clientY - rect.top;
      const centerX = rect.width  / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) *  6;

      card.style.transform     = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      card.style.transition    = 'transform 0.1s ease';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1), box-shadow 0.35s';
    });
  });
}

/* ════════════════════════════════════════════
   12. SKILL TAGS — staggered entrance
   ════════════════════════════════════════════ */
function initSkillTags() {
  if (prefersReducedMotion()) return;

  const categories = $$('.skill-category');
  categories.forEach(cat => {
    const tags = $$('.skill-tag', cat);
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        tags.forEach((tag, i) => {
          tag.style.opacity   = '0';
          tag.style.transform = 'translateY(12px)';
          tag.style.transition = `opacity 0.4s ease ${i * 0.07}s, transform 0.4s ease ${i * 0.07}s`;
          requestAnimationFrame(() => {
            tag.style.opacity   = '1';
            tag.style.transform = 'translateY(0)';
          });
        });
        observer.disconnect();
      }
    }, { threshold: 0.3 });
    observer.observe(cat);
  });
}

/* ════════════════════════════════════════════
   13. INPUT STYLING — dynamic border gradient
   ════════════════════════════════════════════ */
function initInputEffects() {
  const inputs = $$('.contact-form input, .contact-form textarea');
  inputs.forEach(input => {
    // Add valid style class for green feedback
    const style = document.createElement('style');
    style.textContent = `
      input.valid, textarea.valid {
        border-color: #ee6983 !important;
        background: rgba(255,196,196,0.12) !important;
      }
      input.error, textarea.error {
        border-color: #850e35 !important;
        box-shadow: 0 0 0 4px rgba(133,14,53,0.08) !important;
      }
    `;
    if (!document.head.querySelector('#input-styles')) {
      style.id = 'input-styles';
      document.head.appendChild(style);
    }
  });
}

/* ════════════════════════════════════════════
   INIT — run everything on DOMContentLoaded
   ════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initProgressBar();
  initNavbar();
  initTyping();
  initReveal();
  initCounters();
  initAccordion();
  initContactForm();
  initSmoothScroll();
  initParallax();
  initTilt();
  initSkillTags();
  initInputEffects();
});