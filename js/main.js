(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Theme toggle ---------- */
  const root = document.documentElement;
  const themeToggle = $('#themeToggle');

  const syncThemeLabel = () => {
    const isLight = root.getAttribute('data-theme') === 'light';
    themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
  };
  syncThemeLabel();

  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('harsh-theme', next); } catch (e) { /* storage unavailable */ }
    syncThemeLabel();
  });

  /* ---------- Mobile navigation ---------- */
  const header = $('#header');
  const navLinks = $('#navLinks');
  const burger = $('#burger');

  const closeMenu = () => {
    navLinks.classList.remove('open');
    burger.classList.remove('active');
    header.classList.remove('menu-open');
    document.body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
  };
  const openMenu = () => {
    navLinks.classList.add('open');
    burger.classList.add('active');
    header.classList.add('menu-open');
    document.body.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
  };

  burger.addEventListener('click', () => {
    navLinks.classList.contains('open') ? closeMenu() : openMenu();
  });
  $$('.nav-link').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) closeMenu(); });

  /* ---------- Scroll UI: header, progress bar, back-to-top ---------- */
  const progress = $('#scrollProgress');
  const toTop = $('#toTop');

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('scrolled', y > 24);
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    if (toTop) toTop.classList.toggle('visible', y > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Reveal on scroll (+ stagger siblings) ---------- */
  const reveals = $$('[data-reveal]');
  reveals.forEach(el => {
    const parent = el.parentElement;
    const siblings = parent ? Array.from(parent.children).filter(c => c.hasAttribute('data-reveal')) : [el];
    const index = siblings.indexOf(el);
    if (index > 0) el.style.setProperty('--d', `${Math.min(index, 5) * 90}ms`);
  });

  if ('IntersectionObserver' in window && !prefersReduced) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => revealObserver.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in-view'));
  }

  /* ---------- Active nav link ---------- */
  const sections = $$('main section[id]');
  const navMap = new Map($$('.nav-link').map(a => [a.getAttribute('href').slice(1), a]));
  const setActive = id => navMap.forEach((a, key) => a.classList.toggle('active', key === id));

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(section => spy.observe(section));
  }

  /* ---------- Animated skill bars ---------- */
  const bars = $$('.skill-bar i');
  const fillBars = () => bars.forEach(bar => { bar.style.width = `${Number(bar.dataset.level) || 0}%`; });
  const skillsSection = $('#skills');

  if (skillsSection && 'IntersectionObserver' in window && !prefersReduced) {
    const barObserver = new IntersectionObserver((entries, obs) => {
      if (entries.some(entry => entry.isIntersecting)) {
        fillBars();
        obs.disconnect();
      }
    }, { threshold: 0.05 });
    barObserver.observe(skillsSection);
  } else {
    fillBars();
  }

  /* ---------- Subtle 3D tilt on cards ---------- */
  if (finePointer && !prefersReduced) {
    $$('.tilt').forEach(card => {
      const maxTilt = 6;
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.classList.add('tilting');
        card.style.transform = `perspective(1000px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.classList.remove('tilting');
        card.style.transform = '';
      });
    });
  }

  /* ---------- Custom cursor (fine pointers only) ---------- */
  if (finePointer && !prefersReduced) {
    const dot = $('#cursorDot');
    const ring = $('#cursorRing');
    if (dot && ring) {
      let mouseX = window.innerWidth / 2;
      let mouseY = window.innerHeight / 2;
      let ringX = mouseX;
      let ringY = mouseY;
      let shown = false;

      window.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!shown) {
          shown = true;
          ringX = mouseX;
          ringY = mouseY;
          document.body.classList.add('cursor-ready');
        }
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }, { passive: true });

      document.addEventListener('mouseleave', () => document.body.classList.remove('cursor-ready'));
      document.addEventListener('mouseenter', () => { if (shown) document.body.classList.add('cursor-ready'); });

      const hoverSelector = 'a, button, input, textarea, .tilt, .fact';
      document.addEventListener('mouseover', e => {
        if (e.target.closest(hoverSelector)) ring.style.setProperty('--s', '1.65');
      });
      document.addEventListener('mouseout', e => {
        if (e.target.closest(hoverSelector)) ring.style.setProperty('--s', '1');
      });

      const loop = () => {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(var(--s, 1))`;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  }

  /* ---------- Contact form → Google Sheet (Apps Script web app) ---------- */
  /* Paste the Web App URL from your Apps Script deployment below (ends with /exec).
     One-time setup steps: see README.md → "Enquiry form → Google Sheet". */
  const SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycby4urJxEiuUHVZ_bhcz7P0-rsYe1MLpeZXq1vf4JVVqgQv7Jf-8KPd5y1eVXPqWtXNZbw/exec';
  const CONTACT_EMAIL = 'harsh.ghatge@outlook.com';

  const form = $('#contactForm');
  const note = $('#formNote');
  if (form) {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const fields = [form.elements.name, form.elements.email, form.elements.message];
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitText = submitBtn ? submitBtn.querySelector('.btn-text') : null;
    let sending = false;

    const setNote = (message, isError) => {
      note.textContent = message;
      note.classList.toggle('error', Boolean(isError));
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (sending) return;
      let valid = true;

      fields.forEach(field => {
        const filled = field.value.trim() !== '';
        const ok = filled && (field !== form.elements.email || emailRe.test(field.value.trim()));
        field.classList.toggle('invalid', !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        setNote('Please fill in your name, a valid email and a short message.', true);
        return;
      }

      if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec/.test(SHEET_ENDPOINT)) {
        setNote(`The enquiry form isn't connected to the Google Sheet yet. Please email ${CONTACT_EMAIL} directly.`, true);
        return;
      }

      const payload = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        subject: form.elements.subject.value.trim(),
        message: form.elements.message.value.trim()
      };
      const firstName = payload.name.split(/\s+/)[0];

      sending = true;
      if (submitBtn) submitBtn.disabled = true;
      if (submitText) submitText.textContent = 'Sending…';
      setNote('Sending your enquiry…', false);

      try {
        /* text/plain keeps this a "simple" CORS request (no preflight); the Apps Script reads e.postData.contents */
        const res = await fetch(SHEET_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });
        let data = null;
        try { data = await res.json(); } catch (err) { data = null; }
        if (!res.ok || (data && data.result === 'error')) {
          throw new Error((data && data.message) || `Request failed (${res.status})`);
        }

        setNote(`Thanks, ${firstName}! Your enquiry has been sent — I'll get back to you within 24 hours.`, false);
        form.reset();
        fields.forEach(field => field.classList.remove('invalid'));
      } catch (err) {
        setNote(`Sorry, your enquiry couldn't be sent. Please try again or email ${CONTACT_EMAIL} directly.`, true);
      } finally {
        sending = false;
        if (submitBtn) submitBtn.disabled = false;
        if (submitText) submitText.textContent = 'Send message';
      }
    });

    $$('input, textarea', form).forEach(field => {
      field.addEventListener('input', () => field.classList.remove('invalid'));
    });
  }

  /* ---------- Footer year ---------- */
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();