const catalog = typeof catalogData === 'undefined' ? null : catalogData;
const works = new Map(
  [...(catalog?.copies || []), ...(catalog?.series || []).flatMap(series => [
    ...series.works, ...(series.variants || []),
  ])].map(work => [work.id, work]),
);

const art = document.querySelector('#art-dialog');
const request = document.querySelector('#request-dialog');
const photo = document.querySelector('#art-photo');
const placement = document.querySelector('#art-placement');
const stagingView = document.querySelector('#art-staging');
const placementPhoto = document.querySelector('#art-placement-photo');
const views = document.querySelector('#art-views');
const originalView = document.querySelector('#art-original');
const interiorView = document.querySelector('#art-interior');
const framedView = document.querySelector('#art-framed');
const caption = document.querySelector('#art-caption');
const title = document.querySelector('#art-title');
const info = document.querySelector('#art-info');
const attributionList = document.querySelector('#art-attribution');
const artworkNote = document.querySelector('#art-note');
const sourceLinks = document.querySelector('#art-source-links');
const action = document.querySelector('#art-action');
const form = document.querySelector('#request-form');
const intent = document.querySelector('#intent');
const requestTitle = document.querySelector('#request-title');
const requestWork = document.querySelector('#request-work');
const status = document.querySelector('#request-status');
const phone = document.querySelector('#request-phone');
const email = document.querySelector('#request-email');
const notes = document.querySelector('#notes');
const consent = document.querySelector('#request-consent');
const mailPreview = document.querySelector('#request-delivery');
const fullMail = document.querySelector('#request-full-mail');
const noticeMail = document.querySelector('#request-notice-mail');
const titles = {
  purchase: 'Узнать стоимость',
  copy: 'Обсудить заказ',
  fitting: 'Примерить к интерьеру',
  trade: 'Обсудить проект',
};
const defaultStatus = 'Демонстрационная форма. Письма не отправляются.';
let selectedWork;

function artworkAvailability(work) {
  if (work.inStock) return ' <span class="art-availability">В наличии</span>';
  if (work.madeToOrder) return ' <span class="art-availability art-availability--order">На заказ</span>';
  return '';
}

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
  return `<span class="staged-artwork" role="img" aria-label="${work.title} в интерьере">
    <img src="${photo}" alt="" loading="lazy">
    ${insert}
  </span>`;
}

function showArtView(view) {
  const { image, title: name, interior, frame, staging, placement: hasPlacement } = selectedWork;
  const inInterior = view === 'interior';
  const inFrame = view === 'frame' && Boolean(frame);
  placement.hidden = !(inInterior && hasPlacement);
  const hasStaging = inInterior && Boolean(staging);
  stagingView.hidden = !hasStaging;
  stagingView.innerHTML = hasStaging ? stagedArtwork(selectedWork) : '';
  photo.hidden = !placement.hidden || hasStaging;
  photo.src = inFrame ? frame.image : (inInterior && interior ? interior : image);
  photo.alt = inFrame ? `${name} в раме` : (inInterior && interior ? `${name} в интерьере` : name);
  if (!placement.hidden) {
    placementPhoto.src = image;
    placementPhoto.alt = name;
  }
  originalView.setAttribute('aria-pressed', String(!inInterior && !inFrame));
  framedView.setAttribute('aria-pressed', String(inFrame));
  interiorView.setAttribute('aria-pressed', String(inInterior));
  caption.hidden = !inInterior;
  caption.textContent = frame
    ? 'Визуализация с рамой с фотографии · Масштаб ориентировочный'
    : (hasPlacement ? 'Визуализация в интерьере · Условная рама' : 'Визуализация в интерьере');
}

