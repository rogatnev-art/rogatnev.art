// Static site build: src/ -> dist/. No dependencies; run with `node build.mjs`.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import os from 'node:os';
import { execFile, spawnSync } from 'node:child_process';
import { promisify } from 'node:util';

const root = import.meta.dirname;
const src = path.join(root, 'src');
const out = path.join(root, 'dist');

const read = file => fs.readFileSync(path.join(src, file), 'utf8');
const json = file => JSON.parse(read(file));
const write = (file, content) => {
  const target = path.join(out, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
};
const esc = value => String(value)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const site = json('data/site.json');
const catalog = json('data/catalog.json');
const redirects = json('data/redirects.json');
const absolute = url => site.url + url;

// ---------- assets ----------

fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(src, 'images'), path.join(out, 'images'), { recursive: true });

const styleOrder = ['base.css', 'motion.css', 'form.css', 'pages.css', 'cookie.css'];
write('assets/site.css', styleOrder.map(name => read(`styles/${name}`)).join('\n'));
write('assets/workroom.css', read('styles/workroom.css'));
for (const name of fs.readdirSync(path.join(src, 'scripts'))) {
  write(`assets/${name}`, read(`scripts/${name}`));
}
write('assets/catalog-data.js', `const catalogData = ${JSON.stringify(catalog)};\n`);

// ---------- image dimensions ----------

function imageSize(file) {
  const data = fs.readFileSync(file);
  if (data.readUInt32BE(0) === 0x89504e47) return [data.readUInt32BE(16), data.readUInt32BE(20)];
  let offset = 2;
  while (offset < data.length) {
    const marker = data[offset + 1];
    const length = data.readUInt16BE(offset + 2);
    const isFrameHeader = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isFrameHeader) return [data.readUInt16BE(offset + 7), data.readUInt16BE(offset + 5)];
    offset += 2 + length;
  }
  throw new Error(`Cannot read image size: ${file}`);
}

const sizes = new Map();
(function scan(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) scan(full);
    else if (/\.(jpe?g|png)$/i.test(entry.name)) sizes.set('/' + path.relative(src, full), imageSize(full));
  }
})(path.join(src, 'images'));

// ---------- responsive images ----------

// Smaller WebP copies of every JPEG, written next to it in dist/ as name-<width>.webp.
// They need the cwebp encoder; without it the build still works and pages use the JPEGs only.
const variantWidths = [480, 960, 1600];
const variants = new Map();
const hasEncoder = spawnSync('cwebp', ['-version']).status === 0;
if (hasEncoder) {
  const run = promisify(execFile);
  const jobs = [];
  for (const [url, [width]] of sizes) {
    if (!/\.jpe?g$/i.test(url)) continue;
    const source = path.join(src, url);
    const list = [];
    for (const target of variantWidths.filter(value => value < width * 0.9)) {
      const variantUrl = url.replace(/\.jpe?g$/i, `-${target}.webp`);
      const file = path.join(out, variantUrl);
      list.push([target, variantUrl]);
      const fresh = fs.existsSync(file) && fs.statSync(file).mtimeMs >= fs.statSync(source).mtimeMs;
      if (!fresh) jobs.push(() => run('cwebp', ['-quiet', '-q', '78', '-resize', String(target), '0', source, '-o', file]));
    }
    variants.set(url, list);
  }
  const workers = Array.from({ length: os.cpus().length }, async () => {
    while (jobs.length) await jobs.pop()();
  });
  await Promise.all(workers);
} else {
  console.warn('cwebp not found: building without WebP image variants');
}

// Adds width/height and a srcset to every <img> that points at a local image.
function withImageAttributes(html) {
  return html.replace(/<img\b[^>]*>/g, tag => {
    const url = tag.match(/\ssrc="([^"]+)"/)?.[1];
    const size = sizes.get(url);
    if (!size) return tag;
    let extra = /\swidth=/.test(tag) ? '' : ` width="${size[0]}" height="${size[1]}"`;
    const list = variants.get(url) || [];
    if (list.length && !/\ssrcset=/.test(tag)) {
      const candidates = [...list.map(([width, file]) => `${file} ${width}w`), `${url} ${size[0]}w`];
      // Lazy images let the browser measure the slot itself; the rest of the list is the fallback.
      const slot = /loading="lazy"/.test(tag) ? 'auto, (max-width: 860px) 50vw, 33vw' : '(max-width: 860px) 92vw, 60vw';
      extra += ` srcset="${candidates.join(', ')}" sizes="${slot}"`;
    }
    return extra ? tag.replace(/>$/, `${extra}>`) : tag;
  });
}

// ---------- templates ----------

