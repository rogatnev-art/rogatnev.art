// Builds the catalog pages from js/catalog-data.js: the copies gallery and each series page.
// To add a painting, add an entry to catalog-data.js and put its photo in images/.

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function artworkAvailability(work) {
  if (work.inStock) return ' <span class="art-availability">В наличии</span>';
  if (work.madeToOrder) return ' <span class="art-availability art-availability--order">На заказ</span>';
  return '';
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

// Small WebP copies (name-480.webp, name-960.webp) load first when they exist next to the JPEG.
// A photo without them still shows: the failed request falls back to the JPEG itself.
function catalogImage(src, alt) {
  const light = /\.jpe?g$/i.test(src)
    ? ` srcset="${src.replace(/\.jpe?g$/i, '-480.webp')} 480w, ${src.replace(/\.jpe?g$/i, '-960.webp')} 960w" sizes="auto, (max-width: 860px) 50vw, 33vw" onerror="this.onerror=null;this.removeAttribute('srcset')"`
    : '';
  return `<img src="${src}" alt="${escapeHtml(alt)}" loading="lazy"${light}>`;
}

function artworkCard(work) {
  const { attribution } = work;
  return `<article class="art-card" id="${work.id}">
    <button class="image-trigger art-image" data-art="${work.id}" type="button">
      ${catalogImage(work.image, work.title)}
    </button>
    <h3>${escapeHtml(work.title)}</h3>
    <p>${escapeHtml(work.details)}${artworkAvailability(work)}</p>
    ${attribution?.author ? `<p class="art-author">Оригинал: ${escapeHtml(attribution.author)}${attribution.date ? ' · ' + escapeHtml(attribution.date) : ''}</p>` : ''}
    ${attribution?.location ? `<p class="art-location">${escapeHtml(attribution.location)}</p>` : ''}
    <div class="catalog-actions">
      <button class="plain" data-art="${work.id}" type="button">Рассмотреть</button>
      ${work.frame ? `<button class="plain" data-art="${work.id}" data-view="frame" type="button">В раме</button>` : ''}
      ${work.interior || work.placement || work.staging ? `<button class="plain" data-art="${work.id}" data-view="interior" type="button">В интерьере</button>` : ''}
    </div>
  </article>`;
}

function artworkPair(work) {
  const room = work.staging ? stagedArtwork(work) : catalogImage(work.interior, `${work.title} в интерьере`);
  return `<article class="series-pair" id="${work.id}">
    <header class="pair-title"><h3>${escapeHtml(work.title)}</h3><p>${escapeHtml(work.details)}${artworkAvailability(work)}</p></header>
    <div class="pair-grid">
      <figure>
        <button class="image-trigger pair-media" data-art="${work.id}" type="button" aria-label="Рассмотреть эскиз «${escapeHtml(work.title)}»">
          ${catalogImage(work.image, work.title)}
        </button>
        <figcaption>Эскиз</figcaption>
      </figure>
      <figure>
        <button class="image-trigger pair-media" data-art="${work.id}" data-view="interior" type="button" aria-label="Рассмотреть «${escapeHtml(work.title)}» в интерьере">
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
      <button type="button" class="image-trigger" data-art="${item.id}">${catalogImage(item.image, item.title)}</button>
      <figcaption>${escapeHtml(item.title)}<span>${escapeHtml(item.details)}${artworkAvailability(item)}</span></figcaption>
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
  if (typeof catalogData === 'undefined') return;

  const plural = new Intl.PluralRules('ru');
  const workWord = { one: 'работа', few: 'работы', many: 'работ', other: 'работы' };
  for (const label of document.querySelectorAll('[data-series-count]')) {
    const series = catalogData.series.find(item => item.id === label.dataset.seriesCount);
    if (series) label.textContent = ` · ${series.works.length} ${workWord[plural.select(series.works.length)]}`;
  }

  const page = document.querySelector('#catalog-page');
  const list = document.querySelector('#catalog-works');
  if (!page || !list) return;

  if (page.dataset.page === 'copies') {
    list.innerHTML = catalogData.copies.map(artworkCard).join('');
    describeWorks(catalogData.copies);
    return;
  }
  const series = catalogData.series.find(item => item.id === page.dataset.page);
  if (!series) return;
  list.innerHTML = series.works.map(artworkPair).join('');
  if (series.variants) document.querySelector('#catalog-variants').innerHTML = variantsGallery(series.variants);
  describeWorks(series.works);
})();

// A link like copies.html#two-satyrs should land on that card, which exists only after the lists are built.
if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