function showArtworkFacts(work) {
  const facts = work.attribution || {};
  const labels = {
    author: 'Автор оригинала',
    date: 'Дата оригинала',
    size: 'Размер оригинала',
    location: 'Где находится оригинал',
  };
  attributionList.replaceChildren();
  for (const [key, label] of Object.entries(labels)) {
    if (!facts[key]) continue;
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    term.textContent = label;
    value.textContent = facts[key];
    row.append(term, value);
    attributionList.append(row);
  }
  attributionList.hidden = !attributionList.childElementCount;
  artworkNote.textContent = facts.note || '';
  artworkNote.hidden = !facts.note;
  sourceLinks.replaceChildren();
  const links = [
    ...(work.galleryPage ? [[work.galleryPage, 'Исходная карточка на rogatnev.art']] : []),
    ...(work.alternateGalleryPage ? [[work.alternateGalleryPage, 'Карточка на английском']] : []),
    ...(work.certificates || []).map((url, index, entries) => [
      url, entries.length > 1 ? `Диплом ${index + 1}` : 'Диплом',
    ]),
  ];
  for (const [url, label] of links) {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = label;
    sourceLinks.append(link);
  }
  sourceLinks.hidden = !links.length;
}

function openArt(id, view) {
  selectedWork = works.get(id);
  if (!selectedWork) return;
  const { title: name, details, inStock, interior, frame, staging, placement: hasPlacement } = selectedWork;
  title.textContent = name;
  info.textContent = details;
  info.insertAdjacentHTML('beforeend', artworkAvailability(selectedWork));
  const hasInterior = Boolean(interior || staging || hasPlacement);
  framedView.hidden = !frame;
  interiorView.hidden = !hasInterior;
  views.hidden = !(hasInterior || frame);
  showArtworkFacts(selectedWork);
  showArtView(view === 'interior' && !hasInterior ? 'original' : view);
  const requestType = inStock ? 'purchase' : 'copy';
  action.dataset.request = requestType;
  action.textContent = titles[requestType];
  art.showModal();
}

function clearMailPreview() {
  status.textContent = defaultStatus;
  mailPreview.hidden = true;
  mailPreview.open = false;
  fullMail.textContent = '';
  noticeMail.textContent = '';
}

function updateContactField() {
  const byEmail = form.elements.namedItem('contact-method').value === 'email';
  email.disabled = !byEmail;
  phone.disabled = byEmail;
  email.parentElement.hidden = !byEmail;
  phone.parentElement.hidden = byEmail;
}

function openRequest(type, work) {
  form.reset();
  phone.setCustomValidity('');
  updateContactField();
  intent.value = type;
  requestTitle.textContent = titles[type];
  requestWork.textContent = work;
  requestWork.hidden = !work;
  clearMailPreview();
  if (!request.open) request.showModal();
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-close')) button.closest('dialog').close();
  if (button.dataset.art) openArt(button.dataset.art, button.dataset.view);
  if (button.dataset.request) {
    const work = button === action ? selectedWork.title : '';
    if (art?.open) art.close();
    openRequest(button.dataset.request, work);
  }
});

originalView?.addEventListener('click', () => showArtView('original'));
framedView?.addEventListener('click', () => showArtView('frame'));
interiorView?.addEventListener('click', () => showArtView('interior'));

intent.addEventListener('change', () => {
  requestTitle.textContent = titles[intent.value];
  clearMailPreview();
});

form.addEventListener('change', event => {
  if (event.target.name === 'contact-method') updateContactField();
});

form.addEventListener('input', event => {
  if (event.target === phone) phone.setCustomValidity('');
  clearMailPreview();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!consent.checked) {
    consent.reportValidity();
    return;
  }
  const contact = phone.disabled ? email : phone;
  const value = contact.value.trim();
  if (contact === phone && (!/^\+?[\d ().-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, '')))) {
    phone.setCustomValidity('Введите номер телефона с кодом города или страны.');
    phone.reportValidity();
    return;
  }
  const work = requestWork.textContent;
  const comment = notes.value.trim();
  fullMail.textContent = [
    'Кому: artrogatnev@mail.ru',
    'Тема: Новая заявка Rogatnev Art',
    '',
    `Тип запроса: ${intent.selectedOptions[0].textContent}`,
    ...(work ? [`Картина: ${work}`] : []),
    `${phone.disabled ? 'Email' : 'Телефон'}: ${value}`,
    ...(comment ? [`Комментарий: ${comment}`] : []),
  ].join('\n');
  noticeMail.textContent = [
    'Кому: inventspb@gmail.com',
    'Тема: Новая заявка Rogatnev Art',
    '',
    'Поступила новая заявка.',
  ].join('\n');
  status.textContent = 'Два письма подготовлены для просмотра. Ничего не отправлено.';
  mailPreview.hidden = false;
  mailPreview.open = true;
});
