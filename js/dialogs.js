// The artwork dialog, the diploma viewer, the request form and the cookie notice are the same
// on every page, so they live here once and are added before the scripts that drive them run.
document.body.insertAdjacentHTML('beforeend', `
<dialog id="art-dialog" aria-labelledby="art-title">
  <button class="close" data-close aria-label="Закрыть">×</button>
  <div class="dialog-art">
    <div class="art-media">
      <div class="art-display" id="art-stage">
        <div class="art-layers" id="art-layers"></div>
        <button class="art-step art-step--prev" type="button" data-art-step="-1" aria-label="Предыдущая работа" hidden><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg></button>
        <button class="art-step art-step--next" type="button" data-art-step="1" aria-label="Следующая работа" hidden><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg></button>
      </div>
      <div class="view-options" id="art-views" hidden>
        <button type="button" id="art-original" aria-pressed="true">Работа</button>
        <button type="button" id="art-framed" aria-pressed="false" hidden>В раме</button>
        <button type="button" id="art-interior" aria-pressed="false">В интерьере</button>
      </div>
      <p id="art-caption" class="art-caption" hidden>Визуализация в интерьере</p>
    </div>
    <div class="dialog-copy" id="art-copy">
      <div class="art-text" id="art-text" role="group" aria-labelledby="art-title">
        <div class="art-meta"><p id="art-counter" class="art-counter" hidden></p><button class="plain" id="art-share" type="button">Скопировать ссылку</button></div>
        <p id="art-share-note" class="art-share-note" hidden></p>
        <input id="art-share-link" class="art-share-link" type="text" readonly aria-label="Ссылка на эту работу" hidden>
        <h2 id="art-title"></h2><p id="art-info" class="art-details"></p><dl id="art-attribution" class="art-attribution" hidden></dl><p id="art-note" class="art-note" hidden></p><div id="art-diplomas" class="art-diplomas" hidden></div>
      </div>
      <div class="art-actions"><button class="button ink" id="art-action" data-request="purchase"></button></div>
    </div>
  </div>
  <p class="visually-hidden" id="art-status" aria-live="polite"></p>
  <template id="art-placement-template"><div class="placement"><img class="placement-room" src="images/interiors/hero-interior.jpg" alt="Классический интерьер с комодом"><div class="placement-frame"><img alt=""></div></div></template>
</dialog>

<dialog id="diploma-dialog" aria-labelledby="diploma-title">
  <button class="close" data-close aria-label="Закрыть">×</button>
  <div class="diploma-head">
    <h2 id="diploma-title"></h2>
    <p id="diploma-work"></p>
  </div>
  <div class="diploma-stage" id="diploma-stage" role="group" aria-label="Скан диплома">
    <img id="diploma-image" alt="" draggable="false">
    <p class="diploma-fail" id="diploma-fail" hidden>Скан не загрузился. Проверьте соединение и откройте диплом ещё раз.</p>
  </div>
  <div class="diploma-bar" id="diploma-bar">
    <button class="diploma-step" type="button" data-diploma-step="-1" aria-label="Предыдущий диплом"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg></button>
    <span class="diploma-count" id="diploma-count" aria-hidden="true"></span>
    <button class="diploma-step" type="button" data-diploma-step="1" aria-label="Следующий диплом"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg></button>
    <button class="diploma-zoom" id="diploma-zoom" type="button" hidden>Увеличить</button>
  </div>
  <p class="visually-hidden" id="diploma-status" aria-live="polite"></p>
</dialog>

<dialog id="request-dialog" aria-labelledby="request-title">
  <button class="close" data-close aria-label="Закрыть">×</button>
  <div class="dialog-copy">
    <h2 id="request-title" tabindex="-1">Обсудить заказ</h2>
    <p id="request-work" hidden></p>
    <form id="request-form" method="dialog" novalidate data-endpoint="${siteConfig.formEndpoint}" data-mailbox="${siteConfig.formEmail}" data-metrika="${siteConfig.metrika}">
      <div class="request-field">
        <label for="intent">Что хотите обсудить?</label>
        <select id="intent" name="intent">
          <option value="purchase">Готовая картина</option>
          <option value="copy" selected>Картина на заказ</option>
          <option value="fitting">Примерка к интерьеру</option>
          <option value="trade">Дизайн-проект</option>
        </select>
      </div>
      <fieldset class="request-contact" aria-describedby="request-contact-note">
        <legend>Как с вами связаться?</legend>
        <div class="request-contact-options">
          <label><input type="radio" name="contact-method" value="phone" checked> Телефон</label>
          <label><input type="radio" name="contact-method" value="email"> Email</label>
        </div>
        <p class="request-note" id="request-contact-note">Достаточно одного способа: ответим так, как вам удобнее.</p>
      </fieldset>
      <div class="request-field" id="request-phone-field">
        <label for="request-phone">Номер телефона</label>
        <input id="request-phone" name="phone" type="tel" autocomplete="tel" maxlength="32" placeholder="+7 921 123-45-67" required>
        <p class="request-note" id="request-phone-note">Подойдёт любая привычная запись: с +7, с 8 или просто 10 цифр. Номер другой страны — со знаком + и кодом страны.</p>
      </div>
      <div class="request-field" id="request-email-field" hidden>
        <label for="request-email">Электронная почта</label>
        <input id="request-email" name="email" type="email" autocomplete="email" maxlength="254" placeholder="name@example.com" required disabled>
        <p class="request-note" id="request-email-note" hidden></p>
      </div>
      <div class="request-field">
        <label for="notes">Комментарий <span>· необязательно</span></label>
        <textarea id="notes" name="notes" rows="2" maxlength="2000"></textarea>
        <p class="request-note" id="notes-note"></p>
        <p class="request-count" id="notes-count" hidden></p>
      </div>
      <div class="request-trap" aria-hidden="true">
        <label for="request-extra">Оставьте это поле пустым</label>
        <input id="request-extra" name="extra" type="text" tabindex="-1" autocomplete="off">
      </div>
      <div class="request-consent-field">
        <label class="request-consent"><input id="request-consent" type="checkbox" required> <span>Даю <a href="consent.html" target="_blank" rel="noopener">согласие на обработку персональных данных<span class="visually-hidden"> (откроется в новой вкладке)</span></a> для ответа на заявку на условиях <a href="privacy.html" target="_blank" rel="noopener">политики обработки персональных данных<span class="visually-hidden"> (откроется в новой вкладке)</span></a></span></label>
        <p class="request-note" id="request-consent-note" hidden></p>
      </div>
      <button class="button ink" id="request-submit" type="submit">Отправить заявку</button>
    </form>
    <p class="visually-hidden" id="request-announce" aria-live="polite"></p>
    <p id="request-status" role="status"></p>
    <div id="request-result" hidden>
      <div id="request-letter">
        <p class="request-letter-to">Адрес для письма: <span>${siteConfig.formEmail}</span></p>
        <pre id="request-text" tabindex="0"></pre>
        <div class="request-actions">
          <a class="button ink" id="request-mail-link" href="mailto:${siteConfig.formEmail}">Открыть письмо в почте</a>
          <button class="button outline" id="request-copy" type="button">Скопировать текст</button>
          <span id="request-copy-status" role="status"></span>
        </div>
      </div>
      <p class="request-direct">Телефон и почта мастерской: <a href="tel:${siteConfig.phone}">${siteConfig.phoneLabel}</a>, <a href="mailto:${siteConfig.email}">${siteConfig.email}</a></p>
      <div class="request-actions">
        <button class="button outline" id="request-edit" type="button">Вернуться к заявке</button>
        <button class="plain" data-close type="button">Закрыть</button>
      </div>
    </div>
  </div>
</dialog>
`);

