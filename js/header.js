// The site header, the same on every page. A page includes it where the header goes:
//   <script src="js/header.js" data-current="copies"></script>
// data-current marks the open section in the menu: copies, series or artist; home is the main page.
(() => {
  const script = document.currentScript;
  const current = script.dataset.current;
  const home = current === 'home' ? '#top' : 'index.html';
  const link = (section, href, label) => `<a href="${href}"${current === section ? ' aria-current="page"' : ''}>${label}</a>`;
  script.insertAdjacentHTML('beforebegin', `
<header id="top" class="masthead masthead--compact dark">
  <div class="wrap header-inner">
    <a class="brand" href="${home}" aria-label="Мастерская Евгения Рогатнева, на главную"><img src="images/brand/monogram.webp" alt="" width="78" height="74"><span class="brand-label brand-label--upright">Мастерская Евгения Рогатнева<small>Санкт-Петербург</small></span></a>
    <nav aria-label="Основное меню">${link('copies', 'copies.html', 'Старые мастера')}${link('series', 'series.html', 'Современная живопись')}${link('artist', 'artist.html', 'О художнике')}</nav>
    <button class="button outline" type="button" data-request="copy">Обсудить заказ</button>
  </div>
</header>
`);
})();
