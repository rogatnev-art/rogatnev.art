const request = document.querySelector('#request-dialog');
const form = document.querySelector('#request-form');
const intent = document.querySelector('#intent');
const requestTitle = document.querySelector('#request-title');
const requestWork = document.querySelector('#request-work');
const status = document.querySelector('#request-status');
const phone = document.querySelector('#request-phone');
const email = document.querySelector('#request-email');
const notes = document.querySelector('#notes');
const consent = document.querySelector('#request-consent');
const requestTrap = document.querySelector('#request-extra');
const requestSubmit = document.querySelector('#request-submit');
const requestClose = request.querySelector('.close');
const requestResult = document.querySelector('#request-result');
const requestLetter = document.querySelector('#request-letter');
const requestLetterText = document.querySelector('#request-text');
const requestMailLink = document.querySelector('#request-mail-link');
const requestCopy = document.querySelector('#request-copy');
const requestCopyStatus = document.querySelector('#request-copy-status');
const requestEdit = document.querySelector('#request-edit');
const requestAnnounce = document.querySelector('#request-announce');
const notesCount = document.querySelector('#notes-count');
const titles = {
  purchase: 'Узнать стоимость',
  copy: 'Обсудить заказ',
  fitting: 'Примерить к интерьеру',
  trade: 'Обсудить проект',
};
const resultTitles = {
  sent: 'Заявка отправлена',
  letter: 'Отправьте заявку письмом',
  failed: 'Заявка не отправлена',
};
const requestMailSubject = 'Заявка с сайта rogatnev.art';
const requestTimeout = 15000;
// Outlook and some Windows mail handlers cut mailto: links near 2000 characters,
// and every Cyrillic letter takes six of them once encoded.
const requestMailtoLimit = 1900;
// The counter under the comment appears when this many characters are left.
const notesCountFrom = 200;
const requestPlural = new Intl.PluralRules('ru');
const notesHints = {
  purchase: 'Например, вопрос о цене, раме или доставке.',
  copy: 'Сюжет или автор оригинала, желаемый размер и срок — что уже известно.',
  fitting: 'Размер стены и ссылка на фото интерьера, если оно есть.',
  trade: 'Коротко о проекте: помещение, стиль, сроки.',
};
// Answers of the handler that point at one field. The message goes under that field.
const requestRejections = {
  invalid_phone: ['phone', 'Сервер не принял этот номер. Проверьте его или оставьте электронную почту.'],
  invalid_email: ['email', 'Сервер не принял этот адрес. Проверьте его или оставьте телефон.'],
  consent_required: ['consent', 'Сервер не получил согласие. Отметьте его ещё раз и отправьте заявку.'],
  invalid_field: ['notes', 'Сервер не принял комментарий: похоже, в нём есть служебные знаки. Наберите текст заново или сократите его.'],
};
// Every checked control has one line under it: a hint, replaced by the error while there is one.
const requestFields = {
  phone: requestField(phone, 'Номер телефона', () => phoneError(phone.value)),
  email: requestField(email, 'Электронная почта', () => emailError(email.value)),
  notes: requestField(notes, 'Комментарий', () => ''),
  consent: requestField(consent, 'Согласие', () => (consent.checked ? '' : 'Отметьте согласие: без него мы не можем принять заявку.')),
};
let requestSending = false;
let requestRejected = ''; // the last field-level answer of the handler; the same one twice ends in the fallback
let requestPressed = false;
let requestLeft = null; // a field left by pressing something in the dialog, checked once the click has landed
let notesCountShown = '';

function requestField(input, name, check) {
  const note = document.querySelector(`#${input.id}-note`);
  return { input, name, check, note, hint: note.textContent, error: '', fromServer: false };
}

function requestWord(count, one, few, many) {
  return { one, few }[requestPlural.select(count)] || many;
}

// Dashes and spaces of every kind become the plain ones the handler accepts.
function cleanPhone(value) {
  return value.replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s+/g, ' ').trim();
}

// The ten national digits of a Russian number written with +7, 8, 7 or no prefix at all;
// null for anything else. "+8 9…" is a common slip for "+7 9…": no country has the code +89.
function russianDigits(text) {
  const digits = text.replace(/\D/g, '');
  if (text.startsWith('+')) return /^(7\d{10}|89\d{9})$/.test(digits) ? digits.slice(1) : null;
  if (/^[78]\d{10}$/.test(digits)) return digits.slice(1);
  return /^[3489]\d{9}$/.test(digits) && !digits.startsWith('89') ? digits : null;
}