// The cookie notice is fixed to the bottom of the window but comes first in the page,
// so the keyboard reaches its buttons before anything it may be covering.
document.body.insertAdjacentHTML('afterbegin', `
<div id="cookie-banner" class="cookie-banner dark" role="region" aria-label="Файлы cookie" hidden>
  <p><span class="cookie-full">Сайт использует файлы cookie и сервис «Яндекс Метрика», чтобы понимать, какие страницы смотрят посетители. Подробнее — в <a href="privacy.html">политике обработки персональных данных</a>.</span><span class="cookie-short">Сайт использует cookie и «Яндекс Метрику» для статистики посещений. <a href="privacy.html">Подробнее<span class="visually-hidden"> в политике обработки персональных данных</span></a></span></p>
  <div class="cookie-actions">
    <button class="button gold" type="button" data-cookie="accepted">Принять</button>
    <button class="button outline" type="button" data-cookie="declined">Отказаться</button>
  </div>
</div>
`);

// While the notice is shown, --cookie-space holds its height: the stylesheet uses it to keep
// focused controls and the footer's contacts from ending up underneath.
(() => {
  const banner = document.querySelector('#cookie-banner');
  if (!('ResizeObserver' in window)) return;
  new ResizeObserver(() => {
    const space = banner.hidden ? 0 : Math.ceil(window.innerHeight - banner.getBoundingClientRect().top);
    document.documentElement.style.setProperty('--cookie-space', `${space}px`);
  }).observe(banner);
})();
