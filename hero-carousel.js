(() => {
  const carousel = document.querySelector('[data-hero-carousel]');
  const slides = Array.from(carousel.querySelectorAll('[data-hero-slide]'));
  const selectors = Array.from(carousel.querySelectorAll('[data-hero-select]'));
  const controls = carousel.querySelector('[data-hero-controls]');
  const rotation = carousel.querySelector('[data-hero-rotation]');
  const rotationLabel = carousel.querySelector('[data-hero-rotation-label]');
  const stage = carousel.querySelector('[data-hero-stage]');
  let current = 0;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hovered = false;
  let timer;

  function showSlide(index) {
    slides[current].hidden = true;
    selectors[current].setAttribute('aria-pressed', 'false');
    current = index;
    slides[current].hidden = false;
    selectors[current].setAttribute('aria-pressed', 'true');
  }

  function scheduleRotation() {
    clearTimeout(timer);
    if (paused || hovered || document.hidden) return;
    timer = setTimeout(() => {
      showSlide((current + 1) % slides.length);
      scheduleRotation();
    }, 7000);
  }

  function setPaused(value) {
    paused = value;
    rotationLabel.textContent = paused ? 'Продолжить' : 'Пауза';
    rotation.classList.toggle('is-paused', paused);
    scheduleRotation();
  }

  selectors.forEach((selector, index) => {
    selector.addEventListener('click', () => {
      showSlide(index);
      setPaused(true);
    });
  });
  rotation.addEventListener('click', () => setPaused(!paused));
  stage.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    scheduleRotation();
  });
  stage.addEventListener('pointerleave', () => {
    hovered = false;
    scheduleRotation();
  });
  document.addEventListener('visibilitychange', scheduleRotation);
  controls.hidden = false;
  setPaused(paused);
})();
