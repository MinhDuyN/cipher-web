import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

// Cổng vào khi chia sẻ game ra internet. Không có link mời thì không tải được gì,
// kể cả giao diện. Giới hạn tính theo từng người chơi (mã trong cookie), không theo IP,
// vì sau tunnel mọi yêu cầu đều đến từ 127.0.0.1.
const COOKIE = 'cipher_invite';
const COOKIE_DAYS = 30;
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const LIMITS = {
  request: { max: 600, windowMs: MINUTE },
  session: { max: 20, windowMs: HOUR },
  unlock: { max: 10, windowMs: MINUTE },
  answer: { max: 20, windowMs: MINUTE },
};
// Tính chung cho cả link, để không ai xin cookie mới liên tục nhằm né giới hạn ở trên.
const REDEEM_LIMIT = { max: 60, windowMs: HOUR };

const HEADERS = {
  'cache-control': 'no-store',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
  'x-robots-tag': 'noindex, nofollow',
};

const sameText = (a, b) => {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
};

function createLimiter(now) {
  const windows = new Map();
  let sweepAt = 0;
  return (key, { max, windowMs }) => {
    const time = now();
    if (time >= sweepAt) {
      for (const [name, entry] of windows) if (entry.resetAt <= time) windows.delete(name);
      sweepAt = time + MINUTE;
    }
    let entry = windows.get(key);
    if (!entry || entry.resetAt <= time) windows.set(key, entry = { count: 0, resetAt: time + windowMs });
    return ++entry.count <= max;
  };
}

const actionLimit = (method, path) => {
  const [root, resource, id, action] = path.split('/').slice(1);
  if (method !== 'POST' || root !== 'api' || resource !== 'sessions') return null;
  if (!id) return 'session';
  if (action === 'unlock') return 'unlock';
  return ['answer', 'submit', 'hint'].includes(action) ? 'answer' : null;
};

/** Trả về hàm (req, res, path) => true nếu yêu cầu đã bị chặn hoặc xử lý xong. */
export function createShareGuard(inviteKey, now = Date.now) {
  if (typeof inviteKey !== 'string' || inviteKey.length < 32) throw new Error('Khóa link mời quá ngắn');
  const allow = createLimiter(now);
  const sign = visitor => createHmac('sha256', inviteKey).update(`visitor:${visitor}`).digest('hex');

  const visitorOf = req => {
    const match = /(?:^|;\s*)cipher_invite=([a-f0-9]{32}\.\d{13})\.([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie ?? '');
    if (!match || !sameText(match[2], sign(match[1]))) return null;
    return Number(match[1].split('.')[1]) > now() ? match[1] : null;
  };
  const deny = (res, code, message, asJson) => {
    res.writeHead(code, {
      ...HEADERS,
      'content-type': `${asJson ? 'application/json' : 'text/plain'}; charset=utf-8`,
      ...(code === 429 ? { 'retry-after': '60' } : {}),
    }).end(asJson ? JSON.stringify({ error: message }) : message);
    return true;
  };

  return (req, res, path) => {
    const isApi = path.startsWith('/api/');
    const visitor = visitorOf(req);

    if (path.startsWith('/moi/')) {
      if (req.method !== 'GET' || !sameText(path.slice('/moi/'.length), inviteKey))
        return deny(res, 403, 'Link mời không đúng hoặc đã được đổi.', false);
      const headers = { ...HEADERS, location: '/' };
      if (!visitor) {
        if (!allow('redeem', REDEEM_LIMIT))
          return deny(res, 429, 'Đang có quá nhiều người vào. Bạn thử lại sau ít phút.', false);
        const id = `${randomBytes(16).toString('hex')}.${now() + COOKIE_DAYS * 24 * HOUR}`;
        headers['set-cookie'] = `${COOKIE}=${id}.${sign(id)}; Path=/; Max-Age=${COOKIE_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
      }
      res.writeHead(302, headers).end();
      return true;
    }

    if (!visitor) return deny(res, 403, 'Bạn cần mở game bằng link mời.', isApi);
    const action = actionLimit(req.method, path);
    if (!allow(`request:${visitor}`, LIMITS.request) || (action && !allow(`${action}:${visitor}`, LIMITS[action])))
      return deny(res, 429, 'Bạn thao tác quá nhanh. Chờ một chút rồi thử lại.', isApi);
    res.setHeader('x-robots-tag', 'noindex, nofollow');
    return false;
  };
}