function formatPhone(value) {
  const text = cleanPhone(value);
  const digits = russianDigits(text);
  return digits ? `+7 ${digits.slice(0, 3)} ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8)}` : text;
}

// Shapes the number while it is typed: only digits get in, +7 is put in front on its own,
// and the digits fall into +7 921 123-45-67. A number of another country starts with + and its code.
function maskPhone(value) {
  // A number typed or pasted around the ready "+7 " leaves that prefix stranded beside it: on its own
  // it means nothing, so it goes. Of two real numbers the later one wins: it was pasted over the first.
  const parts = value.split(/(?=\+)/);
  if (parts.length > 1) {
    const real = parts.filter(part => !/^\+7?\s*$/.test(part));
    value = (real.length ? real : parts).at(-1);
  }
  const digits = value.replace(/\D/g, '');
  const typedPlus = value.trimStart().startsWith('+');
  if (typedPlus && digits && digits[0] !== '7') return `+${digits.slice(0, 15)}`;
  if (!digits) return typedPlus ? '+' : '';
  // People type the number as +7…, 8…, 7… or straight from the operator code; all mean the same.
  // Ten digits pasted without a prefix are already the whole national number, even when a city code starts with 8.
  const whole = !typedPlus && digits.length === 10 && !/^[78]9/.test(digits);
  let national = !whole && /^[78]/.test(digits) ? digits.slice(1) : digits;
  // "8 9…" typed after the ready +7: no code in Russia starts with 79 or 89, so that digit is the old prefix.
  if (/^[78]9/.test(national)) national = national.slice(1);
  // "8 495…" or "8 812…" typed after the ready +7: the eleventh digit shows that the first one was the old prefix.
  // Codes do not start with 0, 1, 2 or 5, so before those the first digit stays: the extra digit is a slip at the end.
  if (national.length === 11 && /^[78][346789]/.test(national)) national = national.slice(1);
  national = national.slice(0, 10);
  let text = '+7';
  if (national.length) text += ` ${national.slice(0, 3)}`;
  if (national.length > 3) text += ` ${national.slice(3, 6)}`;
  if (national.length > 6) text += `-${national.slice(6, 8)}`;
  if (national.length > 8) text += `-${national.slice(8)}`;
  return text;
}

function phoneError(value) {
  const text = cleanPhone(value);
  if (!text || text === '+7' || text === '+') return 'Укажите номер телефона.';
  if (/\p{L}/u.test(text)) return 'В номере есть буквы. Оставьте цифры; пробелы, скобки и дефисы не мешают.';
  const odd = [...new Set(text.replace(/[\d ().+-]/g, ''))].join(' ');
  if (odd) return `В номере есть лишние знаки: ${odd}. Кроме цифр подойдут пробелы, скобки, дефисы и + в начале.`;
  if (text.lastIndexOf('+') > 0) return 'Знак + ставится только в начале номера.';
  const digits = text.replace(/\D/g, '');
  const count = digits.length;
  const counted = `${count} ${requestWord(count, 'цифра', 'цифры', 'цифр')}`;
  const tooLong = `Номер слишком длинный: ${counted}, а в телефонном номере их не больше 15.`;
  if (text.startsWith('+')) {
    if (/^(7|89)/.test(digits) && count !== 11) {
      return `${count < 11 ? 'Не хватает цифр' : 'Лишние цифры'}: после кода страны их должно быть 10, сейчас ${count - 1}.`;
    }
    if (/^7[0125]/.test(digits)) {
      return `После +7 идёт код оператора или города, а он не начинается с ${digits[1]}. Проверьте первые цифры номера.`;
    }
    if (count < 7) return `Номер слишком короткий: ${counted} вместе с кодом страны. Проверьте, все ли на месте.`;
    return count > 15 ? tooLong : '';
  }
  if (count < 10) return `Номер слишком короткий: ${counted}. Нужно 10 цифр вместе с кодом оператора или города, не считая +7 или 8.`;
  if (count === 10 && /^[78]9/.test(digits)) return `Не хватает одной цифры: в номере, который начинается с ${digits[0]}, их 11.`;
  if (count > 15) return tooLong;
  if (count > 11 && /^[78]/.test(digits)) {
    return `Лишние цифры: в номере, который начинается с ${digits[0]}, их 11, сейчас ${count}. Номер другой страны начните со знака +.`;
  }
  return '';
}

