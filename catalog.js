const catalogPage = document.querySelector('#catalog-page');
const selectedPage = catalogPage.dataset.page;
const seriesLinks = {
  'peterburgskie-paradnye': 'paradnye.html',
  'tikhiy-natyurmort': 'tikhiy-natyurmort.html',
  'arkhitektura-sveta': 'arkhitektura-sveta.html',
  'gorodskaya-tishina': 'gorodskaya-tishina.html',
  'antichny-ornament': 'antichny-ornament.html',
};
const workCountFormat = new Intl.PluralRules('ru');
const workCountLabels = { one: 'работа', few: 'работы', many: 'работ', other: 'работы' };

function artworkCard(work) {
  return `<article class="art-card" id="${work.id}">
    <button class="image-trigger art-image" data-art="${work.id}" type="button">
      <img src="${work.image}" alt="${work.title}" loading="lazy">
    </button>
    <h3>${work.title}</h3>
    <p>${work.details}${artworkAvailability(work)}</p>
    ${work.attribution?.author ? `<p class="art-author">Оригинал: ${work.attribution.author}${work.attribution.date ? ' · '+work.attribution.date : ''}</p>` : ''}
    ${work.attribution?.location ? `<p class="art-location">${work.attribution.location}</p>` : ''}
    <div class="catalog-actions">
      <button class="plain" data-art="${work.id}" type="button">Рассмотреть</button>
      ${work.frame ? `<button class="plain" data-art="${work.id}" data-view="frame" type="button">В раме</button>` : ''}
      ${work.interior || work.placement || work.staging ? `<button class="plain" data-art="${work.id}" data-view="interior" type="button">В интерьере</button>` : ''}
    </div>
  </article>`;
}

function seriesCard(series) {
  const href = seriesLinks[series.id];
  const count = series.works.length;
  const workLabel = workCountLabels[workCountFormat.select(count)];
  return `<article class="series-card">
    <a class="series-image" href="${href}">
      <img src="${series.cover}" alt="${series.title} в интерьере" loading="lazy">
    </a>
    <p class="media-label">${series.coverType}</p>
    <h2><a href="${href}">${series.title}</a></h2>
    <p>${series.description}</p>
    <a class="plain" href="${href}">Открыть серию · ${count} ${workLabel}</a>
  </article>`;
}

function catalogIntro(title, description, parent) {
  return `<nav class="breadcrumbs" aria-label="Путь к разделу"><a href="index.html">Главная</a>
    ${parent ? '<span aria-hidden="true">/</span><a href="series.html">Современные серии</a>' : ''}</nav>
    <div class="catalog-intro"><h1>${title}</h1><p>${description}</p></div>`;
}

function artworkGrid(works) {
  return `<div class="art-grid catalog-grid">${works.map(artworkCard).join('')}</div>`;
}

function artworkPair(work) {
  const room = work.staging ? stagedArtwork(work)
    : `<img src="${work.interior}" alt="${work.title} в интерьере" loading="lazy">`;
  return `<article class="series-pair" id="${work.id}">
    <header class="pair-title"><h3>${work.title}</h3><p>${work.details}${artworkAvailability(work)}</p></header>
    <div class="pair-grid">
      <figure>
        <button class="image-trigger pair-media" data-art="${work.id}" type="button" aria-label="Рассмотреть эскиз «${work.title}»">
          <img src="${work.image}" alt="${work.title}" loading="lazy">
        </button>
        <figcaption>Эскиз</figcaption>
      </figure>
      <figure>
        <button class="image-trigger pair-media" data-art="${work.id}" data-view="interior" type="button" aria-label="Рассмотреть «${work.title}» в интерьере">
          ${room}
        </button>
        <figcaption>Визуализация в интерьере</figcaption>
      </figure>
    </div>
  </article>`;
}

function variantsGallery(variants) {
  return `<details class="catalog-variants"><summary>Варианты цвета, композиции и размещения</summary>
    <div class="variant-grid">${variants.map(item => `<figure>
      <button type="button" class="image-trigger" data-art="${item.id}"><img src="${item.image}" alt="${item.title}" loading="lazy"></button>
      <figcaption>${item.title}<span>${item.details}${artworkAvailability(item)}</span></figcaption>
    </figure>`).join('')}</div>
  </details>`;
}

if (selectedPage === 'copies') {
  catalogPage.insertAdjacentHTML('beforeend', `<div class="wrap catalog-content">
    ${catalogIntro('Рукописные копии старых мастеров', 'Рукописные копии Евгения Рогатнева. В карточках собраны сведения об оригиналах и фотографии в рамах, где они есть. Цену картины обсуждаем по запросу.')}
    ${artworkGrid(catalogData.copies)}
  </div>`);
} else if (selectedPage === 'series') {
  catalogPage.insertAdjacentHTML('beforeend', `<div class="wrap catalog-content">
    ${catalogIntro('Современная интерьерная живопись', 'Пять серий эскизов с классической основой. Откройте серию, чтобы рассмотреть работы и примеры в интерьере.')}
    <div class="series-grid">${catalogData.series.map(seriesCard).join('')}</div>
  </div>`);
} else {
  const series = catalogData.series.find(item => item.id === selectedPage);
  catalogPage.insertAdjacentHTML('beforeend', `<div class="wrap catalog-content">
    ${catalogIntro(series.title, series.description, true)}
    <figure class="series-cover"><img src="${series.cover}" alt="${series.title} в интерьере" fetchpriority="high">
      <figcaption>${series.coverType}</figcaption></figure>
    <section class="series-works"><h2>Работы серии</h2>${series.works.map(artworkPair).join('')}</section>
    ${series.variants ? variantsGallery(series.variants) : ''}
    <a href="series.html" class="button outline series-back">Все современные серии</a>
  </div>`);
}
