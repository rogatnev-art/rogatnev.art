// Builds the catalog pages from js/catalog-data.js: the copies gallery and each series page.
// To add a painting, add an entry to catalog-data.js and put its photo in images/.

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

// The badge sits in a line marked .art-details, which spaces it from the text and wraps it flush left.
function artworkAvailability(work) {
  if (work.inStock) return '<span class="art-availability">В наличии</span>';
  if (work.madeToOrder) return '<span class="art-availability art-availability--order">На заказ</span>';
  return '<span class="art-availability art-availability--ask">Наличие уточняйте</span>';
}

// Works that won competition diplomas say so on the card; the mark opens the scans.
function diplomaMark(work) {
  const count = work.certificates?.length;
  if (!count) return '';
  return `<button class="art-diploma" data-diploma="${work.id}" type="button" aria-haspopup="dialog"><svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><circle cx="8" cy="6" r="4.3"/><path d="M5.5 9.6 4.4 15 8 12.9l3.6 2.1-1.1-5.4"/></svg>${count > 1 ? `Дипломы конкурсов · ${count}` : 'Диплом конкурса'}</button>`;
}

// Shown in place of a list that could not be built.
function catalogNotice(message) {
  const contacts = typeof siteConfig === 'undefined'
    ? ''
    : ` Написать или позвонить в мастерскую: <a href="mailto:${siteConfig.email}">${siteConfig.email}</a>, <a href="tel:${siteConfig.phone}">${siteConfig.phoneLabel}</a>.`;
  return `<p class="catalog-notice">${message}${contacts}</p>`;
}

// A photo of a room with the painting placed on the wall at the given position.
function stagedArtwork(work) {
  const { photo, x, top, width } = work.staging;
  const position = `--art-x:${x}%;--art-top:${top}%;--art-width:${width}%`;
  const { frame } = work;
  let insert = `<img class="staged-canvas" src="${work.image}" alt="" loading="lazy" style="${position}">`;
  if (frame) {
    const [left, upper, right, lower] = frame.crop;
    const widthRatio = right - left;
    const heightRatio = lower - upper;
    const crop = `--frame-aspect:${frame.aspect};--frame-width:${100 / widthRatio}%;--frame-left:${-100 * left / widthRatio}%;--frame-top:${-100 * upper / heightRatio}%`;
    insert = `<span class="staged-framed" style="${position};${crop}">
      <img src="${frame.image}" alt="" loading="lazy">
    </span>`;
  }
  return `<span class="staged-artwork" role="img" aria-label="${escapeHtml(work.title)} в интерьере">
    <img src="${photo}" alt="" loading="lazy">
    ${insert}
  </span>`;
}

// Small WebP copies (name-480.webp, name-960.webp) load first when they exist next to the JPEG or PNG.
// A photo without them still shows: the failed request falls back to the photo itself.
function catalogImage(src, alt) {
  const photo = /\.(jpe?g|png)$/i;
  const light = photo.test(src)
    ? ` srcset="${src.replace(photo, '-480.webp')} 480w, ${src.replace(photo, '-960.webp')} 960w" sizes="auto, (max-width: 860px) 50vw, 33vw" onerror="this.onerror=null;this.removeAttribute('srcset')"`
    : '';
  return `<img src="${src}" alt="${escapeHtml(alt)}" loading="lazy"${light}>`;
}

// The picture opens the work on a click, but only the text buttons are tab stops,
// and each of them names its work.
function artworkCard(work) {
  const { attribution } = work;
  const named = `<span class="visually-hidden">: ${escapeHtml(work.title)}</span>`;
  return `<article class="art-card" id="${work.id}">
    <button class="image-trigger art-image" data-art="${work.id}" type="button" tabindex="-1">
      ${catalogImage(work.image, work.title)}
    </button>
    <h2 class="art-card-title">${escapeHtml(work.title)}</h2>
    <p class="art-details">${escapeHtml(work.details)}${artworkAvailability(work)}${diplomaMark(work)}</p>
    ${attribution?.author ? `<p class="art-author">Оригинал: ${escapeHtml(attribution.author)}${attribution.date ? ' · ' + escapeHtml(attribution.date) : ''}</p>` : ''}
    ${attribution?.location ? `<p class="art-location">${escapeHtml(attribution.location)}</p>` : ''}
    <div class="catalog-actions">
      <button class="plain" data-art="${work.id}" type="button">Рассмотреть${named}</button>
      ${work.frame ? `<button class="plain" data-art="${work.id}" data-view="frame" type="button">В раме${named}</button>` : ''}
      ${work.interior || work.placement || work.staging ? `<button class="plain" data-art="${work.id}" data-view="interior" type="button">В интерьере${named}</button>` : ''}
    </div>
  </article>`;
}

