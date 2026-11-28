// Globals other scripts rely on: works, selectedWork, openArt, showArtView, openDiploma.
const works = (() => {
  const catalog = typeof catalogData === 'undefined' ? null : catalogData;
  return new Map(
    [...(catalog?.copies || []), ...(catalog?.series || []).flatMap(series => [
      ...series.works, ...(series.variants || []),
    ])].map(work => [work.id, work]),
  );
})();
let selectedWork;

function diplomaLabel(index, total) {
  return total > 1 ? `Диплом ${index + 1} из ${total}` : 'Диплом конкурса';
}

// Shows the scans of a work's competition diplomas over the page or over the artwork dialog.
const diplomaViewer = (() => {
  const viewer = document.querySelector('#diploma-dialog');
  if (!viewer) return { open() {}, current: () => null };

  const stage = viewer.querySelector('#diploma-stage');
  const image = viewer.querySelector('#diploma-image');
  const failure = viewer.querySelector('#diploma-fail');
  const title = viewer.querySelector('#diploma-title');
  const workTitle = viewer.querySelector('#diploma-work');
  const bar = viewer.querySelector('#diploma-bar');
  const steps = Array.from(viewer.querySelectorAll('[data-diploma-step]'));
  const count = viewer.querySelector('#diploma-count');
  const zoomButton = viewer.querySelector('#diploma-zoom');
  const status = viewer.querySelector('#diploma-status');

  const SWIPE_DISTANCE = 40;
  const DRAG_SLACK = 4;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let work = null;
  let index = 0;
  let opener = null;
  let loads = 0;
  let ready = false; // the scan on the stage is the one the title names
  let zoomed = false;
  let swipeStart = null;
  let drag = null;
  let dragged = false;
  let pressedBackdrop = false;

  // Width of the scan when it is fitted into the stage whole.
  function fitWidth() {
    const { naturalWidth: width, naturalHeight: height } = image;
    return Math.min(width, stage.clientWidth, stage.clientHeight * width / height);
  }

  // Enlarged, the scan is twice the fitted size and at least 1000px wide, so small print
  // reads on a phone too; it is never stretched beyond its own pixels.
  function zoomWidth() {
    return Math.min(image.naturalWidth, Math.max(fitWidth() * 2, 1000));
  }

  function updateControls() {
    const several = work.certificates.length > 1;
    const canZoom = ready && (zoomed || zoomWidth() > fitWidth() * 1.2);
    steps.forEach(button => {
      button.hidden = !several;
    });
    count.hidden = !several;
    zoomButton.hidden = !canZoom;
    stage.classList.toggle('can-zoom', canZoom);
    bar.hidden = !several && !canZoom;
  }

  // x and y say which point of the scan, from 0 to 1, should end up in the middle of the stage.
  function setZoom(on, x = 0.5, y = 0.5) {
    const width = on ? zoomWidth() : 0;
    zoomed = on;
    stage.classList.toggle('is-zoomed', on);
    image.style.width = on ? `${width}px` : '';
    zoomButton.textContent = on ? 'Уменьшить' : 'Увеличить';
    // Enlarged, the scan is moved by scrolling the stage, so the keyboard must be able to reach it.
    if (on) stage.tabIndex = 0;
    else stage.removeAttribute('tabindex');
    if (!on) return;
    stage.scrollLeft = image.offsetWidth * x - stage.clientWidth / 2;
    stage.scrollTop = image.offsetHeight * y - stage.clientHeight / 2;
  }

  function show(position) {
    const scans = work.certificates;
    const load = ++loads;
    index = (position + scans.length) % scans.length;
    setZoom(false);
    title.textContent = diplomaLabel(index, scans.length);
    count.textContent = `${index + 1} / ${scans.length}`;
    image.alt = `${title.textContent}: «${work.title}»`;
    failure.hidden = true;
    ready = false;
    stage.classList.add('is-loading');
    image.src = scans[index];
    updateControls();
    image.decode().catch(() => {}).then(() => {
      if (load !== loads) return;
      ready = image.naturalWidth > 0;
      stage.classList.remove('is-loading');
      failure.hidden = ready;
      updateControls();
      if (!reducedMotion.matches && image.animate) image.animate({ opacity: [0, 1] }, { duration: 240, easing: 'ease-out' });
    });
    syncArtAddress();
  }

  function open(id, position = 0, from = document.activeElement) {
    const candidate = works.get(id);
    if (!candidate?.certificates?.length) return;
    work = candidate;
    opener = from;
    workTitle.textContent = work.title;
    // The stage has to be laid out before a scan is fitted into it.
    if (!viewer.open) viewer.showModal();
    show(position);
  }

  function step(delta) {
    if (!viewer.open || work.certificates.length < 2) return;
    show(index + delta);
    status.textContent = title.textContent;
  }

  // Where on the scan, from 0 to 1, the pointer is while the scan is fitted into the stage.
  function pointOnScan(event) {
    const box = stage.getBoundingClientRect();
    const width = fitWidth();
    const height = width * image.naturalHeight / image.naturalWidth;
    const along = (offset, room, size) => Math.min(1, Math.max(0, (offset - (room - size) / 2) / size));
    return [along(event.clientX - box.left, box.width, width), along(event.clientY - box.top, box.height, height)];
  }

  steps.forEach(button => button.addEventListener('click', () => step(Number(button.dataset.diplomaStep))));
  zoomButton.addEventListener('click', () => setZoom(!zoomed));

  image.addEventListener('click', event => {
    if (zoomButton.hidden || dragged) return;
    if (zoomed) setZoom(false);
    else setZoom(true, ...pointOnScan(event));
  });

  // Listened for on the document: after a click on the scan the focus may rest outside the viewer's controls.
  document.addEventListener('keydown', event => {
    if (!viewer.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    // Esc closes the viewer alone. Left to the browser, it would also close the artwork dialog
    // when both were opened by a shared link: dialogs opened without a click close together.
    if (event.key === 'Escape') {
      event.preventDefault();
      viewer.close();
      return;
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    // With the enlarged scan in focus the arrows scroll it.
    if (zoomed && event.target === stage) return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });

  // Fitted: a sideways swipe turns to the other diploma. Enlarged: touch scrolls the stage
  // by itself and the mouse drags the scan.
  stage.addEventListener('pointerdown', event => {
    dragged = false;
    if (!event.isPrimary) return;
    if (zoomed && event.pointerType === 'mouse' && event.button === 0) {
      drag = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop };
    } else if (!zoomed && event.pointerType !== 'mouse') {
      swipeStart = { x: event.clientX, y: event.clientY };
    }
  });
  stage.addEventListener('pointermove', event => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < DRAG_SLACK) return;
    if (!dragged) stage.setPointerCapture(event.pointerId);
    dragged = true;
    stage.scrollLeft = drag.left - dx;
    stage.scrollTop = drag.top - dy;
  });
  stage.addEventListener('pointerup', event => {
    drag = null;
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    step(dx < 0 ? 1 : -1);
  });
  stage.addEventListener('pointercancel', () => {
    drag = null;
    swipeStart = null;
  });

  // Close on a click that both starts and ends on the backdrop.
  viewer.addEventListener('pointerdown', event => {
    pressedBackdrop = event.target === viewer;
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer && pressedBackdrop) viewer.close();
    pressedBackdrop = false;
  });

  viewer.addEventListener('close', () => {
    if (opener?.isConnected) opener.focus();
    opener = null;
    syncArtAddress();
  });

  window.addEventListener('resize', () => {
    if (viewer.open && !zoomed) updateControls();
  });

  return {
    open,
    current: () => (viewer.open ? { id: work.id, index } : null),
  };
})();

