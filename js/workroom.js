const active = document.querySelector('#workroom-active');
const archived = document.querySelector('#workroom-archived');
const archive = document.querySelector('#workroom-archive');
const empty = document.querySelector('#workroom-empty');
const status = document.querySelector('#workroom-status');
const exportButton = document.querySelector('#workroom-export');
const importButton = document.querySelector('#workroom-import');
const importFile = document.querySelector('#workroom-import-file');
const cards = Array.from(active.querySelectorAll('[data-work-id]'));
const legacyKey = 'rogatnev-local-workroom-v1';
const databaseName = 'rogatnev-workroom';
const storeName = 'works';
const backupFormat = 'rogatnev-workroom-backup';
const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];
const dateFormat = new Intl.DateTimeFormat('ru-RU', {dateStyle: 'medium', timeStyle: 'short'});
const defaultPhotos = new Map(
  cards.map(card => {
    const link = card.querySelector('[data-work-photo]');
    const srcset = link.querySelector('img').getAttribute('srcset');
    return [card.dataset.workId, {href: link.getAttribute('href'), srcset}];
  }),
);
const shownPhotos = new Map();
const messages = {
  blocked:
    'Браузер не даёт этой странице хранить данные, поэтому заметки и фото сейчас не сохраняются. ' +
    'Откройте страницу в обычном, не приватном окне и проверьте, что сайту разрешено хранить данные.',
  quota: 'На устройстве не хватило места, изменения не сохранились. Освободите место и повторите.',
  write: 'Изменения не сохранились. Повторите; если не получится, перезагрузите страницу.',
  legacyUnreadable:
    'Прежние записи этого браузера не удалось прочитать. Они оставлены на месте, новые записи сохраняются как обычно.',
  legacyPending:
    'Прежние заметки и фото не удалось перенести в новое хранилище. Они на месте и показаны ниже, ' +
    'но изменения пока не сохраняются. Сохраните копию в файл и перезагрузите страницу.',
  photoType: 'Выберите фотографию в формате JPG, PNG или WebP.',
  photo: 'Не удалось открыть фотографию. Выберите другой файл.',
  badFile: 'Этот файл не подходит: это не копия записей мастерской или он повреждён. В браузере ничего не изменилось.',
  exportFailed: 'Не удалось собрать копию. Перезагрузите страницу и повторите.',
  importFailed: 'Не удалось загрузить копию. В браузере ничего не изменилось.',
};
let records = {};
let database = null;
// Old localStorage records that are not yet safely in the database; shown, but never overwritten.
let pendingLegacy = [];
let blockedReason = '';
let askedToPersist = false;

function showStatus(message, failed = false) {
  status.textContent = message;
  status.classList.toggle('is-error', failed);
  status.hidden = false;
}

// An error whose message is already written for the painter.
function fail(message) {
  const error = new Error(message);
  error.plain = true;
  return error;
}

function explain(error, fallback) {
  if (error?.plain) return error.message;
  console.error(error);
  return error?.name === 'QuotaExceededError' ? messages.quota : fallback;
}

function timeOf(record) {
  return Date.parse(record.updatedAt) || 0;
}

function isNewer(record, current, orSame = false) {
  if (!current || timeOf(record) > timeOf(current)) return true;
  return orSame && timeOf(record) === timeOf(current);
}

function indexById(list) {
  return Object.fromEntries(list.map(record => [record.id, record]));
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    // Some browsers leave the request hanging when storage is blocked.
    const timer = setTimeout(() => reject(new Error('IndexedDB did not open')), 8000);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName, {keyPath: 'id'});
    request.onsuccess = () => {
      clearTimeout(timer);
      resolve(request.result);
    };
    request.onerror = () => {
      clearTimeout(timer);
      reject(request.error);
    };
  });
}

