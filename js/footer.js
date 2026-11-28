// The site footer, the same on every page: <script src="js/footer.js"></script>
// Contacts come from js/site-config.js.
document.currentScript.insertAdjacentHTML('beforebegin', `
<footer id="contact" class="dark">
  <div class="wrap contact-inner">
    <a class="workroom-entry" href="workroom.html" aria-label="Вход в мастерскую" rel="nofollow" tabindex="-1">
      <img class="footer-mark" src="images/brand/monogram.webp" alt="" width="64" height="61">
    </a>
    <h2>Какую картину вы ищете?</h2>
    <p>Выберите работу, пришлите референс или ссылку на фото стены.</p>
    <button class="button gold" type="button" data-request="copy">Обсудить заказ</button>
    <div class="contact-links"><a href="mailto:${siteConfig.email}">${siteConfig.email}</a><a href="tel:${siteConfig.phone}">${siteConfig.phoneLabel}</a></div>
    <p class="legal-links"><a href="privacy.html">Политика обработки персональных данных</a><a href="consent.html">Согласие на обработку данных</a></p>
  </div>
</footer>
`);