const artDialog = (() => {
  const art = document.querySelector('#art-dialog');
  if (!art) return { open() {}, showView() {}, close() {}, current: () => null, link: () => '' };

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
  const text = art.querySelector('#art-text');
  const counter = art.querySelector('#art-counter');
  const title = art.querySelector('#art-title');
  const info = art.querySelector('#art-info');
  const attributionList = art.querySelector('#art-attribution');
  const artworkNote = art.querySelector('#art-note');
  const diplomas = art.querySelector('#art-diplomas');
  const action = art.querySelector('#art-action');
  const share = art.querySelector('#art-share');
  const shareNote = art.querySelector('#art-share-note');
  const shareLink = art.querySelector('#art-share-link');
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

  // Without the catalog data a tile still opens: its own picture and title are enough to look at it.
  function workFromPage(id) {
    const tile = document.querySelector(`[data-art="${CSS.escape(id)}"] img`);
    return tile ? { id, title: tile.alt, details: '', image: tile.currentSrc || tile.src } : null;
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
    hideShareNote();
    syncArtAddress();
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
    showDiplomas(work);
  }

  // A small picture of each diploma; pressing it opens the scan in the viewer.
  function showDiplomas(work) {
    const scans = work.certificates || [];
    diplomas.replaceChildren(...scans.map((scan, index) => {
      const button = document.createElement('button');
      const label = document.createElement('span');
      const small = scan.replace(/\.jpe?g$/i, '-480.webp');
      const thumb = picture(small, '');
      thumb.onerror = () => {
        thumb.onerror = null;
        thumb.src = scan;
      };
      label.textContent = diplomaLabel(index, scans.length);
      button.type = 'button';
      button.className = 'diploma-thumb';
      button.dataset.diploma = work.id;
      button.dataset.diplomaIndex = index;
      button.setAttribute('aria-haspopup', 'dialog');
      button.append(thumb, label);
      return button;
    }));
    diplomas.hidden = !scans.length;
  }

  // A text column that scrolls has to take focus, or the keyboard cannot scroll it.
  function markScrollable() {
    if (text.scrollHeight > text.clientHeight + 1) text.tabIndex = 0;
    else text.removeAttribute('tabindex');
  }

  function hideShareNote() {
    shareNote.hidden = true;
    shareLink.hidden = true;
  }

  // The address of the open work without the page's own #anchor.
  function link() {
    const url = artAddress();
    url.hash = '';
    return url.href;
  }

  async function copyLink() {
    let copied = false;
    try {
      await navigator.clipboard.writeText(link());
      copied = true;
    } catch {
      // No clipboard access (an old browser, a page opened from disk): try the old way,
      // and if that fails too leave the address selected for the visitor to copy.
      shareLink.value = link();
      shareLink.hidden = false;
      shareLink.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      if (copied) {
        shareLink.hidden = true;
        share.focus();
      }
    }
    const message = copied
      ? 'Ссылка на эту работу скопирована.'
      : 'Скопировать не получилось: ссылка выделена, скопируйте её вручную.';
    shareNote.textContent = message;
    shareNote.hidden = false;
    // Emptied first, so that a second press is announced again.
    status.textContent = '';
    setTimeout(() => {
      status.textContent = message;
    }, 50);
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
    const work = works.get(id) || workFromPage(id);
    if (!work) return;
    order = pageOrder();
    if (!art.open) {
      layers.replaceChildren();
      frontLayer = null;
      shown = null;
    }
    showWork(work, view);
    if (!art.open) art.showModal();
    syncArtAddress();
    scroller.scrollTop = 0;
    text.scrollTop = 0;
    markScrollable();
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
    text.scrollTop = 0;
    markScrollable();
    if (!reducedMotion.matches && text.animate) {
      text.animate({ opacity: [0, 1] }, { duration: 280, easing: 'ease-out' });
    }
    status.textContent = `${work.title}, ${order.indexOf(work.id) + 1} из ${order.length}`;
    preload(at(delta * 2));
  }

  originalView.addEventListener('click', () => showView('original'));
  framedView.addEventListener('click', () => showView('frame'));
  interiorView.addEventListener('click', () => showView('interior'));
  steps.forEach(button => button.addEventListener('click', () => step(Number(button.dataset.artStep))));
  share.addEventListener('click', copyLink);
  art.addEventListener('close', syncArtAddress);
  window.addEventListener('resize', () => {
    if (art.open) markScrollable();
  });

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
    current: () => (art.open && selectedWork ? { id: selectedWork.id, view: currentView } : null),
    link,
  };
})();