// Resolves on transaction complete, not on request success: only then is a write committed.
// `work` returns an IDBRequest or any object whose `result` is ready by then.
function transact(mode, work) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, mode);
    const outcome = work(transaction.objectStore(storeName));
    transaction.oncomplete = () => resolve(outcome.result);
    transaction.onabort = () => reject(transaction.error || new Error('Transaction aborted'));
  });
}

function readAll() {
  return transact('readonly', store => store.getAll());
}

// Reads the stored record inside the write transaction, so a save from another tab is not undone.
function storeChange(id, change) {
  return transact('readwrite', store => {
    const outcome = {};
    const request = store.get(id);
    request.onsuccess = () => {
      outcome.result = {
        note: '',
        photo: null,
        completed: false,
        ...request.result,
        ...change,
        id,
        updatedAt: new Date().toISOString(),
      };
      store.put(outcome.result);
    };
    return outcome;
  });
}

// One transaction: either every newer record is stored or nothing changes.
function mergeRecords(incoming, tiesWin = false) {
  return transact('readwrite', store => {
    const outcome = {result: []};
    for (const record of incoming) {
      const request = store.get(record.id);
      request.onsuccess = () => {
        if (!isNewer(record, request.result, tiesWin)) return;
        store.put(record);
        outcome.result.push(record.id);
      };
    }
    return outcome;
  });
}

function dataUrlToBlob(dataUrl) {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+=*)$/.exec(dataUrl);
  if (!match) throw new Error('Not a photo data URL');
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], {type: match[1]});
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function sameBlob(left, right) {
  if (!left || !right) return !left && !right;
  if (left.size !== right.size) return false;
  const [a, b] = (await Promise.all([left.arrayBuffer(), right.arrayBuffer()])).map(buffer => new Uint8Array(buffer));
  return a.every((byte, index) => byte === b[index]);
}

// The old localStorage value and a backup file share one shape:
// {[id]: {note, photo, completed, updatedAt}} with the photo as a data URL.
function parseWorks(works) {
  if (!works || typeof works !== 'object' || Array.isArray(works)) throw new Error('Works must be an object');
  return Object.entries(works).map(([id, work]) => {
    if (!work || typeof work !== 'object') throw new Error('Work must be an object: ' + id);
    return {
      id,
      note: typeof work.note === 'string' ? work.note : '',
      photo: work.photo ? dataUrlToBlob(work.photo) : null,
      completed: Boolean(work.completed),
      updatedAt: Number.isNaN(Date.parse(work.updatedAt)) ? '' : String(work.updatedAt),
    };
  });
}

function readLegacy() {
  let text;
  try {
    text = localStorage.getItem(legacyKey);
  } catch {
    return null;
  }
  return text === null ? null : parseWorks(JSON.parse(text));
}

async function holds(stored, record) {
  if (!stored) return false;
  if (timeOf(stored) > timeOf(record)) return true;
  return stored.note === record.note && stored.completed === record.completed && sameBlob(stored.photo, record.photo);
}

// The old key is removed only after every legacy record has been read back from the database and compared.
// A stored record with the same timestamp is a leftover of an earlier failed attempt, so the legacy copy replaces it.
async function migrate(legacy) {
  await mergeRecords(legacy, true);
  const stored = indexById(await readAll());
  for (const record of legacy) {
    if (!(await holds(stored[record.id], record))) throw new Error('Not migrated: ' + record.id);
  }
  localStorage.removeItem(legacyKey);
}

async function loadRecords() {
  const loaded = indexById(database ? await readAll() : []);
  for (const record of pendingLegacy) {
    if (isNewer(record, loaded[record.id], true)) loaded[record.id] = record;
  }
  return loaded;
}

