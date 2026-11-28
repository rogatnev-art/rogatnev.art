// Analytics starts only after the visitor accepts cookies; the choice is kept in localStorage.
(() => {
  const counter = typeof siteConfig === 'undefined' ? 0 : Number(siteConfig.metrika);
  const banner = document.querySelector('#cookie-banner');
  const storageKey = 'cookie-consent';
  let opener = null; // the control that reopened the notice, if any

  function savedChoice() {
    try {
      return localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  }

  function saveChoice(value) {
    try {
      if (value) localStorage.setItem(storageKey, value);
      else localStorage.removeItem(storageKey);
    } catch {
      // Storage is blocked: the banner will simply ask again on the next page.
    }
  }

  function startMetrika() {
    if (!counter || window.ym) return;
    window.ym = function () {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
    window.ym.l = Date.now();
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.append(script);
    window.ym(counter, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true });
  }

  const choice = savedChoice();
  if (choice === 'accepted') startMetrika();
  else if (!choice && banner) banner.hidden = false;

  document.addEventListener('click', event => {
    const answer = event.target.closest('[data-cookie]');
    if (answer && banner) {
      saveChoice(answer.dataset.cookie);
      banner.hidden = true;
      if (answer.dataset.cookie === 'accepted') startMetrika();
      if (opener) opener.focus();
      opener = null;
    }
    // The policy page offers a link to change the choice later.
    if (event.target.closest('[data-cookie-reset]') && banner) {
      event.preventDefault();
      opener = event.target.closest('[data-cookie-reset]');
      saveChoice(null);
      banner.hidden = false;
      banner.querySelector('button').focus();
    }
  });
})();