// The same shape of address the handler accepts: Latin letters only, a dot in the domain.
const requestEmailPattern = /^[\w!#$%&'*+/=?^`{|}~-]+(\.[\w!#$%&'*+/=?^`{|}~-]+)*@([a-z\d]([a-z\d-]{0,61}[a-z\d])?\.)+[a-z\d]([a-z\d-]{0,61}[a-z\d])$/i;

function emailError(value) {
  const text = value.trim();
  if (!text) return 'Укажите адрес электронной почты.';
  if (/\s/.test(text)) return 'В адресе не должно быть пробелов.';
  const parts = text.split('@');
  if (parts.length < 2) return 'В адресе нет знака @. Пример: name@example.com.';
  if (parts.length > 2) return 'В адресе должен быть один знак @.';
  const [name, domain] = parts;
  if (!name) return 'Перед знаком @ не хватает имени ящика.';
  if (!domain) return 'После знака @ не хватает домена, например mail.ru.';
  if (/[^\x21-\x7E]/.test(text)) return 'Напишите адрес латиницей: адреса с русскими буквами форма не принимает. Можно оставить телефон.';
  if (domain.includes(',')) return 'В домене запятая вместо точки.';
  if (!domain.includes('.')) return 'После знака @ нужен домен целиком, с точкой: например, mail.ru.';
  if (name.length > 64 || !requestEmailPattern.test(text)) return 'Проверьте адрес: в нём есть лишние знаки или точка стоит не на месте.';
  return '';
}

function showRequestNote(field) {
  const text = field.error || field.hint;
  const described = [text && field.note.id, field.input === notes && !notesCount.hidden && notesCount.id].filter(Boolean);
  field.note.textContent = text;
  field.note.hidden = !text;
  field.note.classList.toggle('is-error', Boolean(field.error));
  if (field.error) field.input.setAttribute('aria-invalid', 'true');
  else field.input.removeAttribute('aria-invalid');
  if (described.length) field.input.setAttribute('aria-describedby', described.join(' '));
  else field.input.removeAttribute('aria-describedby');
}

// Spoken once: only when the message is new, and only where the focus is not moved to the field,
// which would read the same message again as its description.
function setRequestError(field, message, announce = false) {
  const changed = field.error !== message;
  field.error = message;
  if (!message) field.fromServer = false;
  showRequestNote(field);
  if (changed && (announce || !message)) requestAnnounce.textContent = message && `${field.name}: ${message}`;
}

function clearRequestErrors() {
  Object.values(requestFields).forEach(field => setRequestError(field, ''));
  requestAnnounce.textContent = '';
}

function updateNotesHint() {
  requestFields.notes.hint = notesHints[intent.value];
  showRequestNote(requestFields.notes);
}

function updateNotesCount() {
  const left = notes.maxLength - notes.value.length;
  const shown = left > notesCountFrom ? '' : (left > 0 ? 'near' : 'full');
  notesCount.hidden = !shown;
  notesCount.classList.toggle('is-full', shown === 'full');
  notesCount.textContent = shown === 'full'
    ? `Больше не поместится: в комментарии не больше ${notes.maxLength} знаков.`
    : `Можно добавить ещё ${left} ${requestWord(left, 'знак', 'знака', 'знаков')}.`;
  showRequestNote(requestFields.notes);
  if (shown && shown !== notesCountShown) requestAnnounce.textContent = `Комментарий: ${notesCount.textContent}`;
  notesCountShown = shown;
}

function requestFieldOf(input) {
  return Object.values(requestFields).find(field => field.input === input);
}

// Leaving a field checks it, unless it is empty and has not been complained about yet:
// an untouched form stays quiet until it is submitted.
function leaveRequestField(field) {
  if (field.input === consent || field.fromServer) return;
  if (!field.input.value.trim() && !field.error) return;
  const message = field.check();
  if (field.input === phone && !message) phone.value = formatPhone(phone.value);
  setRequestError(field, message, true);
}

// Checks what is filled in and returns the fields that need attention, in the order of the form.
function checkRequest() {
  const contact = phone.disabled ? requestFields.email : requestFields.phone;
  const fields = [contact, requestFields.notes, requestFields.consent];
  fields.forEach(field => setRequestError(field, field.check()));
  if (!requestFields.phone.error && !phone.disabled) phone.value = formatPhone(phone.value);
  return fields.filter(field => field.error);
}

function updateContactField() {
  const byEmail = form.elements.namedItem('contact-method').value === 'email';
  email.disabled = !byEmail;
  phone.disabled = byEmail;
  email.parentElement.hidden = !byEmail;
  phone.parentElement.hidden = byEmail;
  setRequestError(byEmail ? requestFields.phone : requestFields.email, '');
}

function showRequestForm() {
  const direct = Boolean(form.dataset.endpoint);
  request.dataset.state = 'form';
  requestTitle.textContent = titles[intent.value];
  requestSubmit.textContent = direct ? 'Отправить заявку' : 'Отправить письмом';
  status.textContent = direct ? '' : 'Заявка откроется готовым письмом в вашей почтовой программе.';
  form.hidden = false;
  requestResult.hidden = true;
}

function openRequest(type, work) {
  // A send is still in flight: show its dialog again instead of wiping the form under it.
  if (!requestSending) {
    // What the visitor typed survives closing the dialog; it is cleared only once a request has gone out.
    if (request.dataset.state === 'sent') form.reset();
    requestRejected = '';
    clearRequestErrors();
    updateContactField();
    intent.value = type;
    updateNotesHint();
    updateNotesCount();
    requestWork.textContent = work;
    requestWork.hidden = !work;
    showRequestForm();
  }
  if (!request.open) request.showModal();
}

function requestData() {
  const byEmail = phone.disabled;
  return {
    intent: intent.value,
    intentLabel: intent.selectedOptions[0].textContent,
    work: requestWork.textContent,
    contactMethod: byEmail ? 'email' : 'phone',
    [byEmail ? 'email' : 'phone']: (byEmail ? email : phone).value.trim(),
    notes: notes.value.trim(),
    page: location.origin + location.pathname,
    consent: consent.checked,
    extra: requestTrap.value,
  };
}

function requestText(data) {
  return [
    `Тип запроса: ${data.intentLabel}`,
    ...(data.work ? [`Картина: ${data.work}`] : []),
    data.email ? `Email: ${data.email}` : `Телефон: ${data.phone}`,
    ...(data.notes ? [`Комментарий: ${data.notes}`] : []),
    `Страница: ${data.page}`,
    'Согласие на обработку персональных данных: дано',
  ].join('\n');
}

// Returns the link and whether the comment had to be cut to keep the link short enough.
function requestMailto(data) {
  const letters = Array.from(data.notes);
  const link = kept => {
    const cut = kept < letters.length ? `${letters.slice(0, kept).join('').trimEnd()}…` : data.notes;
    const body = requestText({ ...data, notes: cut }).replaceAll('\n', '\r\n');
    return `mailto:${form.dataset.mailbox}?subject=${encodeURIComponent(requestMailSubject)}&body=${encodeURIComponent(body)}`;
  };
  let kept = letters.length;
  while (kept > 0 && link(kept).length > requestMailtoLimit) kept = Math.max(0, kept - 25);
  return { href: link(kept), shortened: kept < letters.length };
}

function showRequestResult(state, message, data) {
  const letter = state === 'sent' ? null : requestMailto(data);
  request.dataset.state = state;
  requestTitle.textContent = resultTitles[state];
  status.textContent = letter?.shortened
    ? `${message} Комментарий длинный и вошёл в письмо не полностью: скопируйте текст заявки и вставьте его в письмо целиком.`
    : message;
  form.hidden = true;
  requestResult.hidden = false;
  requestLetter.hidden = !letter;
  requestEdit.hidden = !letter;
  requestCopyStatus.textContent = '';
  if (letter) {
    requestLetterText.textContent = requestText(data);
    requestMailLink.href = letter.href;
  }
  if (!request.open) request.showModal();
  requestTitle.focus();
}

function openRequestLetter(data) {
  showRequestResult(
    'letter',
    'Мы открыли письмо с заявкой в вашей почтовой программе: проверьте его и нажмите «Отправить». Если программа не открылась, скопируйте текст и отправьте его по адресу ниже.',
    data,
  );
  requestMailLink.click();
}

// While the request is on its way the form cannot be edited: what was sent is what stays on the screen.
function setRequestSending(sending) {
  requestSending = sending;
  form.setAttribute('aria-busy', String(sending));
  form.inert = sending;
  requestSubmit.disabled = sending;
  requestClose.disabled = sending;
  if (sending) {
    requestSubmit.textContent = 'Отправляем…';
    status.textContent = 'Отправляем заявку…';
    requestTitle.focus();
  }
}

// The handler turned one field down: back to the form with that field marked.
// If it turns the same field down again, the visitor gets the letter fallback instead of a loop.
function rejectRequestField(code, data) {
  const [name, message] = requestRejections[code] || [];
  const field = requestFields[name];
  if (!field || requestRejected === code || field.input.disabled || (field.input === notes && !data.notes)) return false;
  requestRejected = code;
  showRequestForm();
  setRequestError(field, message);
  field.fromServer = true;
  status.textContent = 'Заявка не отправлена: исправьте отмеченное поле и отправьте её ещё раз.';
  field.input.focus();
  return true;
}

function reportRequestGoal() {
  const counter = Number(form.dataset.metrika);
  if (counter && typeof window.ym === 'function') window.ym(counter, 'reachGoal', 'request_sent');
}

async function sendRequest(data) {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), requestTimeout);
  let error = '';
  setRequestSending(true);
  try {
    const response = await fetch(form.dataset.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: abort.signal,
    });
    const reply = await response.json().catch(() => ({}));
    if (!response.ok || reply.ok !== true) error = String(reply.error || 'failed');
  } catch {
    error = 'failed';
  } finally {
    clearTimeout(timer);
  }
  setRequestSending(false);
  if (!error) {
    requestRejected = '';
    reportRequestGoal();
    showRequestResult('sent', data.email
      ? `Мы получили заявку и ответим на адрес ${data.email}.`
      // Non-breaking spaces and hyphens keep the number on one line.
      : `Мы получили заявку и ответим по телефону ${data.phone.replace(/ /g, '\u00a0').replace(/-/g, '\u2011')}.`);
    return;
  }
  if (rejectRequestField(error, data)) return;
  showRequestResult('failed', error === 'rate_limited'
    ? 'С вашего адреса пришло несколько заявок подряд, и сервер временно не принимает новые. Попробуйте через десять минут или отправьте заявку письмом.'
    : 'Заявка не дошла до мастерской. Введённые данные сохранены: вернитесь к заявке и попробуйте ещё раз или отправьте её письмом.', data);
}

