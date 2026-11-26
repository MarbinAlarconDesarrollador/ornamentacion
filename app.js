/* Interacciones progresivas de Manuel Pedraza Ornamentación. */
const WA_NUMBER = '573205578471';
const THEME_KEY = 'mp-theme';
const A11Y_KEY = 'mp-a11y';

(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let sparks = null;

  const themeButton = $('#theme-toggle');
  const themeMeta = $('meta[name="theme-color"]');
  function applyTheme(theme, persist = false) {
    root.dataset.theme = theme;
    themeButton?.setAttribute('aria-pressed', String(theme === 'light'));
    themeButton?.setAttribute('aria-label', theme === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');
    if (themeMeta) themeMeta.content = theme === 'light' ? '#F8FAFC' : '#0F1115';
    if (persist) localStorage.setItem(THEME_KEY, theme);
    sparks?.setTheme(theme);
  }
  themeButton?.addEventListener('click', () => applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true));
  matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', event => {
    if (!localStorage.getItem(THEME_KEY)) applyTheme(event.matches ? 'light' : 'dark');
  });
  applyTheme(root.dataset.theme || 'dark');

  let a11yState = { fontScale: 1, highContrast: false, reduceMotion: false, highlight: false };
  try { a11yState = { ...a11yState, ...JSON.parse(localStorage.getItem(A11Y_KEY) || '{}') }; } catch (error) { console.warn('No se pudieron leer las preferencias de accesibilidad.', error); }
  a11yState.fontScale = Number.isFinite(Number(a11yState.fontScale)) ? Math.min(1.5, Math.max(.85, Number(a11yState.fontScale))) : 1;
  const a11yPanel = $('#a11y-panel');
  const a11yTrigger = $('#a11y-trigger');
  function saveA11y() { localStorage.setItem(A11Y_KEY, JSON.stringify(a11yState)); }
  function applyA11y() {
    root.style.setProperty('--font-scale', String(a11yState.fontScale));
    root.classList.toggle('high-contrast', Boolean(a11yState.highContrast));
    const motionDisabled = Boolean(a11yState.reduceMotion || prefersReducedMotion.matches);
    root.classList.toggle('reduce-motion', motionDisabled);
    root.classList.toggle('highlight-controls', Boolean(a11yState.highlight));
    $('#contrast-toggle').checked = Boolean(a11yState.highContrast);
    $('#motion-toggle').checked = Boolean(a11yState.reduceMotion);
    $('#highlight-toggle').checked = Boolean(a11yState.highlight);
    const fontScale = Number(a11yState.fontScale.toFixed(2));
    $$('.font-controls button').forEach(button => {
      const step = Number(button.dataset.fontStep);
      const selected = step === 0 ? fontScale === 1 : step < 0 ? fontScale < 1 : fontScale > 1;
      button.setAttribute('aria-pressed', String(selected));
      button.disabled = step < 0 ? fontScale <= .85 : step > 0 ? fontScale >= 1.5 : false;
    });
    sparks?.setMotionDisabled(motionDisabled);
  }
  function setA11yPanel(open, returnFocus = true) {
    a11yTrigger.setAttribute('aria-expanded', String(open));
    a11yTrigger.setAttribute('aria-label', open ? 'Ocultar opciones de accesibilidad' : 'Abrir opciones de accesibilidad');
    a11yPanel.hidden = !open;
    if (open) $('[data-font-step="0"]', a11yPanel).focus();
    else if (returnFocus) a11yTrigger.focus();
  }
  a11yTrigger.addEventListener('click', () => setA11yPanel(a11yPanel.hidden));
  $('#a11y-close').addEventListener('click', () => setA11yPanel(false));
  $$('.font-controls button').forEach(button => button.addEventListener('click', () => {
    const step = Number(button.dataset.fontStep);
    a11yState.fontScale = step === 0 ? 1 : Math.min(1.5, Math.max(.85, Math.round((a11yState.fontScale + step * .1) * 100) / 100));
    saveA11y(); applyA11y();
  }));
  $('#contrast-toggle').addEventListener('change', event => { a11yState.highContrast = event.target.checked; saveA11y(); applyA11y(); });
  $('#motion-toggle').addEventListener('change', event => { a11yState.reduceMotion = event.target.checked; saveA11y(); applyA11y(); });
  $('#highlight-toggle').addEventListener('change', event => { a11yState.highlight = event.target.checked; saveA11y(); applyA11y(); });
  $('#reset-a11y').addEventListener('click', () => {
    a11yState = { fontScale: 1, highContrast: false, reduceMotion: false, highlight: false };
    saveA11y(); applyA11y();
  });
  applyA11y();
  prefersReducedMotion.addEventListener?.('change', applyA11y);

  const menuToggle = $('#menu-toggle');
  const navPanel = $('#primary-nav');
  const desktopQuery = matchMedia('(min-width: 1021px)');
  function setMenu(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    navPanel.classList.toggle('is-open', open && !desktopQuery.matches);
  }
  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  $$('.nav-links a', navPanel).forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', event => {
    if (!desktopQuery.matches && menuToggle.getAttribute('aria-expanded') === 'true' && !event.target.closest('.site-header')) setMenu(false);
    if (!a11yPanel.hidden && !event.target.closest('.a11y-widget')) setA11yPanel(false, false);
  });
  desktopQuery.addEventListener?.('change', () => setMenu(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (!a11yPanel.hidden) setA11yPanel(false);
      if (menuToggle.getAttribute('aria-expanded') === 'true') { setMenu(false); menuToggle.focus(); }
    }
  });

  const progressBar = $('#scroll-progress');
  const whatsappFloat = $('#whatsapp-float');
  let scrollQueued = false;
  let previousScroll = window.scrollY;
  let scrollVelocity = 0;
  function updateScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressBar.firstElementChild.style.transform = `scaleX(${ratio})`;
    progressBar.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    scrollVelocity = Math.min(2.5, Math.abs(window.scrollY - previousScroll) / 18);
    previousScroll = window.scrollY;
    scrollQueued = false;
  }
  window.addEventListener('scroll', () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScroll); }
  }, { passive: true });
  updateScroll();

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -35px 0px' });
  $$('.reveal, .reveal-left, .reveal-right').forEach(element => observer.observe(element));

  const hero = $('.hero');
  const heroObserver = new IntersectionObserver(([entry]) => {
    whatsappFloat.classList.toggle('is-visible', !entry.isIntersecting);
    sparks?.setHeroVisible(entry.isIntersecting);
  }, { threshold: .06 });
  heroObserver.observe(hero);

  const parallaxElements = $$('[data-parallax]');
  let parallaxFrame = false;
  function updateParallax() {
    if (root.classList.contains('reduce-motion') || prefersReducedMotion.matches) return;
    const scrollY = window.scrollY;
    parallaxElements.forEach(element => { element.style.translate = `0 ${scrollY * Number(element.dataset.parallax)}px`; });
    parallaxFrame = false;
  }
  window.addEventListener('scroll', () => {
    if (!parallaxFrame) { parallaxFrame = true; requestAnimationFrame(updateParallax); }
  }, { passive: true });
  const process = $('.section-process');
  const processProgress = $('#process-progress');
  const processObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) drawProcessLine();
  }, { threshold: .1 });
  processObserver.observe(process);
  function drawProcessLine() {
    if (!processProgress || root.classList.contains('reduce-motion') || prefersReducedMotion.matches) {
      processProgress.style.transform = 'scaleX(1)';
      return;
    }
    const rect = process.getBoundingClientRect();
    const portion = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (rect.height * .8)));
    processProgress.style.transform = `scale${matchMedia('(max-width: 680px)').matches ? 'Y' : 'X'}(${portion})`;
  }
  window.addEventListener('scroll', drawProcessLine, { passive: true });
  window.addEventListener('resize', drawProcessLine, { passive: true });

  $$('.more-toggle').forEach(button => button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    const detail = document.getElementById(button.getAttribute('aria-controls'));
    button.setAttribute('aria-expanded', String(!expanded));
    button.firstChild.textContent = expanded ? 'Ver más ' : 'Ver menos ';
    button.lastElementChild.textContent = expanded ? '＋' : '−';
    detail.hidden = expanded;
  }));

  $$('.filter-button').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    $$('.filter-button').forEach(filterButton => {
      const active = filterButton === button;
      filterButton.classList.toggle('is-active', active);
      filterButton.setAttribute('aria-pressed', String(active));
    });
    $$('.gallery-item').forEach(item => { item.hidden = filter !== 'all' && item.dataset.category !== filter; });
  }));

  $$('.faq-question').forEach(button => button.addEventListener('click', () => {
    const willOpen = button.getAttribute('aria-expanded') !== 'true';
    $$('.faq-question').forEach(other => {
      other.setAttribute('aria-expanded', 'false');
      other.closest('.faq-item').classList.remove('is-open');
      const panel = document.getElementById(other.getAttribute('aria-controls'));
      if (!panel.hidden) {
        window.setTimeout(() => {
          if (other.getAttribute('aria-expanded') === 'false') panel.hidden = true;
        }, prefersReducedMotion.matches ? 0 : 320);
      }
    });
    if (willOpen) {
      button.setAttribute('aria-expanded', 'true');
      button.closest('.faq-item').classList.add('is-open');
      document.getElementById(button.getAttribute('aria-controls')).hidden = false;
    }
  }));

  const lightbox = $('#lightbox');
  const lightboxImage = $('#lightbox-image');
  const lightboxCaption = $('#lightbox-caption');
  let lightboxOpener = null;
  function closeLightbox() {
    lightbox.hidden = true;
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lightboxOpener?.focus();
  }
  $$('.gallery-item').forEach(item => item.addEventListener('click', () => {
    lightboxOpener = item;
    lightboxImage.src = item.dataset.image;
    lightboxImage.alt = item.dataset.title;
    lightboxCaption.textContent = item.dataset.title;
    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('#lightbox-close').focus();
  }));
  $('#lightbox-close').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'Tab') {
      const focusable = $$('button', lightbox);
      if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === focusable.at(-1)) { event.preventDefault(); focusable[0].focus(); }
    }
  });

  const form = $('#quote-form');
  const fields = {
    service: { input: $('#service'), error: $('#service-error'), validate: value => value ? '' : 'Selecciona el servicio que necesitas.' },
    city: { input: $('#city'), error: $('#city-error'), validate: value => value ? '' : 'Selecciona el sector o ciudad.' },
    description: { input: $('#description'), error: $('#description-error'), validate: value => value.trim().length >= 8 ? '' : 'Escribe al menos 8 caracteres para describir tu proyecto.' },
    phone: { input: $('#phone'), error: $('#phone-error'), validate: value => {
      const digits = value.replace(/\D/g, '');
      const valid = /^(3\d{9}|60\d{8})$/.test(digits) || (/^\+57/.test(value.trim()) && /^57(3\d{9}|60\d{8})$/.test(digits));
      return valid ? '' : 'Ingresa un celular colombiano de 10 dígitos o un fijo con indicativo 60.';
    } }
  };
  Object.values(fields).forEach(({ input, error, validate }) => {
    input.addEventListener('blur', () => {
      if (!input.value) return;
      const message = validate(input.value);
      input.setAttribute('aria-invalid', String(Boolean(message)));
      error.textContent = message;
    });
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') !== 'true') return;
      const message = validate(input.value);
      input.setAttribute('aria-invalid', String(Boolean(message)));
      error.textContent = message;
    });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    let firstInvalid = null;
    Object.values(fields).forEach(({ input, error, validate }) => {
      const message = validate(input.value);
      input.setAttribute('aria-invalid', String(Boolean(message)));
      error.textContent = message;
      if (message && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) { firstInvalid.focus(); return; }
    const clientType = $('input[name="clientType"]:checked', form).value;
    const message = [
      'Hola, quiero solicitar una cotización.',
      `Tipo de cliente: ${clientType}`,
      `Servicio: ${fields.service.input.value}`,
      `Sector / ciudad: ${fields.city.input.value}`,
      `Medidas o descripción: ${fields.description.input.value.trim()}`,
      `Teléfono: ${fields.phone.input.value.trim()}`
    ].join('\n');
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
    $('#whatsapp-fallback').href = url;
    $('#form-confirmation').hidden = false;
    $('.submit-button', form).setAttribute('aria-expanded', 'true');
    const popup = window.open(url, '_blank', 'noopener,noreferrer');
    if (!popup) $('#form-confirmation').scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
  });

  $('#current-year').textContent = String(new Date().getFullYear());

  let installPrompt = null;
  const installButton = $('#install-button');
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
  });
  installButton.addEventListener('click', async () => {
    if (!installPrompt) return;
    installButton.setAttribute('aria-expanded', 'true');
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    installButton.hidden = true;
    installButton.setAttribute('aria-expanded', 'false');
  });
  window.addEventListener('appinstalled', () => { installButton.hidden = true; installPrompt = null; });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(error => console.error('No se pudo registrar el Service Worker:', error)));
  }

  /* Lienzo de exposición prolongada con emisores y física por partícula. */
  sparks = (() => {
    const canvas = $('#sparks');
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return null;
    const heroEl = $('.hero');
    const capacity = 600;
    const trailCapacity = 14;
    const freeParticles = Array.from({ length: capacity }, () => ({
      trail: Array.from({ length: trailCapacity }, () => ({ x: 0, y: 0 })),
      trailLength: 0, active: false
    }));
    const activeParticles = [];
    const emitters = [
      { kind: 'grinder', x: .12, y: .76, angle: -Math.PI / 3.2, spread: .2, rate: 110, color: '#ff9d20', radius: 32, emitting: false, nextToggle: 0, emissionRemainder: 0 },
      { kind: 'stick', x: .82, y: .48, angle: Math.PI / 2, spread: 2.8, rate: 42, color: '#ff6424', radius: 24, emitting: false, nextToggle: 0, emissionRemainder: 0 },
      { kind: 'mig', x: .53, y: .82, angle: -Math.PI / 2, spread: 1.5, rate: 86, color: '#ffe9a1', radius: 20, emitting: false, nextToggle: 0, emissionRemainder: 0 },
      { kind: 'cutoff', x: .88, y: .78, angle: -Math.PI / 2.3, spread: .25, rate: 120, color: '#ffb22b', radius: 35, emitting: false, nextToggle: 0, emissionRemainder: 0 },
      { kind: 'plasma', x: .86, y: .20, angle: Math.PI / 2, spread: .18, rate: 90, color: '#b9edff', radius: 30, emitting: false, nextToggle: 0, emissionRemainder: 0 },
      { kind: 'oxy', x: .65, y: .16, angle: Math.PI / 2, spread: .4, rate: 30, color: '#ff7328', radius: 26, emitting: false, nextToggle: 0, emissionRemainder: 0 }
    ];
    let width = 0, height = 0, dpr = 1, running = false, inHero = true, disabled = false, raf = 0, lastTime = 0;
    let theme = root.dataset.theme || 'dark', lowQuality = false, slowFrames = 0, frameCount = 0, fpsTime = 0;
    let pointer = { x: -1000, y: -1000, active: false };
    const glowSprites = new Map();
    function sprite(color) {
      if (glowSprites.has(color)) return glowSprites.get(color);
      const spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = spriteCanvas.height = 64;
      const spriteCtx = spriteCanvas.getContext('2d');
      const gradient = spriteCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, color); gradient.addColorStop(.12, color); gradient.addColorStop(1, 'transparent');
      spriteCtx.fillStyle = gradient; spriteCtx.fillRect(0, 0, 64, 64);
      glowSprites.set(color, spriteCanvas);
      return spriteCanvas;
    }
    function resize() {
      const rect = heroEl.getBoundingClientRect();
      width = rect.width; height = rect.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
      paintStill();
    }
    function paintStill() {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = theme === 'dark' ? 'lighter' : 'source-over';
      emitters.forEach(emitter => {
        const x = emitter.x * width, y = emitter.y * height;
        const glowRadius = emitter.radius * (theme === 'dark' ? 1.7 : .85);
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, glowRadius);
        gradient.addColorStop(0, theme === 'dark' ? 'rgba(255,132,48,.12)' : 'rgba(154,52,18,.018)');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient; ctx.fillRect(x - glowRadius, y - glowRadius, glowRadius * 2, glowRadius * 2);
        ctx.strokeStyle = theme === 'dark' ? 'rgba(174,184,194,.13)' : 'rgba(48,57,65,.2)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x - 18, y + 9); ctx.lineTo(x + 24, y + 9); ctx.lineTo(x + 30, y + 15); ctx.stroke();
        ctx.fillStyle = theme === 'dark' ? 'rgba(230,126,56,.48)' : 'rgba(178,58,14,.62)';
        ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
    }
    function createParticle(emitter, multiplier = 1) {
      if (activeParticles.length >= (lowQuality ? 220 : capacity) || !freeParticles.length) return;
      const gaussian = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.2;
      let angle = emitter.angle + gaussian() * emitter.spread;
      if (emitter.kind === 'stick') angle = Math.random() * Math.PI * 2;
      const speedBase = { grinder: 340, stick: 170, mig: 120, cutoff: 450, plasma: 390, oxy: 115 }[emitter.kind];
      const speed = speedBase * (.55 + Math.random() * 1.2) * (emitter.kind === 'oxy' ? .48 : 1);
      const mass = emitter.kind === 'stick' || emitter.kind === 'oxy' ? 1.5 : .6 + Math.random();
      const baseSize = emitter.kind === 'stick' || emitter.kind === 'oxy' ? 1.5 + Math.random() * 2.5 : .55 + Math.random() * 1.25;
      const size = baseSize * (theme === 'light' ? .82 : 1);
      const sourceWobble = Math.sin(performance.now() * .002 + emitter.y * 10) * 3;
      const x = emitter.x * width + sourceWobble + (Math.random() - .5) * 12;
      const y = emitter.y * height + Math.sin(performance.now() * .0017 + emitter.x * 8) * 2 + (Math.random() - .5) * 9;
      if (pointer.active && Math.hypot(pointer.x - x, pointer.y - y) < 180) angle += (pointer.x - x) / 180 * .18;
      const baseLife = emitter.kind === 'oxy' ? 1.1 + Math.random() * .8 : emitter.kind === 'stick' ? .65 + Math.random() * .8 : .25 + Math.random() * .65;
      const life = baseLife * (theme === 'light' ? .58 : 1);
      const trailLength = (4 + speed / 50) * (theme === 'light' ? .46 : 1);
      const particle = freeParticles.pop();
      Object.assign(particle, { active: true, x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size, mass, life, maxLife: life, temp: 1, emitter, maxTrail: Math.ceil(Math.min(trailCapacity, trailLength)), phase: Math.random() * 7, bounces: emitter.kind === 'stick' || emitter.kind === 'oxy' ? 1 : 0, fragments: false, multiplier, stainless: emitter.kind === 'grinder' && Math.random() < .17, trailLength: 1 });
      particle.trail[0].x = x; particle.trail[0].y = y;
      activeParticles.push(particle);
    }
    function temperatureColor(temp, kind) {
      if (theme === 'light') {
        if (kind === 'plasma') {
          if (temp > .8) return '#075985';
          if (temp > .62) return '#0e7490';
          if (temp > .42) return '#155e75';
          return '#164e63';
        }
        if (temp > .82) return '#ea580c';
        if (temp > .62) return '#c2410c';
        if (temp > .42) return '#9a3412';
        if (temp > .2) return '#7c2d12';
        return '#713f12';
      }
      if (kind === 'plasma' && temp > .8) return '#d9f7ff';
      if (temp > .82) return '#fff8dc';
      if (temp > .62) return '#fff08a';
      if (temp > .42) return '#ffad35';
      if (temp > .2) return '#e64b1d';
      return '#752d21';
    }
    function spawnFragments(particle) {
      if (particle.fragments || particle.stainless || particle.emitter.kind !== 'grinder' || Math.random() > .028) return;
      particle.fragments = true;
      for (let i = 0; i < 3 + Math.floor(Math.random() * 4); i++) {
        const fragment = freeParticles.pop();
        if (!fragment || activeParticles.length >= (lowQuality ? 220 : capacity)) return;
        const angle = Math.random() * Math.PI * 2;
        Object.assign(fragment, { active: true, x: particle.x, y: particle.y, vx: particle.vx * .08 + Math.cos(angle) * (55 + Math.random() * 90), vy: particle.vy * .08 + Math.sin(angle) * (55 + Math.random() * 90), size: .45 + Math.random() * .7, mass: .55, life: .12 + Math.random() * .18, maxLife: .25, temp: 1, emitter: particle.emitter, maxTrail: 3, phase: Math.random() * 7, bounces: 0, fragments: true, multiplier: 1, stainless: false, trailLength: 1 });
        fragment.trail[0].x = particle.x; fragment.trail[0].y = particle.y;
        activeParticles.push(fragment);
      }
    }
    function drawParticles(dt) {
      const fade = Math.min(.35, dt * (theme === 'dark' ? 2.6 : 11.5));
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0,0,0,${fade})`;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = theme === 'dark' ? 'lighter' : 'source-over';
      for (let i = activeParticles.length - 1; i >= 0; i--) {
        const particle = activeParticles[i];
        const e = particle.emitter;
        particle.life -= dt;
        if (particle.life <= 0 || particle.y > height + 10 || particle.x < -12 || particle.x > width + 12) {
          particle.active = false;
          freeParticles.push(particle);
          activeParticles[i] = activeParticles[activeParticles.length - 1];
          activeParticles.pop();
          continue;
        }
        const drag = Math.max(.25, 1 - dt * (particle.mass < 1 ? 1.5 : .5));
        const turbulence = Math.sin((particle.phase + lastTime * .0007) * 2.5) * 13;
        particle.vx = particle.vx * drag + turbulence * dt;
        particle.vy = particle.vy * drag + 180 * particle.mass * dt;
        particle.x += particle.vx * dt; particle.y += particle.vy * dt;
        if (particle.bounces && particle.y > e.y * height + 105) {
          particle.y = e.y * height + 105;
          particle.vy *= -.24; particle.vx *= .68; particle.bounces--;
          particle.temp *= .65;
        }
        particle.temp = Math.max(.05, particle.life / particle.maxLife);
        if (particle.trailLength < particle.maxTrail) particle.trailLength++;
        for (let j = particle.trailLength - 1; j > 0; j--) {
          particle.trail[j].x = particle.trail[j - 1].x;
          particle.trail[j].y = particle.trail[j - 1].y;
        }
        particle.trail[0].x = particle.x; particle.trail[0].y = particle.y;
        spawnFragments(particle);
        const flicker = .75 + Math.sin(lastTime * .015 + particle.phase) * .2 + Math.random() * .12;
        const color = particle.stainless && particle.temp > .42 ? (theme === 'light' ? '#b93820' : '#f05235') : temperatureColor(particle.temp, e.kind);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let j = particle.trailLength - 1; j > 0; j--) {
          const a = particle.trail[j], b = particle.trail[j - 1];
          const fadeTrail = 1 - j / particle.trailLength;
          ctx.globalAlpha = fadeTrail * particle.temp * flicker * (theme === 'light' ? .82 : .85);
          ctx.strokeStyle = j === 1 && particle.temp > .8 && theme === 'dark' ? '#fffde8' : color;
          ctx.lineWidth = Math.max(.35, particle.size * fadeTrail);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(a.x + (b.x - a.x) * .45, a.y + (b.y - a.y) * .25, b.x, b.y); ctx.stroke();
        }
        if (theme === 'dark' && !lowQuality && particle.temp > .72 && particle.size > 1) {
          const halo = sprite(color);
          ctx.globalAlpha = (particle.temp - .6) * .24;
          ctx.drawImage(halo, particle.x - 16, particle.y - 16, 32, 32);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.size * .7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    function drawEmitters(now) {
      const mobileFactor = width < 600 ? .46 : 1;
      const lightThemeFactor = theme === 'light' ? .35 : 1;
      emitters.forEach((emitter, index) => {
        if (width < 560 && index === 5) return;
        if (now >= emitter.nextToggle) {
          emitter.emitting = !emitter.emitting;
          emitter.nextToggle = now + (emitter.emitting ? 250 + Math.random() * 850 : 180 + Math.random() * 1450);
        }
        const active = emitter.emitting;
        const pointerBoost = pointer.active && Math.hypot(pointer.x - emitter.x * width, pointer.y - emitter.y * height) < 180 ? 1.7 : 1;
        if (active && !disabled) {
          const rateBoost = 1 + scrollVelocity * .25;
          emitter.emissionRemainder += emitter.rate * dtForEmission * mobileFactor * lightThemeFactor * rateBoost * pointerBoost;
          const count = Math.floor(emitter.emissionRemainder);
          emitter.emissionRemainder -= count;
          for (let i = 0; i < count; i++) createParticle(emitter, rateBoost);
        }
        if (emitter.kind === 'stick' || emitter.kind === 'plasma') {
          ctx.globalCompositeOperation = theme === 'dark' ? 'lighter' : 'source-over';
          const x = emitter.x * width, y = emitter.y * height;
          const alpha = active
            ? theme === 'dark' ? .3 + Math.random() * .55 : .12 + Math.random() * .2
            : theme === 'dark' ? .06 : .015;
          const arcColor = theme === 'dark'
            ? (emitter.kind === 'plasma' ? '130,220,255' : '120,190,255')
            : (emitter.kind === 'plasma' ? '8,104,137' : '29,78,110');
          ctx.fillStyle = `rgba(${arcColor},${alpha})`;
          ctx.beginPath(); ctx.arc(x, y, active ? 2 + Math.random() * 4 : 1.5, 0, Math.PI * 2); ctx.fill();
        }
      });
      ctx.globalCompositeOperation = theme === 'dark' ? 'lighter' : 'source-over';
      emitters.forEach((emitter, index) => {
        if (theme === 'light' && !emitter.emitting) return;
        const strength = theme === 'dark'
          ? .025 + (Math.sin(now * .006 + index * 2) + 1) * .018
          : .004 + (Math.sin(now * .006 + index * 2) + 1) * .004;
        const x = emitter.x * width, y = emitter.y * height;
        const radius = emitter.radius * (theme === 'dark' ? 2 : 1.1);
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, theme === 'dark' ? `rgba(255,126,45,${strength})` : `rgba(154,52,18,${strength})`);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      });
      ctx.globalCompositeOperation = 'source-over';
    }
    let dtForEmission = 0;
    function frame(now) {
      if (!running) return;
      if (!lastTime) lastTime = now;
      const dt = Math.min(.033, Math.max(.001, (now - lastTime) / 1000));
      lastTime = now; dtForEmission = dt;
      drawEmitters(now);
      drawParticles(dt);
      scrollVelocity = Math.max(0, scrollVelocity - dt * 1.5);
      frameCount++;
      if (now - fpsTime > 2000) {
        const fps = frameCount * 1000 / (now - fpsTime || 1);
        slowFrames = fps < 45 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (slowFrames >= 2) lowQuality = true;
        frameCount = 0; fpsTime = now;
      }
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (running || !inHero || document.hidden || disabled) return;
      running = true; lastTime = 0; fpsTime = performance.now(); frameCount = 0;
      raf = requestAnimationFrame(frame);
    }
    function stop() { running = false; cancelAnimationFrame(raf); raf = 0; }
    function setMotionDisabled(value) {
      disabled = value;
      if (disabled) {
        stop();
        while (activeParticles.length) {
          const particle = activeParticles.pop();
          particle.active = false;
          freeParticles.push(particle);
        }
        paintStill();
      }
      else if (inHero && !document.hidden) start();
    }
    const visibilityObserver = new IntersectionObserver(([entry]) => { inHero = entry.isIntersecting; if (inHero) start(); else stop(); });
    visibilityObserver.observe(heroEl);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    window.addEventListener('pointermove', event => {
      if (matchMedia('(pointer: fine)').matches) { const rect = canvas.getBoundingClientRect(); pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top, active: true }; }
    }, { passive: true });
    window.addEventListener('pointerleave', () => { pointer.active = false; }, { passive: true });
    resize();
    return {
      setTheme(value) { theme = value; paintStill(); },
      setMotionDisabled,
      setHeroVisible(value) { inHero = value; if (value) start(); else stop(); }
    };
  })();
  sparks?.setMotionDisabled(a11yState.reduceMotion || prefersReducedMotion.matches);
})();