// {{> name}} includes src/partials/name.html; {{key}} reads page values, then site.json.
function render(template, values = {}) {
  return template
    .replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) => render(read(`partials/${name}.html`), values))
    .replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, key) => values[key] ?? site[key] ?? '');
}

const navigation = [
  ['/copies/', 'Старые мастера'],
  ['/series/', 'Современная живопись'],
  ['/artist/', 'О художнике'],
];

function navLinks(section) {
  return navigation.map(([href, label]) =>
    `<a href="${href}"${href === section ? ' aria-current="page"' : ''}>${label}</a>`).join('');
}

function jsonLd(data) {
  return `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`;
}

const person = {
  '@type': 'Person',
  '@id': absolute('/artist/#person'),
  name: site.artist,
  jobTitle: 'Художник',
  url: absolute('/artist/'),
  email: site.email,
  telephone: site.phone,
  address: { '@type': 'PostalAddress', addressLocality: 'Санкт-Петербург', addressCountry: 'RU' },
};

function breadcrumbs(trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, url], index) => ({
      '@type': 'ListItem', position: index + 1, name, item: absolute(url),
    })),
  };
}

const pages = [];

// page: { url, title, description, body, section, image, scripts, styles, structured, index, bare }
// `bare` pages bring their own header and skip the shared footer and dialogs.
function addPage(page) {
  pages.push({ index: true, scripts: [], styles: [], structured: [], image: '/images/interiors/hero-interior.jpg', ...page });
}

function document(page) {
  const canonical = absolute(page.url);
  const scripts = page.bare ? page.scripts
    : ['catalog-data.js', 'catalog-render.js', 'request-form.js', 'art-dialog.js', ...page.scripts, 'motion.js', 'cookie-consent.js'];
  const verification = page.url === '/' ? [
    site.yandexVerification && `<meta name="yandex-verification" content="${site.yandexVerification}">`,
    site.googleVerification && `<meta name="google-site-verification" content="${site.googleVerification}">`,
  ].filter(Boolean) : [];
  const head = [
    '<!doctype html>',
    `<html lang="ru"${page.index && site.metrika ? ` data-metrika="${site.metrika}"` : ''}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`,
    page.index ? `<link rel="canonical" href="${canonical}">` : '<meta name="robots" content="noindex,nofollow">',
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="ru_RU">',
    `<meta property="og:site_name" content="${esc(site.name)}">`,
    `<meta property="og:title" content="${esc(page.title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${absolute(page.image)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    ...verification,
    '<meta name="theme-color" content="#0c172b">',
    '<link rel="icon" href="/images/brand/monogram.png">',
    '<link rel="stylesheet" href="/assets/site.css">',
    ...page.styles.map(name => `<link rel="stylesheet" href="/assets/${name}">`),
    ...scripts.map(name => `<script src="/assets/${name}" defer></script>`),
    ...page.structured.map(jsonLd),
    '</head>',
  ].filter(Boolean).join('\n');
  const values = { nav: navLinks(page.section), home: page.url === '/' ? '#top' : '/' };
  const body = page.bare ? `<body>\n${page.body}</body>` : [
    '<body>',
    render(read('partials/header.html'), values),
    page.body,
    render(read('partials/footer.html'), values),
    render(read('partials/art-dialog.html'), values),
    render(read('partials/request-dialog.html'), values),
    render(read('partials/cookie-banner.html'), values),
    '</body>',
  ].filter(Boolean).join('\n');
  return withImageAttributes(`${head}\n${body}\n</html>\n`);
}

// ---------- catalog markup (shared helpers come from the browser script) ----------

const { artworkAvailability, stagedArtwork } = vm.runInNewContext(
  `${read('scripts/catalog-render.js')}; ({ artworkAvailability, stagedArtwork })`,
);
const seriesUrl = series => `/series/${series.id}/`;
const plural = new Intl.PluralRules('ru');
const workWord = { one: 'работа', few: 'работы', many: 'работ', other: 'работы' };

function artworkCard(work) {
  const { attribution } = work;
  return `<article class="art-card" id="${work.id}">
    <button class="image-trigger art-image" data-art="${work.id}" type="button">
      <img src="${work.image}" alt="${esc(work.title)}" loading="lazy">
    </button>
    <h3>${esc(work.title)}</h3>
    <p>${esc(work.details)}${artworkAvailability(work)}</p>
    ${attribution?.author ? `<p class="art-author">Оригинал: ${esc(attribution.author)}${attribution.date ? ' · ' + esc(attribution.date) : ''}</p>` : ''}
    ${attribution?.location ? `<p class="art-location">${esc(attribution.location)}</p>` : ''}
    <div class="catalog-actions">
      <button class="plain" data-art="${work.id}" type="button">Рассмотреть</button>
      ${work.frame ? `<button class="plain" data-art="${work.id}" data-view="frame" type="button">В раме</button>` : ''}
      ${work.interior || work.placement || work.staging ? `<button class="plain" data-art="${work.id}" data-view="interior" type="button">В интерьере</button>` : ''}
    </div>
  </article>`;
}

function seriesCard(series) {
  const href = seriesUrl(series);
  const count = series.works.length;
  return `<article class="series-card">
    <a class="series-image" href="${href}">
      <img src="${series.cover}" alt="${esc(series.title)} в интерьере" loading="lazy">
    </a>
    <p class="media-label">${esc(series.coverType)}</p>
    <h2><a href="${href}">${esc(series.title)}</a></h2>
    <p>${esc(series.description)}</p>
    <a class="plain" href="${href}">Открыть серию · ${count} ${workWord[plural.select(count)]}</a>
  </article>`;
}

function artworkPair(work) {
  const room = work.staging ? stagedArtwork(work)
    : `<img src="${work.interior}" alt="${esc(work.title)} в интерьере" loading="lazy">`;
  return `<article class="series-pair" id="${work.id}">
    <header class="pair-title"><h3>${esc(work.title)}</h3><p>${esc(work.details)}${artworkAvailability(work)}</p></header>
    <div class="pair-grid">
      <figure>
        <button class="image-trigger pair-media" data-art="${work.id}" type="button" aria-label="Рассмотреть эскиз «${esc(work.title)}»">
          <img src="${work.image}" alt="${esc(work.title)}" loading="lazy">
        </button>
        <figcaption>Эскиз</figcaption>
      </figure>
      <figure>
        <button class="image-trigger pair-media" data-art="${work.id}" data-view="interior" type="button" aria-label="Рассмотреть «${esc(work.title)}» в интерьере">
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
      <button type="button" class="image-trigger" data-art="${item.id}"><img src="${item.image}" alt="${esc(item.title)}" loading="lazy"></button>
      <figcaption>${esc(item.title)}<span>${esc(item.details)}${artworkAvailability(item)}</span></figcaption>
    </figure>`).join('')}</div>
  </details>`;
}

function catalogPage(title, description, content, parent) {
  return `<main class="paper catalog-page" id="catalog-page">
  <div class="wrap catalog-content">
    <nav class="breadcrumbs" aria-label="Путь к разделу"><a href="/">Главная</a>
    ${parent ? '<span aria-hidden="true">/</span><a href="/series/">Современные серии</a>' : ''}</nav>
    <div class="catalog-intro"><h1>${esc(title)}</h1><p>${esc(description)}</p></div>
    ${content}
  </div>
</main>`;
}

function itemList(works, url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: works.map((work, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'VisualArtwork',
        name: work.title,
        url: absolute(`${url}#${work.id}`),
        image: absolute(work.image),
        artform: 'Живопись',
        description: work.details,
        creator: { '@id': person['@id'] },
      },
    })),
  };
}