async function start() {
  let legacy = null;
  let notice = '';
  try {
    legacy = readLegacy();
  } catch (error) {
    console.error(error);
    notice = messages.legacyUnreadable;
  }
  try {
    database = await openDatabase();
    database.onversionchange = () => database.close();
  } catch (error) {
    console.error(error);
    blockedReason = messages.blocked;
  }
  if (database && legacy) {
    try {
      await migrate(legacy);
      if (legacy.length) {
        notice = `Прежние заметки и фото перенесены в новое хранилище этого браузера. Записей: ${legacy.length}.`;
      }
      legacy = null;
    } catch (error) {
      console.error(error);
      blockedReason = messages.legacyPending;
    }
  }
  pendingLegacy = legacy || [];
  try {
    records = await loadRecords();
  } catch (error) {
    console.error(error);
    blockedReason = blockedReason || messages.blocked;
    records = indexById(pendingLegacy);
  }
  cards.forEach(renderCard);
  if (blockedReason) {
    showStatus(blockedReason, true);
    // Nothing typed now could be saved, so the cards are read-only until the storage works.
    for (const control of document.querySelectorAll('.workroom-form :is(textarea, input, button)')) control.disabled = true;
  }
  else if (notice) showStatus(notice, notice === messages.legacyUnreadable);
}

// Asked once, after a real save, so that a browser permission prompt follows an action of the painter.
function keepStorage() {
  if (askedToPersist || !navigator.storage?.persist) return;
  askedToPersist = true;
  navigator.storage.persist().catch(() => {});
}

function showPhoto(card, blob) {
  const id = card.dataset.workId;
  const link = card.querySelector('[data-work-photo]');
  const image = link.querySelector('img');
  const original = defaultPhotos.get(id);
  const shown = shownPhotos.get(id);
  if ((shown?.blob || null) === (blob || null)) return;
  if (shown) URL.revokeObjectURL(shown.url);
  if (blob) shownPhotos.set(id, {blob, url: URL.createObjectURL(blob)});
  else shownPhotos.delete(id);
  const url = shownPhotos.get(id)?.url;
  // The build gives catalogue images a srcset, which would otherwise win over the progress photo.
  if (url || !original.srcset) image.removeAttribute('srcset');
  else image.setAttribute('srcset', original.srcset);
  link.href = image.src = url || original.href;
}

function renderCard(card) {
  const record = records[card.dataset.workId] || {};
  const finish = card.querySelector('[data-work-finish]');
  const updated = card.querySelector('[data-work-updated]');
  showPhoto(card, record.photo);
  card.querySelector('textarea').value = record.note || '';
  card.querySelector('[data-work-stage]').textContent = record.completed ? 'Завершена' : 'В работе';
  finish.textContent = record.completed ? 'Вернуть в работу' : 'Завершить';
  updated.hidden = !record.updatedAt;
  if (record.updatedAt) updated.textContent = 'Обновлено ' + dateFormat.format(new Date(record.updatedAt));
  const list = record.completed ? archived : active;
  if (card.parentElement !== list) {
    // Keep the original order of the page, wherever the card comes back from.
    const order = cards.indexOf(card);
    const next = Array.from(list.children).find(other => cards.indexOf(other) > order);
    list.insertBefore(card, next || null);
  }
  archive.hidden = !archived.childElementCount;
  empty.hidden = Boolean(active.childElementCount);
}

