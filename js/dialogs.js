// The artwork dialog, the request form and the cookie notice are the same on every page,
// so they live here once and are added to the page before the scripts that drive them run.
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
    <div class="dialog-copy" id="art-copy"><p id="art-counter" class="art-counter" hidden></p><h2 id="art-title"></h2><p id="art-info"></p><dl id="art-attribution" class="art-attribution" hidden></dl><p id="art-note" class="art-note" hidden></p><div id="art-source-links" class="art-source-links" hidden></div><button class="button ink" id="art-action" data-request="purchase"></button></div>
  </div>
  <p class="visually-hidden" id="art-status" aria-live="polite"></p>
  <template id="art-placement-template"><div class="placement"><img class="placement-room" src="images/interiors/hero-interior.jpg" alt="Классический интерьер с комодом"><div class="placement-frame"><img alt=""></div></div></template>
</dialog>

<dialog id="request-dialog" aria-labelledby="request-title">
  <button class="close" data-close aria-label="Закрыть">×</button>
  <div class="dialog-copy">
    <h2 id="request-title" tabindex="-1">Обсудить заказ</h2>
    <p id="request-work" hidden></p>
    <form id="request-form" method="dialog" data-endpoint="${siteConfig.formEndpoint}" data-mailbox="${siteConfig.formEmail}" data-metrika="${siteConfig.metrika}">
      <div class="request-field">
        <label for="intent">Что хотите обсудить?</label>
        <select id="intent" name="intent">
          <option value="purchase">Готовая картина</option>
          <option value="copy" selected>Картина на заказ</option>
          <option value="fitting">Примерка к интерьеру</option>
          <option value="trade">Дизайн-проект</option>
        </select>
      </div>
      <fieldset class="request-contact">
        <legend>Как с вами связаться?</legend>
        <div class="request-contact-options">
          <label><input type="radio" name="contact-method" value="phone" checked> Телефон</label>
          <label><input type="radio" name="contact-method" value="email"> Email</label>
        </div>
      </fieldset>
      <div class="request-field" id="request-phone-field">
        <label for="request-phone">Номер телефона</label>
        <input id="request-phone" name="phone" type="tel" autocomplete="tel" maxlength="32" placeholder="+7 (___) ___-__-__" required>
      </div>
      <div class="request-field" id="request-email-field" hidden>
        <label for="request-email">Электронная почта</label>
        <input id="request-email" name="email" type="email" autocomplete="email" maxlength="254" placeholder="name@example.com" required disabled>
      </div>
      <div class="request-field">
        <label for="notes">Комментарий <span>· необязательно</span></label>
        <textarea id="notes" name="notes" rows="2" maxlength="2000" placeholder="Желаемый размер или ссылка на фото интерьера"></textarea>
      </div>
      <div class="request-trap" aria-hidden="true">
        <label for="request-extra">Оставьте это поле пустым</label>
        <input id="request-extra" name="extra" type="text" tabindex="-1" autocomplete="off">
      </div>
      <label class="request-consent"><input id="request-consent" type="checkbox" required> <span>Даю <a href="consent.html" target="_blank" rel="noopener">согласие на обработку персональных данных</a> для ответа на заявку на условиях <a href="privacy.html" target="_blank" rel="noopener">политики обработки персональных данных</a></span></label>
      <button class="button ink" id="request-submit" type="submit">Отправить заявку</button>
    </form>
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

<div id="cookie-banner" class="cookie-banner dark" role="region" aria-label="Файлы cookie" hidden>
  <p>Сайт использует файлы cookie и сервис «Яндекс Метрика», чтобы понимать, какие страницы смотрят посетители. Подробнее — в <a href="privacy.html">политике обработки персональных данных</a>.</p>
  <div class="cookie-actions">
    <button class="button gold" type="button" data-cookie="accepted">Принять</button>
    <button class="button outline" type="button" data-cookie="declined">Отказаться</button>
  </div>
</div>
`);