// ---------- pages ----------

const home = render(read('pages/home.html'));
const questions = [...home.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/g)];
addPage({
  url: '/',
  title: 'Копии картин старых мастеров и интерьерная живопись на заказ — Евгений Рогатнев',
  description: 'Рукописные копии старых мастеров и современная интерьерная живопись с классической основой. Готовые картины и работы на заказ. Мастерская Евгения Рогатнева, Санкт-Петербург.',
  body: `<main>\n${home}</main>`,
  scripts: ['hero-carousel.js'],
  structured: [
    {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', '@id': absolute('/#website'), url: absolute('/'), name: site.name, inLanguage: 'ru' },
        person,
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: questions.map(([, name, text]) => ({
        '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text },
      })),
    },
  ],
});

addPage({
  url: '/copies/',
  section: '/copies/',
  title: 'Рукописные копии старых мастеров · Мастерская Евгения Рогатнева',
  description: 'Каталог рукописных копий: Рубенс, Леонардо да Винчи, Эль Греко, голландский и испанский натюрморт. Сведения об оригиналах, фотографии в рамах и в интерьере.',
  body: catalogPage(
    'Рукописные копии старых мастеров',
    'Рукописные копии Евгения Рогатнева. В карточках собраны сведения об оригиналах и фотографии в рамах, где они есть. Цену картины обсуждаем по запросу.',
    `<div class="art-grid catalog-grid">${catalog.copies.map(artworkCard).join('')}</div>`,
  ),
  image: catalog.copies[0].image,
  structured: [
    breadcrumbs([['Главная', '/'], ['Старые мастера', '/copies/']]),
    itemList(catalog.copies, '/copies/'),
  ],
});