async function preparePhoto(file) {
  if (!photoTypes.includes(file.type)) throw fail(messages.photoType);
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#eee7d9';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (!blob) throw new Error('Canvas produced no image');
    return blob;
  } catch (error) {
    console.error(error);
    throw fail(messages.photo);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function setUpCard(card) {
  const id = card.dataset.workId;
  const form = card.querySelector('form');
  const note = form.querySelector('[name="note"]');
  const photo = form.querySelector('[name="photo"]');
  const save = form.querySelector('[type="submit"]');
  const finish = card.querySelector('[data-work-finish]');

  async function saveChanges(move = false) {
    save.disabled = finish.disabled = true;
    try {
      await ready;
      if (blockedReason) throw fail(blockedReason);
      const change = {note: note.value.trim()};
      if (move) change.completed = !records[id]?.completed;
      if (photo.files[0]) change.photo = await preparePhoto(photo.files[0]);
      records[id] = await storeChange(id, change);
      photo.value = '';
      renderCard(card);
      if (move) archive.open = change.completed || archive.open;
      showStatus(
        move
          ? change.completed
            ? 'Картина перенесена в архив.'
            : 'Картина возвращена в работу.'
          : 'Изменения сохранены.',
      );
      keepStorage();
    } catch (error) {
      showStatus(explain(error, messages.write), true);
    } finally {
      save.disabled = finish.disabled = false;
    }
    // The card has moved to another list; keep focus on it without dragging the page there.
    if (move) finish.focus({preventScroll: true});
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    return saveChanges();
  });
  finish.addEventListener('click', () => saveChanges(true));
}

function fileDate(date) {
  const pad = value => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function download(blob, filename) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

async function exportBackup() {
  await ready;
  const current = Object.values(await loadRecords());
  if (!current.length) {
    showStatus('Сохранять пока нечего: в этом браузере нет ни заметок, ни фото.');
    return;
  }
  const works = {};
  for (const record of current) {
    works[record.id] = {
      note: record.note,
      completed: record.completed,
      updatedAt: record.updatedAt,
      photo: record.photo ? await blobToDataUrl(record.photo) : null,
    };
  }
  const now = new Date();
  const filename = `rogatnev-workroom-${fileDate(now)}.json`;
  const backup = {format: backupFormat, version: 1, exportedAt: now.toISOString(), works};
  download(new Blob([JSON.stringify(backup)], {type: 'application/json'}), filename);
  const withPhoto = current.filter(record => record.photo).length;
  showStatus(
    `Копия готова: файл ${filename} появится в загрузках браузера. Записей: ${current.length}, из них с фото: ${withPhoto}.`,
  );
}

async function importBackup(file) {
  await ready;
  if (blockedReason) throw fail(blockedReason);
  let incoming;
  try {
    const backup = JSON.parse(await file.text());
    if (backup?.format !== backupFormat || backup.version !== 1) throw new Error('Not a workroom backup');
    incoming = parseWorks(backup.works);
  } catch (error) {
    console.error(error);
    throw fail(messages.badFile);
  }
  const written = await mergeRecords(incoming);
  const byId = indexById(incoming);
  for (const id of written) records[id] = byId[id];
  cards.filter(card => written.includes(card.dataset.workId)).forEach(renderCard);
  keepStorage();
  if (!written.length) {
    showStatus(
      `Из файла ничего не взято: все записи в нём (${incoming.length}) не новее тех, что уже есть в браузере.`,
    );
    return;
  }
  const withPhoto = written.filter(id => byId[id].photo).length;
  const kept = incoming.length - written.length;
  const unknown = written.filter(id => !defaultPhotos.has(id)).length;
  showStatus(
    `Копия загружена. Записей принято из файла: ${written.length}, из них с фото: ${withPhoto}.` +
      (kept ? ` Оставлено как было: ${kept} (в браузере версия новее или та же).` : '') +
      (unknown ? ` Принятых записей о картинах, которых нет на этой странице: ${unknown}. Они тоже сохранены.` : ''),
  );
}

async function runBackup(task, fallback) {
  exportButton.disabled = importButton.disabled = true;
  try {
    await task();
  } catch (error) {
    showStatus(explain(error, fallback), true);
  } finally {
    exportButton.disabled = importButton.disabled = false;
  }
}

const ready = start();
cards.forEach(setUpCard);
exportButton.addEventListener('click', () => runBackup(exportBackup, messages.exportFailed));
importButton.addEventListener('click', () => importFile.click());
importFile.addEventListener('change', () => {
  const file = importFile.files[0];
  importFile.value = '';
  if (file) runBackup(() => importBackup(file), messages.importFailed);
});
