<?php
// Request form handler for rogatnev.art.
// Accepts the form as JSON, mails the full request to the requests mailbox and a notice
// without personal data to the public mailbox. Requests are neither stored nor logged.

declare(strict_types=1);

// ---------- configuration ----------

// Receives the full request, contact included.
const REQUESTS_MAILBOX = 'artrogatnev@mail.ru';
// Receives only "a new request arrived", without any personal data.
const NOTICE_MAILBOX = 'inventspb@gmail.com';
// Sender of both letters: a mailbox on this hosting's domain with SPF and DKIM set up.
const MAIL_FROM = 'site@rogatnev.art';
const MAIL_FROM_NAME = 'Rogatnev Art';
const MAIL_SUBJECT = 'Новая заявка Rogatnev Art';
// Sites allowed to post the form.
const ALLOWED_ORIGINS = ['https://rogatnev.art', 'https://www.rogatnev.art'];
// At most RATE_LIMIT requests from one IP per RATE_WINDOW seconds.
// The site tells the visitor to retry in ten minutes; keep the text in request-form.js in step.
const RATE_LIMIT = 5;
const RATE_WINDOW = 600;
// Ceiling for all visitors together, so a distributed flood cannot fill the mailbox.
const TOTAL_LIMIT = 60;
const TOTAL_WINDOW = 3600;
const MAX_BODY_BYTES = 16384;
// Request types and their labels in the letter; keys match the form's <select>.
const INTENTS = [
    'purchase' => 'Готовая картина',
    'copy' => 'Картина на заказ',
    'fitting' => 'Примерка к интерьеру',
    'trade' => 'Дизайн-проект',
];

// ---------- helpers ----------

function respond(int $status, string $error = ''): never
{
    http_response_code($status);
    echo json_encode($error === '' ? ['ok' => true] : ['ok' => false, 'error' => $error]);
    exit;
}

// Returns the trimmed value, or null when it is not clean text within the limit.
// Single-line fields may not contain control characters at all: that rules out line breaks,
// which is what mail header injection needs.
function text_field(array $data, string $name, int $max, bool $multiline = false): ?string
{
    $value = $data[$name] ?? '';
    if (!is_string($value) || preg_match('//u', $value) !== 1) {
        return null;
    }
    $value = trim(str_replace(["\r\n", "\r"], "\n", $value));
    $control = $multiline ? '/[\x00-\x08\x0B-\x1F\x7F]/' : '/[\x00-\x1F\x7F]/';
    if (preg_match($control, $value) === 1 || preg_match_all('/./us', $value) > $max) {
        return null;
    }
    return $value;
}

// Keeps only hit times, in a file named by a salted hash: the IP address itself is never written.
// Fails open, so a broken temp directory cannot block real requests.
function rate_limited(string $key, int $limit, int $window): bool
{
    $dir = sys_get_temp_dir() . '/rogatnev-form-' . substr(hash('sha256', __FILE__), 0, 12);
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
        return false;
    }
    $saltFile = $dir . '/salt';
    if (!is_file($saltFile)) {
        @file_put_contents($saltFile, bin2hex(random_bytes(16)), LOCK_EX);
    }
    $salt = (string) @file_get_contents($saltFile);
    if ($salt === '') {
        return false;
    }
    $now = time();
    foreach (glob($dir . '/*.hits') ?: [] as $stale) {
        if ((int) @filemtime($stale) < $now - max(RATE_WINDOW, TOTAL_WINDOW)) {
            @unlink($stale);
        }
    }
    $handle = @fopen($dir . '/' . hash('sha256', $salt . $key) . '.hits', 'c+');
    if ($handle === false) {
        return false;
    }
    if (!flock($handle, LOCK_EX)) {
        fclose($handle);
        return false;
    }
    $hits = [];
    foreach (explode("\n", (string) stream_get_contents($handle)) as $time) {
        if ((int) $time > $now - $window) {
            $hits[] = (int) $time;
        }
    }
    $limited = count($hits) >= $limit;
    if (!$limited) {
        $hits[] = $now;
    }
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, implode("\n", $hits));
    flock($handle, LOCK_UN);
    fclose($handle);
    return $limited;
}

// RFC 2047 encoded words. One word holds at most 45 bytes of text: with the wrapper
// that is the 75-character limit. Longer text is split between characters and folded.
function encode_header(string $text): string
{
    if (preg_match('/^[\x20-\x7E]*\z/', $text) === 1) {
        return $text;
    }
    $words = [];
    $chunk = '';
    foreach (preg_split('//u', $text, -1, PREG_SPLIT_NO_EMPTY) ?: [] as $char) {
        if (strlen($chunk . $char) > 45) {
            $words[] = '=?UTF-8?B?' . base64_encode($chunk) . '?=';
            $chunk = '';
        }
        $chunk .= $char;
    }
    $words[] = '=?UTF-8?B?' . base64_encode($chunk) . '?=';
    return implode("\r\n ", $words);
}