async function copyRequestText() {
  try {
    await navigator.clipboard.writeText(requestLetterText.textContent);
    requestCopyStatus.textContent = 'Текст скопирован.';
  } catch {
    getSelection().selectAllChildren(requestLetterText);
    requestCopyStatus.textContent = 'Текст выделен — скопируйте его вручную.';
  }
}

intent.addEventListener('change', () => {
  requestTitle.textContent = titles[intent.value];
  updateNotesHint();
});

form.addEventListener('change', event => {
  if (event.target.name === 'contact-method') updateContactField();
});

// A field with a complaint is checked again on every change, so the complaint goes as soon as the value is right.
form.addEventListener('input', event => {
  const field = requestFieldOf(event.target);
  if (event.target === notes) updateNotesCount();
  if (!field?.error) return;
  field.fromServer = false;
  setRequestError(field, field.check());
});

// A message that appears under a field moves everything below it. When the field is left
// by pressing something in the dialog, the check waits until that click has landed.
request.addEventListener('pointerdown', () => {
  requestPressed = true;
}, true);
['pointerup', 'pointercancel'].forEach(type => window.addEventListener(type, () => {
  requestPressed = false;
  setTimeout(() => {
    if (requestLeft && request.open && !requestSending) leaveRequestField(requestLeft);
    requestLeft = null;
  });
}, true));