addPage({
  url: '/series/',
  section: '/series/',
  title: 'Современная интерьерная живопись · Мастерская Евгения Рогатнева',
  description: 'Пять серий современной интерьерной живописи с классической основой: натюрморт, петербургские парадные, архитектура света. Эскизы и примеры в интерьере.',
  body: catalogPage(
    'Современная интерьерная живопись',
    'Пять серий эскизов с классической основой. Откройте серию, чтобы рассмотреть работы и примеры в интерьере.',
    `<div class="series-grid">${catalog.series.map(seriesCard).join('')}</div>`,
  ),
  image: catalog.series[0].cover,
  structured: [breadcrumbs([['Главная', '/'], ['Современная живопись', '/series/']])],
});

for (const series of catalog.series) {
  const url = seriesUrl(series);
  addPage({
    url,
    section: '/series/',
    title: `${series.title} — серия интерьерной живописи · Мастерская Евгения Рогатнева`,
    description: `${series.description} Серия современной интерьерной живописи Евгения Рогатнева: эскизы на заказ и примеры в интерьере.`,
    body: catalogPage(series.title, series.description, `
    <figure class="series-cover"><img src="${series.cover}" alt="${esc(series.title)} в интерьере" fetchpriority="high">
      <figcaption>${esc(series.coverType)}</figcaption></figure>
    <section class="series-works"><h2>Работы серии</h2>${series.works.map(artworkPair).join('')}</section>
    ${series.variants ? variantsGallery(series.variants) : ''}
    <a href="/series/" class="button outline series-back">Все современные серии</a>`, true),
    image: series.cover,
    structured: [
      breadcrumbs([['Главная', '/'], ['Современная живопись', '/series/'], [series.title, url]]),
      itemList(series.works, url),
    ],
  });
}

addPage({
  url: '/artist/',
  section: '/artist/',
  title: 'О художнике · Евгений Рогатнев',
  description: 'Евгений Рогатнев — петербургский художник-копиист, призёр международного конкурса «Великая копия». О работе над копиями старых мастеров, выставках и наградах.',
  body: `<main>\n${render(read('pages/artist.html'))}</main>`,
  structured: [{ '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: person }],
});

addPage({
  url: '/privacy/',
  title: 'Политика обработки персональных данных · Мастерская Евгения Рогатнева',
  description: 'Как мастерская Евгения Рогатнева обрабатывает контактные данные из заявок на сайте.',
  body: `<main class="paper">\n${render(read('pages/privacy.html'))}</main>`,
});

// The consent text is a separate document from the policy (152-ФЗ, ст. 9).
if (fs.existsSync(path.join(src, 'pages/consent.html'))) addPage({
  url: '/consent/',
  title: 'Согласие на обработку персональных данных · Мастерская Евгения Рогатнева',
  description: 'Текст согласия на обработку персональных данных, которое посетитель даёт при отправке заявки на сайте.',
  body: `<main class="paper">\n${render(read('pages/consent.html'))}</main>`,
});

addPage({
  url: '/workroom/',
  title: 'В работе · Мастерская Евгения Рогатнева',
  description: 'Личная страница мастерской.',
  body: render(read('pages/workroom.html')),
  index: false,
  bare: true,
  styles: ['workroom.css'],
  scripts: ['workroom.js'],
});

addPage({
  url: '/404.html',
  title: 'Страница не найдена · Мастерская Евгения Рогатнева',
  description: 'Такой страницы нет. Перейдите в каталог или на главную.',
  body: `<main class="paper">\n${render(read('pages/not-found.html'))}</main>`,
  index: false,
});

for (const page of pages) {
  write(page.url.endsWith('/') ? `${page.url}index.html` : page.url, document(page));
}

// ---------- redirects from the old WordPress URLs ----------

for (const [from, to] of Object.entries(redirects)) {
  const target = absolute(to);
  write(`${from}index.html`, `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>Страница переехала</title>
<link rel="canonical" href="${target.split('#')[0]}">
<meta http-equiv="refresh" content="0; url=${target}">
</head>
<body><p>Страница переехала: <a href="${target}">${target}</a></p></body>
</html>
`);
}

// ---------- robots and sitemap ----------

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.filter(page => page.index).map(page => `  <url><loc>${absolute(page.url)}</loc></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *
Disallow: /workroom/

Sitemap: ${absolute('/sitemap.xml')}
`);

console.log(`Built ${pages.length} pages, ${Object.keys(redirects).length} redirects, ${sizes.size} images -> dist/`);