// While a work is open the address bar names it, so the page can be shared as it is:
// copies.html?work=brazier&view=frame&diploma=2. The entry in the history is replaced, not added.
function artAddress() {
  const url = new URL(location.href);
  const shown = artDialog.current();
  const diploma = diplomaViewer.current();
  const id = shown?.id || diploma?.id;
  ['work', 'view', 'diploma'].forEach(name => url.searchParams.delete(name));
  if (id) url.searchParams.set('work', id);
  if (shown && shown.view !== 'original') url.searchParams.set('view', shown.view);
  if (diploma) url.searchParams.set('diploma', diploma.index + 1);
  return url;
}

function syncArtAddress() {
  const url = artAddress();
  if (url.href === location.href) return;
  try {
    history.replaceState(history.state, '', url);
  } catch {
    // Some browsers refuse to change the address of a page opened from disk.
  }
}

function openArt(id, view) {
  artDialog.open(id, view);
}

function showArtView(view) {
  artDialog.showView(view);
}

function openDiploma(id, index, from) {
  diplomaViewer.open(id, index, from);
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-close')) button.closest('dialog').close();
  if (button.dataset.art) openArt(button.dataset.art, button.dataset.view);
  if (button.dataset.diploma) openDiploma(button.dataset.diploma, Number(button.dataset.diplomaIndex) || 0, button);
  if (button.dataset.request) {
    const work = button.id === 'art-action' && selectedWork ? selectedWork.title : '';
    artDialog.close();
    openRequest(button.dataset.request, work);
  }
});

// A shared link opens its work: ?work=<id>, with &view= and &diploma= when they were open.
// A work that is not on this page is ignored.
(() => {
  const params = new URLSearchParams(location.search);
  const id = params.get('work');
  const tile = id && works.has(id) && document.querySelector(`[data-art="${CSS.escape(id)}"]`);
  if (!tile) return;
  // The page behind the dialog stands at the same work, so closing the dialog does not lose the place.
  tile.scrollIntoView({ block: 'center', behavior: 'instant' });
  openArt(id, params.get('view'));
  const diploma = Number(params.get('diploma'));
  const scans = works.get(id).certificates || [];
  if (!Number.isInteger(diploma) || diploma < 1 || diploma > scans.length) return;
  openDiploma(id, diploma - 1, document.querySelector(`#art-diplomas [data-diploma-index="${diploma - 1}"]`));
})();
