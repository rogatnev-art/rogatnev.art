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
let requestSending = false;

function updateContactField() {
  const byEmail = form.elements.namedItem('contact-method').value === 'email';
  email.disabled = !byEmail;
  phone.disabled = byEmail;
  email.parentElement.hidden = !byEmail;
  phone.parentElement.hidden = byEmail;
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
    phone.setCustomValidity('');
    updateContactField();
    intent.value = type;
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

function setRequestSending(sending) {
  requestSending = sending;
  form.setAttribute('aria-busy', String(sending));
  requestSubmit.disabled = sending;
  requestClose.disabled = sending;
  if (sending) {
    requestSubmit.textContent = 'Отправляем…';
    status.textContent = 'Отправляем заявку…';
  }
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
    reportRequestGoal();
    showRequestResult('sent', data.email
      ? `Мы получили заявку и ответим на адрес ${data.email}.`
      : `Мы получили заявку и ответим по телефону ${data.phone}.`);
    return;
  }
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
});

form.addEventListener('change', event => {
  if (event.target.name === 'contact-method') updateContactField();
});

form.addEventListener('input', event => {
  if (event.target === phone) phone.setCustomValidity('');
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (requestSending) return;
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