form.addEventListener('focusout', event => {
  const field = requestFieldOf(event.target);
  if (!field) return;
  if (requestPressed) requestLeft = field;
  else leaveRequestField(field);
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (requestSending) return;
  requestLeft = null;
  const wrong = checkRequest();
  if (wrong.length) {
    // The first field is read out when the focus lands on it; the rest are only counted.
    requestAnnounce.textContent = wrong.length > 1 ? `Заявка не отправлена. Полей, которые нужно исправить: ${wrong.length}.` : '';
    wrong[0].input.focus();
    return;
  }
  const data = requestData();
  if (form.dataset.endpoint) sendRequest(data);
  else openRequestLetter(data);
});

// Esc must not close the dialog mid-send, or the outcome would go unseen.
request.addEventListener('cancel', event => {
  if (requestSending) event.preventDefault();
});

// A click that both starts and ends on the dimmed area around the dialog closes it.
let requestBackdropPressed = false;
request.addEventListener('pointerdown', event => {
  requestBackdropPressed = event.target === request;
});
request.addEventListener('click', event => {
  if (event.target === request && requestBackdropPressed && !requestSending) request.close();
  requestBackdropPressed = false;
});

requestCopy.addEventListener('click', copyRequestText);

requestEdit.addEventListener('click', () => {
  showRequestForm();
  intent.focus();
});