function send_mail(string $to, string $body, string $replyTo = ''): bool
{
    $headers = [
        'From' => encode_header(MAIL_FROM_NAME) . ' <' . MAIL_FROM . '>',
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
    ];
    if ($replyTo !== '') {
        $headers['Reply-To'] = $replyTo;
    }
    try {
        return mail($to, encode_header(MAIL_SUBJECT), chunk_split(base64_encode($body)), $headers, '-f' . MAIL_FROM);
    } catch (Throwable $error) {
        return false;
    }
}

// ---------- request ----------

ini_set('display_errors', '0');
date_default_timezone_set('Europe/Moscow');
ignore_user_abort(true);
set_exception_handler(static function (Throwable $error): void {
    respond(500, 'server_error');
});

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Vary: Origin');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (!in_array($origin, ALLOWED_ORIGINS, true)) {
    respond(403, 'forbidden_origin');
}
header('Access-Control-Allow-Origin: ' . $origin);

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'OPTIONS') {
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Max-Age: 86400');
    http_response_code(204);
    exit;
}
if ($method !== 'POST') {
    header('Allow: POST, OPTIONS');
    respond(405, 'method_not_allowed');
}
if (stripos($_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? '', 'application/json') !== 0) {
    respond(415, 'unsupported_media_type');
}

$ip = $_SERVER['REMOTE_ADDR'] ?? '';
if (rate_limited('ip:' . $ip, RATE_LIMIT, RATE_WINDOW) || rate_limited('total', TOTAL_LIMIT, TOTAL_WINDOW)) {
    header('Retry-After: ' . RATE_WINDOW);
    respond(429, 'rate_limited');
}

$raw = file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1);
if ($raw === false || strlen($raw) > MAX_BODY_BYTES) {
    respond(413, 'too_large');
}
$data = json_decode($raw, true, 4);
if (!is_array($data)) {
    respond(400, 'invalid_json');
}

// Honeypot: people never see this field. Answer as if all went well and send nothing.
if (($data['extra'] ?? '') !== '') {
    respond(200);
}
if (($data['consent'] ?? false) !== true) {
    respond(422, 'consent_required');
}

$intent = text_field($data, 'intent', 20);
$intentLabel = text_field($data, 'intentLabel', 100);
$work = text_field($data, 'work', 200);
$contactMethod = text_field($data, 'contactMethod', 10);
$notes = text_field($data, 'notes', 2000, true);
$page = text_field($data, 'page', 300);
if ($intent === null || $intentLabel === null || $work === null || $contactMethod === null || $notes === null || $page === null) {
    respond(422, 'invalid_field');
}
if (!array_key_exists($intent, INTENTS)) {
    respond(422, 'invalid_intent');
}

$replyTo = '';
if ($contactMethod === 'phone') {
    $phone = text_field($data, 'phone', 32);
    $digits = strlen((string) preg_replace('/\D/', '', (string) $phone));
    if ($phone === null || preg_match('/^\+?[\d ().-]+\z/', $phone) !== 1 || $digits < 7 || $digits > 15) {
        respond(422, 'invalid_phone');
    }
    $contact = 'Телефон: ' . $phone;
} elseif ($contactMethod === 'email') {
    $email = text_field($data, 'email', 254);
    if ($email === null || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
        respond(422, 'invalid_email');
    }
    $contact = 'Email: ' . $email;
    $replyTo = $email;
} else {
    respond(422, 'invalid_contact');
}

// The label comes from INTENTS, not from the client's intentLabel.
$lines = ['Тип запроса: ' . INTENTS[$intent]];
if ($work !== '') {
    $lines[] = 'Картина: ' . $work;
}
$lines[] = $contact;
if ($notes !== '') {
    $lines[] = 'Комментарий: ' . $notes;
}
if (str_starts_with($page, $origin . '/')) {
    $lines[] = 'Страница: ' . $page;
}
// The operator has to be able to show that consent was given, so the letter records it.
$lines[] = 'Согласие на обработку персональных данных: дано ' . date('d.m.Y H:i') . ' (МСК)';
$letter = str_replace("\n", "\r\n", implode("\n", $lines));

if (!send_mail(REQUESTS_MAILBOX, $letter, $replyTo)) {
    error_log('rogatnev.art form: the request letter was not accepted for delivery');
    respond(500, 'send_failed');
}
// The request itself is delivered; a lost notice must not make the visitor send it twice.
if (!send_mail(NOTICE_MAILBOX, 'Поступила новая заявка.')) {
    error_log('rogatnev.art form: the notice letter was not accepted for delivery');
}
respond(200);
