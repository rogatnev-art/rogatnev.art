// Contacts and service settings shared by the header, footer, dialogs and scripts.
const siteConfig = {
  email: 'artrogatnev@mail.ru',
  phone: '+79219610400',
  phoneLabel: '+7 921 961-04-00',
  // The request form posts here; send.php lies next to the pages and mails the request.
  // Empty: the form opens the visitor's mail app with a ready letter instead.
  formEndpoint: 'send.php',
  // Mailbox that receives requests; keep it the same as REQUESTS_MAILBOX in send.php.
  formEmail: 'artrogatnev@mail.ru',
  // Yandex Metrika counter; it starts only after the visitor accepts cookies.
  metrika: 75245665,
};