// The "+7 " in front of a Russian number. Typed digits always land after it,
// and the delete keys leave it alone while the rest of the number is there.
function phonePrefixLength() {
  return /^\+7 ?/.exec(phone.value)?.[0].length ?? 0;
}

// Makes an edit by hand and lets the usual listeners run: the mask and the clearing of an error.
function editPhone(text, start, end) {
  phone.setRangeText(text, start, end, 'end');
  phone.dispatchEvent(new Event('input', { bubbles: true }));
}

phone.addEventListener('input', () => {
  const before = phone.value;
  const caret = phone.selectionStart ?? before.length;
  const digitsAfterCaret = before.slice(caret).replace(/\D/g, '').length;
  const masked = maskPhone(before);
  if (masked === before) return;
  phone.value = masked;
  // Keep the caret where the visitor was editing: the same number of digits stays to its right.
  let position = masked.length;
  for (let left = digitsAfterCaret; left > 0 && position > 0; position -= 1) {
    if (/\d/.test(masked[position - 1])) left -= 1;
  }
  phone.setSelectionRange(position, position);
});

// Edits the mask would otherwise undo or spoil are made by hand. This listens to the edit itself
// rather than to keys, so it also works with phone keyboards, which do not report which key was pressed.
phone.addEventListener('beforeinput', event => {
  const { value } = phone;
  const caret = phone.selectionStart;
  if (caret === null) return;
  // A whole number pasted with its + replaces what is in the field, wherever the caret is.
  if (event.data && /\+\s*\d/.test(event.data)) {
    event.preventDefault();
    editPhone(event.data, 0, value.length);
    return;
  }
  if (caret !== phone.selectionEnd) return;
  const prefix = phonePrefixLength();
  const numberFollows = value.length > prefix;

  // The mask puts spaces and dashes back, so deleting next to one has to reach the digit behind it;
  // and the +7 is not eaten while the rest of the number is there.
  if (event.inputType === 'deleteContentBackward') {
    if (prefix && caret <= prefix) {
      if (numberFollows) event.preventDefault();
      return;
    }
    let start = caret;
    while (start > 0 && /\D/.test(value[start - 1])) start -= 1;
    if (start < caret && start > 0) {
      event.preventDefault();
      editPhone('', start - 1, caret);
    }
    return;
  }
  if (event.inputType === 'deleteContentForward') {
    if (prefix && caret < prefix) {
      if (numberFollows) {
        event.preventDefault();
        phone.setSelectionRange(prefix, prefix);
      }
      return;
    }
    let end = caret;
    while (end < value.length && /\D/.test(value[end])) end += 1;
    if (end > caret && end < value.length) {
      event.preventDefault();
      editPhone('', caret, end + 1);
    }
    return;
  }

  if (!prefix || caret >= prefix || !event.data) return;
  // The caret is inside "+7 ". With nothing after the prefix, what is typed or pasted starts the number
  // afresh: a plus begins a number of another country, digits get their +7 back from the mask.
  if (!numberFollows) {
    event.preventDefault();
    editPhone(event.data, 0, value.length);
    return;
  }
  // With a number there, digits would land in the country code, so they go right after it.
  if (/\d/.test(event.data)) {
    event.preventDefault();
    editPhone(event.data.replace(/\D/g, ''), prefix, prefix);
  }
});

phone.addEventListener('focus', () => {
  if (!phone.value) phone.value = '+7 ';
});

phone.addEventListener('blur', () => {
  if (/^\+7?\s*$/.test(phone.value)) phone.value = '';
});