// A work without a room photo shows the sketch alone.
function artworkPair(work) {
  const room = work.staging
    ? stagedArtwork(work)
    : (work.interior ? catalogImage(work.interior, `${work.title} в интерьере`) : '');
  return `<article class="series-pair" id="${work.id}">
    <header class="pair-title"><h3>${escapeHtml(work.title)}</h3><p class="art-details">${escapeHtml(work.details)}${artworkAvailability(work)}</p></header>
    <div class="pair-grid">
      <figure>
        <button class="image-trigger pair-media" data-art="${work.id}" type="button" aria-label="Рассмотреть эскиз «${escapeHtml(work.title)}»">
          ${catalogImage(work.image, work.title)}
        </button>
        <figcaption>Эскиз</figcaption>
      </figure>
      ${room ? `<figure>
        <button class="image-trigger pair-media" data-art="${work.id}" data-view="interior" type="button" aria-label="Рассмотреть «${escapeHtml(work.title)}» в интерьере">
          ${room}
        </button>
        <figcaption>Визуализация в интерьере</figcaption>
      </figure>` : ''}
    </div>
  </article>`;
}

function variantsGallery(variants) {
  return `<details class="catalog-variants"><summary>Варианты цвета, композиции и размещения</summary>
    <div class="variant-grid">${variants.map(item => `<figure>
      <button type="button" class="image-trigger" data-art="${item.id}">${catalogImage(item.image, item.title)}</button>
      <figcaption>${escapeHtml(item.title)}<span class="art-details">${escapeHtml(item.details)}${artworkAvailability(item)}</span></figcaption>
    </figure>`).join('')}</div>
  </details>`;
}

// Tells search engines which paintings the page lists.
function describeWorks(works) {
  const pageUrl = document.querySelector('link[rel="canonical"]')?.href || location.href.split('#')[0];
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: works.map((work, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'VisualArtwork',
        name: work.title,
        url: `${pageUrl}#${work.id}`,
        image: new URL(work.image, pageUrl).href,
        artform: 'Живопись',
        description: work.details,
        creator: { '@type': 'Person', name: 'Евгений Рогатнев' },
      },
    })),
  });
  document.head.append(script);
}

(() => {
  const catalog = typeof catalogData === 'undefined' ? null : catalogData;
  const plural = new Intl.PluralRules('ru');
  const workWord = { one: 'работа', few: 'работы', many: 'работ', other: 'работы' };
  for (const label of document.querySelectorAll('[data-series-count]')) {
    const series = catalog?.series?.find(item => item.id === label.dataset.seriesCount);
    if (series) label.textContent = ` · ${series.works.length} ${workWord[plural.select(series.works.length)]}`;
  }

  const page = document.querySelector('#catalog-page');
  const list = document.querySelector('#catalog-works');
  if (!page || !list) return;

  const copies = page.dataset.page === 'copies';
  const series = catalog?.series?.find(item => item.id === page.dataset.page);
  const shown = copies ? catalog?.copies : series?.works;
  if (!shown) {
    list.innerHTML = catalogNotice('Список работ не загрузился. Обновите страницу.');
    return;
  }
  if (!shown.length) {
    list.innerHTML = catalogNotice('В этом разделе пока нет работ.');
    return;
  }
  list.innerHTML = shown.map(copies ? artworkCard : artworkPair).join('');
  if (series?.variants?.length) document.querySelector('#catalog-variants').innerHTML = variantsGallery(series.variants);
  describeWorks(shown);
})();

// A link like copies.html#two-satyrs should land on that card, which exists only after the lists are built.
if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
