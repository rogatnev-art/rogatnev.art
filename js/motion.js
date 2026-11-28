// Page motion: scroll reveals. Without this script, or with reduced motion,
// nothing is hidden and the page reads the same.
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const targets = [
    '.section-heading', '.art-card', '.series-card', '.series-pair', '.series-works > h2',
    '.split > *', '.order h2', '.order-grid > div', '.artist-teaser > *',
    '.artist-editorial > *', '.catalog-variants', '.contact-inner',
  ].join(',');
  const STAGGER = 80;
  const DURATION = 600; // matches .reveal in motion.css

  // Drop the helper classes afterwards so they cannot interfere with hover transitions.
  function finish(element) {
    element.classList.remove('reveal', 'is-revealed');
    element.style.transitionDelay = '';
  }

  const observer = new IntersectionObserver(entries => {
    let position = 0;
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      const passed = boundingClientRect.bottom <= 0; // scrolled past, e.g. after a restored scroll position
      if (!isIntersecting && !passed) continue;
      observer.unobserve(target);
      if (passed) {
        finish(target);
        continue;
      }
      const delay = Math.min(position++, 5) * STAGGER;
      target.style.transitionDelay = `${delay}ms`;
      target.classList.add('is-revealed');
      setTimeout(finish, delay + DURATION + 100, target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });

  // Only what starts below the fold is hidden; the first screen is never touched.
  const fold = window.innerHeight;
  const below = Array.from(document.querySelectorAll(targets))
    .filter(element => element.getBoundingClientRect().top >= fold);
  for (const element of below) {
    element.classList.add('reveal');
    observer.observe(element);
  }
})();
