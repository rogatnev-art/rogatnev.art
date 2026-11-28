const active = document.querySelector('#workroom-active');
const archived = document.querySelector('#workroom-archived');
const archive = document.querySelector('#workroom-archive');
const empty = document.querySelector('#workroom-empty');
const status = document.querySelector('#workroom-status');
const cards = Array.from(active.querySelectorAll('[data-work-id]'));
const storageKey = 'rogatnev-local-workroom-v1';
const dateFormat = new Intl.DateTimeFormat('ru-RU', {dateStyle: 'medium', timeStyle: 'short'});
let records = readRecords();

function showStatus(message) {
  status.textContent = message;
  status.hidden = false;
}

function readRecords() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    showStatus('Браузер не предоставил доступ к сохранённым записям.');
    return {};
  }
}

function saveRecord(id, record) {
  const updated = {...records, [id]: {...record, updatedAt: new Date().toISOString()}};
  try {
    localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch {
    showStatus('Изменения не сохранились. Проверьте доступ к локальному хранилищу браузера.');
    return false;
  }
  records = updated;
  return true;
}

function renderCard(card) {
  const record = records[card.dataset.workId] || {};
  const photo = card.querySelector('[data-work-photo]');
  const image = photo.querySelector('img');
  const finish = card.querySelector('[data-work-finish]');
  const updated = card.querySelector('[data-work-updated]');
  if (record.photo) image.src = photo.href = record.photo;
  card.querySelector('textarea').value = record.note || '';
  card.querySelector('[data-work-stage]').textContent = record.completed ? 'Завершена' : 'В работе';
  finish.textContent = record.completed ? 'Вернуть в работу' : 'Завершить';
  updated.hidden = !record.updatedAt;
  if (record.updatedAt) updated.textContent = 'Обновлено ' + dateFormat.format(new Date(record.updatedAt));
  const list = record.completed ? archived : active;
  if (card.parentElement !== list) list.append(card);
  archive.hidden = !archived.childElementCount;
  empty.hidden = Boolean(active.childElementCount);
}

async function preparePhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Выберите фотографию в формате JPG, PNG или WebP.');
  }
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
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

for (const card of cards) {
  const id = card.dataset.workId;
  const form = card.querySelector('form');
  const note = form.querySelector('[name="note"]');
  const photo = form.querySelector('[name="photo"]');
  const save = form.querySelector('[type="submit"]');
  const finish = card.querySelector('[data-work-finish]');

  async function saveChanges(completed = records[id]?.completed, move = false) {
    save.disabled = finish.disabled = true;
    try {
      const file = photo.files[0];
      const image = file ? await preparePhoto(file) : records[id]?.photo;
      if (saveRecord(id, {note: note.value.trim(), photo: image, completed})) {
        photo.value = '';
        renderCard(card);
        if (move) archive.open = completed || archive.open;
        showStatus(
          move ? (completed ? 'Картина перенесена в архив.' : 'Картина возвращена в работу.') : 'Изменения сохранены.',
        );
      }
    } catch (error) {
      showStatus(error.message || 'Не удалось открыть фотографию.');
    } finally {
      save.disabled = finish.disabled = false;
    }
    if (move) finish.focus();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    return saveChanges();
  });
  finish.addEventListener('click', () => saveChanges(!records[id]?.completed, true));

  renderCard(card);
}
