// Home page slider. Photos crossfade and advance on their own; picking a slide by hand
// (dots, arrows, swipe, arrow keys) shows it and restarts the countdown without stopping the show.
// The countdown waits while the pointer is over the picture, while keyboard focus is inside,
// and while the slider is off screen. The pause button stops it until pressed again.
(() => {
  const carousel = document.querySelector('[data-hero-carousel]');
  if (!carousel) return;
  const slides = Array.from(carousel.querySelectorAll('[data-hero-slide]'));
  const dots = Array.from(carousel.querySelectorAll('[data-hero-select]'));
  const arrows = Array.from(carousel.querySelectorAll('[data-hero-step]'));
  const stage = carousel.querySelector('[data-hero-stage]');
  const controls = carousel.querySelector('[data-hero-controls]');
  const toggle = carousel.querySelector('[data-hero-rotation]');
  const status = carousel.querySelector('[data-hero-status]');
  if (slides.length < 2 || dots.length !== slides.length || !stage || !controls || !toggle) return;

  const INTERVAL = 6000;
  const SWIPE_DISTANCE = 40;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canCount = typeof toggle.animate === 'function';

  let current = 0;
  let stopped = reducedMotion || !canCount;
  let countdown = null; // fills the ring on the active dot; when it ends, the next slide shows
  const holds = new Set();
  let swipeStart = null;

  function show(index, byVisitor) {
    const next = (index + slides.length) % slides.length;
    if (next !== current) {
      // The outgoing photo stays opaque underneath while the new one fades in over it.
      slides.forEach(slide => slide.classList.remove('is-previous'));
      slides[current].classList.replace('is-active', 'is-previous');
      slides[next].classList.add('is-active');
      slides[current].setAttribute('aria-hidden', 'true');
      slides[next].removeAttribute('aria-hidden');
      dots[current].setAttribute('aria-pressed', 'false');
      dots[next].setAttribute('aria-pressed', 'true');
      current = next;
      if (byVisitor && status) status.textContent = `Картина ${current + 1} из ${slides.length}: ${slides[current].alt}`;
    }
    restartCountdown();
  }

  function restartCountdown() {
    if (countdown) {
      countdown.onfinish = null;
      countdown.cancel();
      countdown = null;
    }
    if (stopped) return;
    const ring = dots[current].querySelector('[data-hero-progress]');
    countdown = ring.animate({ strokeDashoffset: [1, 0] }, { duration: INTERVAL });
    // Under an open dialog the picture is not visible, so the turn is skipped rather than spent.
    countdown.onfinish = () => (document.querySelector('dialog[open]') ? restartCountdown() : show(current + 1, false));
    if (holds.size) countdown.pause();
  }

  function hold(reason, active) {
    if (active) holds.add(reason);
    else holds.delete(reason);
    if (!countdown) return;
    if (holds.size) countdown.pause();
    else countdown.play();
  }

  function setStopped(value) {
    stopped = value;
    toggle.classList.toggle('is-paused', stopped);
    toggle.setAttribute('aria-label', stopped ? 'Запустить показ картин' : 'Остановить показ картин');
    carousel.classList.toggle('is-playing', !stopped);
    restartCountdown();
  }

  dots.forEach((dot, index) => dot.addEventListener('click', () => show(index, true)));
  arrows.forEach(arrow => arrow.addEventListener('click', () => show(current + Number(arrow.dataset.heroStep), true)));
  toggle.addEventListener('click', () => setStopped(!stopped));

  carousel.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1), true);
  });

  stage.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') hold('hover', true);
  });
  stage.addEventListener('pointerleave', () => hold('hover', false));
  // A mouse click leaves focus on the button without :focus-visible; only keyboard focus holds.
  carousel.addEventListener('focusin', () => hold('focus', Boolean(carousel.querySelector(':focus-visible'))));
  carousel.addEventListener('focusout', () => hold('focus', false));
  document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      hold('offscreen', !entries[entries.length - 1].isIntersecting);
    }, { threshold: 0.25 }).observe(stage);
  }

  stage.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    swipeStart = { x: event.clientX, y: event.clientY };
  });
  stage.addEventListener('pointerup', event => {
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    show(current + (dx < 0 ? 1 : -1), true);
  });
  stage.addEventListener('pointercancel', () => {
    swipeStart = null;
  });

  slides.forEach((slide, index) => {
    slide.hidden = false;
    slide.draggable = false;
    slide.classList.toggle('is-active', index === 0);
    if (index > 0) slide.setAttribute('aria-hidden', 'true');
  });
  arrows.forEach(arrow => {
    arrow.hidden = false;
  });
  carousel.classList.add('is-enhanced');
  controls.hidden = false;
  // With reduced motion, or without the animation API, the show never runs, so there is nothing to pause.
  toggle.hidden = stopped;
  setStopped(stopped);
})();
