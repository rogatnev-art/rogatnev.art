// Contacts and service settings shared by the header, footer, dialogs and scripts.
const siteConfig = {
  email: 'artrogatnev@mail.ru',
  // The phone number is kept in pieces, and the pages show it only through scripts, so that programs
  // collecting numbers for spam calls do not find it. To change it, replace the digits inside the quotes.
  phoneParts: ['+7', '921', '961', '04', '00'],
  get phone() { return this.phoneParts.join(''); },
  get phoneLabel() {
    const [country, code, first, second, third] = this.phoneParts;
    return `${country} ${code} ${first}-${second}-${third}`;
  },
  // The request form posts here; send.php lies next to the pages and mails the request.
  // Empty: the form opens the visitor's mail app with a ready letter instead.
  formEndpoint: 'send.php',
  // Mailbox that receives requests; keep it the same as REQUESTS_MAILBOX in send.php.
  formEmail: 'artrogatnev@mail.ru',
  // Yandex Metrika counter; it starts only after the visitor accepts cookies.
  metrika: 75245665,
};
