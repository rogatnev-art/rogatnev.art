(() => {
  const carousel = document.querySelector('[data-hero-carousel]');
  if (!carousel) return;
  const slides = Array.from(carousel.querySelectorAll('[data-hero-slide]'));
  const dots = Array.from(carousel.querySelectorAll('[data-hero-select]'));
  const arrows = Array.from(carousel.querySelectorAll('[data-hero-step]'));
  const stage = carousel.querySelector('[data-hero-stage]');
  const controls = carousel.querySelector('[data-hero-controls]');
  const rotation = carousel.querySelector('[data-hero-rotation]');
  const rotationLabel = carousel.querySelector('[data-hero-rotation-label]');
  const status = carousel.querySelector('[data-hero-status]');
  if (slides.length < 2 || dots.length !== slides.length || !stage || !controls || !rotation) return;

  const INTERVAL = 7000;
  const FADE = 600;
  const DECODE_LIMIT = 1500;
  const SWIPE_DISTANCE = 40;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canAnimate = typeof stage.animate === 'function';

  let current = 0; // slide on screen
  let target = 0; // latest requested slide, may still be decoding
  let requests = 0;
  let fade = null;
  let progress = null; // animation on the active dot; doubles as the autoplay timer
  let paused = reducedMotion.matches || !canAnimate;
  let forced = false; // the visitor pressed play: hover and focus no longer hold the rotation
  let hovered = false;
  let focused = false;
  let inView = true;
  let swipeStart = null;

  function settle() {
    if (fade) fade.cancel();
    fade = null;
    slides.forEach((slide, index) => slide.classList.toggle('is-shown', index === current));
  }

  function activate(index) {
    if (index !== current) {
      settle();
      // The previous slide stays visible underneath until the new one is opaque.
      slides[current].classList.remove('is-current');
      current = index;
      slides[current].classList.add('is-shown', 'is-current');
      if (canAnimate && !reducedMotion.matches) {
        fade = slides[current].animate({ opacity: [0, 1] }, { duration: FADE, easing: 'cubic-bezier(.22, .61, .36, 1)' });
        fade.onfinish = settle;
      } else {
        settle();
      }
    }
    syncRotation();
  }

  function show(index, byVisitor) {
    target = (index + slides.length) % slides.length;
    const request = ++requests;
    const slide = slides[target];
    dots.forEach((dot, position) => dot.setAttribute('aria-pressed', String(position === target)));
    stopProgress();
    if (byVisitor && status) status.textContent = `Картина ${target + 1} из ${slides.length}: ${slide.alt}`;
    whenDecoded(slide).then(() => {
      if (request === requests) activate(target);
    });
  }

  // Wait for the picture so the fade never reveals a half-painted slide,
  // but not forever: decode() can stall on a slow connection.
  function whenDecoded(slide) {
    if (typeof slide.decode !== 'function') return Promise.resolve();
    return Promise.race([
      slide.decode().catch(() => {}),
      new Promise(resolve => setTimeout(resolve, DECODE_LIMIT)),
    ]);
  }

  function stopProgress() {
    if (!progress) return;
    progress.onfinish = null;
    progress.cancel();
    progress = null;
  }

  function shouldRun() {
    return !document.hidden && inView && (forced || (!hovered && !focused));
  }

  function syncRotation() {
    if (paused || target !== current) {
      stopProgress();
      return;
    }
    if (!progress) {
      const ring = dots[current].querySelector('[data-hero-progress]');
      progress = ring.animate({ strokeDashoffset: [1, 0] }, { duration: INTERVAL, fill: 'forwards' });
      progress.onfinish = () => show(current + 1, false);
    }
    if (shouldRun()) progress.play();
    else progress.pause();
  }

  function setPaused(value, byVisitor) {
    paused = value;
    forced = Boolean(byVisitor) && !value;
    rotation.classList.toggle('is-paused', paused);
    rotationLabel.textContent = paused ? 'Продолжить' : 'Пауза';
    carousel.classList.toggle('is-playing', !paused);
    syncRotation();
  }

  // Choosing a picture by hand stops the rotation so it does not slide away.
  function pick(index) {
    show(index, true);
    setPaused(true, true);
  }

  dots.forEach((dot, index) => dot.addEventListener('click', () => pick(index)));
  arrows.forEach(arrow => arrow.addEventListener('click', () => pick(target + Number(arrow.dataset.heroStep))));
  rotation.addEventListener('click', () => setPaused(!paused, true));

  carousel.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    pick(target + (event.key === 'ArrowRight' ? 1 : -1));
  });

  stage.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    syncRotation();
  });
  stage.addEventListener('pointerleave', () => {
    hovered = false;
    syncRotation();
  });
  carousel.addEventListener('focusin', () => {
    focused = Boolean(carousel.querySelector(':focus-visible'));
    syncRotation();
  });
  carousel.addEventListener('focusout', () => {
    focused = false;
    syncRotation();
  });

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
    pick(target + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', () => {
    swipeStart = null;
  });

  document.addEventListener('visibilitychange', syncRotation);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      inView = entries[entries.length - 1].isIntersecting;
      syncRotation();
    }, { threshold: 0.25 }).observe(stage);
  }
  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener('change', () => {
      rotation.hidden = reducedMotion.matches || !canAnimate;
      if (reducedMotion.matches) setPaused(true, false);
    });
  }

  slides[0].classList.add('is-shown', 'is-current');
  carousel.classList.add('is-enhanced');
  slides.forEach(slide => {
    slide.hidden = false;
    slide.draggable = false;
  });
  arrows.forEach(arrow => {
    arrow.hidden = false;
  });
  controls.hidden = false;
  rotation.hidden = paused;
  setPaused(paused, false);
})();
