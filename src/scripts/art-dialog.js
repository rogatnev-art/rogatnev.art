// Globals other scripts rely on: works, selectedWork, openArt, showArtView.
const works = (() => {
  const catalog = typeof catalogData === 'undefined' ? null : catalogData;
  return new Map(
    [...(catalog?.copies || []), ...(catalog?.series || []).flatMap(series => [
      ...series.works, ...(series.variants || []),
    ])].map(work => [work.id, work]),
  );
})();
let selectedWork;

const artDialog = (() => {
  const art = document.querySelector('#art-dialog');
  if (!art) return { open() {}, showView() {}, close() {} };

  const scroller = art.querySelector('.dialog-art');
  const stage = art.querySelector('#art-stage');
  const layers = art.querySelector('#art-layers');
  const placementTemplate = art.querySelector('#art-placement-template');
  const steps = Array.from(art.querySelectorAll('[data-art-step]'));
  const views = art.querySelector('#art-views');
  const originalView = art.querySelector('#art-original');
  const interiorView = art.querySelector('#art-interior');
  const framedView = art.querySelector('#art-framed');
  const caption = art.querySelector('#art-caption');
  const copy = art.querySelector('#art-copy');
  const counter = art.querySelector('#art-counter');
  const title = art.querySelector('#art-title');
  const info = art.querySelector('#art-info');
  const attributionList = art.querySelector('#art-attribution');
  const artworkNote = art.querySelector('#art-note');
  const sourceLinks = art.querySelector('#art-source-links');
  const action = art.querySelector('#art-action');
  const status = art.querySelector('#art-status');

  const LAYER_FADE = 320; // matches the .art-layer transition in motion.css
  const DECODE_LIMIT = 1500;
  const SWIPE_DISTANCE = 40;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let order = []; // ids of the works on this page, in document order
  let currentView = 'original';
  let shown = null; // "id/view" currently requested for the stage
  let renders = 0;
  let frontLayer = null;
  let swipeStart = null;
  let pressedBackdrop = false;

  function pageOrder() {
    const ids = Array.from(document.querySelectorAll('[data-art]'), trigger => trigger.dataset.art);
    return [...new Set(ids)].filter(id => works.has(id));
  }

  function hasInterior(work) {
    return Boolean(work.interior || work.staging || work.placement);
  }

  function picture(src, alt) {
    const image = document.createElement('img');
    image.src = src;
    image.alt = alt;
    return image;
  }

  function stageContent(work, view) {
    const { image, title: name, interior, frame, staging, placement } = work;
    if (view === 'frame') return picture(frame.image, `${name} в раме`);
    if (view !== 'interior') return picture(image, name);
    if (staging) {
      const holder = document.createElement('template');
      holder.innerHTML = stagedArtwork(work);
      return holder.content;
    }
    if (placement) {
      const room = placementTemplate.content.cloneNode(true);
      const canvas = room.querySelector('.placement-frame img');
      canvas.src = image;
      canvas.alt = name;
      return room;
    }
    return picture(interior, `${name} в интерьере`);
  }

  function retire(layer) {
    if (!layer) return;
    layer.classList.remove('is-front');
    setTimeout(() => layer.remove(), LAYER_FADE + 80);
  }

  // Each view gets its own layer: the old one fades out while the new one
  // fades in as soon as its images are decoded.
  function renderStage(work, view) {
    const request = ++renders;
    const layer = document.createElement('div');
    layer.className = 'art-layer';
    layer.append(stageContent(work, view));
    const images = Array.from(layer.querySelectorAll('img'));
    images.forEach(image => {
      image.loading = 'eager';
      image.draggable = false;
    });
    retire(frontLayer);
    frontLayer = null;
    layers.append(layer);
    const decoded = Promise.all(images.map(image => image.decode().catch(() => {})));
    // decode() can stall on a slow connection: show the layer anyway after a while.
    const timeout = new Promise(resolve => setTimeout(resolve, DECODE_LIMIT));
    Promise.race([decoded, timeout]).then(() => {
      if (request !== renders) {
        layer.remove();
        return;
      }
      void layer.offsetWidth; // start the fade from the hidden state
      layer.classList.add('is-front');
      frontLayer = layer;
    });
  }

  function showView(view) {
    const work = selectedWork;
    if (!work) return;
    const { frame, placement } = work;
    const inFrame = view === 'frame' && Boolean(frame);
    const inInterior = view === 'interior' && hasInterior(work);
    currentView = inFrame ? 'frame' : (inInterior ? 'interior' : 'original');
    originalView.setAttribute('aria-pressed', String(currentView === 'original'));
    framedView.setAttribute('aria-pressed', String(inFrame));
    interiorView.setAttribute('aria-pressed', String(inInterior));
    caption.classList.toggle('is-idle', !inInterior);
    caption.textContent = frame
      ? 'Визуализация с рамой с фотографии · Масштаб ориентировочный'
      : (placement ? 'Визуализация в интерьере · Условная рама' : 'Визуализация в интерьере');
    const key = `${work.id}/${currentView}`;
    if (key === shown) return;
    shown = key;
    renderStage(work, currentView);
  }

  function showFacts(work) {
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
    const certificates = work.certificates || [];
    certificates.forEach((url, index) => {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = certificates.length > 1 ? `Диплом ${index + 1}` : 'Диплом';
      sourceLinks.append(link);
    });
    sourceLinks.hidden = !certificates.length;
  }

  function showWork(work, view) {
    selectedWork = work;
    title.textContent = work.title;
    info.textContent = work.details;
    info.insertAdjacentHTML('beforeend', artworkAvailability(work));
    const interior = hasInterior(work);
    framedView.hidden = !work.frame;
    interiorView.hidden = !interior;
    views.hidden = !(interior || work.frame);
    caption.hidden = !interior;
    showFacts(work);
    const requestType = work.inStock ? 'purchase' : 'copy';
    action.dataset.request = requestType;
    action.textContent = titles[requestType];
    const position = order.indexOf(work.id);
    const canStep = position >= 0 && order.length > 1;
    steps.forEach(step => {
      step.hidden = !canStep;
    });
    counter.hidden = !canStep;
    counter.textContent = `${position + 1} / ${order.length}`;
    showView(view);
  }

  function open(id, view) {
    const work = works.get(id);
    if (!work) return;
    order = pageOrder();
    if (!art.open) {
      layers.replaceChildren();
      frontLayer = null;
      shown = null;
    }
    showWork(work, view);
    if (!art.open) art.showModal();
    scroller.scrollTop = 0;
  }

  function preload(id) {
    const work = works.get(id);
    if (work) new Image().src = work.image;
  }

  function step(delta) {
    if (!art.open || !selectedWork || order.length < 2) return;
    const position = order.indexOf(selectedWork.id);
    if (position < 0) return;
    const at = offset => order[(position + offset + order.length * 2) % order.length];
    const work = works.get(at(delta));
    showWork(work, currentView);
    scroller.scrollTop = 0;
    if (!reducedMotion.matches && copy.animate) {
      copy.animate({ opacity: [0, 1] }, { duration: 280, easing: 'ease-out' });
    }
    status.textContent = `${work.title}, ${order.indexOf(work.id) + 1} из ${order.length}`;
    preload(at(delta * 2));
  }

  originalView.addEventListener('click', () => showView('original'));
  framedView.addEventListener('click', () => showView('frame'));
  interiorView.addEventListener('click', () => showView('interior'));
  steps.forEach(button => button.addEventListener('click', () => step(Number(button.dataset.artStep))));

  art.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });

  stage.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    swipeStart = { x: event.clientX, y: event.clientY };
  });
  stage.addEventListener('pointerup', event => {
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    step(dx < 0 ? 1 : -1);
  });
  stage.addEventListener('pointercancel', () => {
    swipeStart = null;
  });

  // Close on a click that both starts and ends on the backdrop.
  art.addEventListener('pointerdown', event => {
    pressedBackdrop = event.target === art;
  });
  art.addEventListener('click', event => {
    if (event.target === art && pressedBackdrop) art.close();
    pressedBackdrop = false;
  });

  return {
    open,
    showView,
    close() {
      if (art.open) art.close();
    },
  };
})();

function openArt(id, view) {
  artDialog.open(id, view);
}

function showArtView(view) {
  artDialog.showView(view);
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-close')) button.closest('dialog').close();
  if (button.dataset.art) openArt(button.dataset.art, button.dataset.view);
  if (button.dataset.request) {
    const work = button.id === 'art-action' && selectedWork ? selectedWork.title : '';
    artDialog.close();
    openRequest(button.dataset.request, work);
  }
});
