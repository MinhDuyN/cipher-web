import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream';
import { fileEtag, matchesEtag } from './assets.mjs';

// Phục vụ bản build trong dist/ cùng cổng với API. Chỉ đọc trong dist/,
// nên file case, spec và code server không bao giờ ra tới trình duyệt.
const WEB_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
};

const SECURITY_HEADERS = {
  'content-security-policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "style-src-attr 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: https:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
};

const fileStat = path => {
  const stat = statSync(path, { throwIfNoEntry: false });
  return stat?.isFile() ? stat : null;
};

/** Trả về file cần gửi, hoặc null nếu không có (chưa build, sai đường dẫn). */
export function resolveWebFile(distDirectory, pathname) {
  const dist = resolve(distDirectory);
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (decoded.includes('\0')) return null;
  const target = resolve(dist, `.${decoded.replace(/\\/g, '/')}`);
  if (target !== dist && !target.startsWith(dist + sep)) return null;
  if (target !== dist && fileStat(target)) return target;
  // Đường dẫn của React Router (/cases/...) không có đuôi file thì trả index.html.
  if (extname(target)) return null;
  const index = resolve(dist, 'index.html');
  return fileStat(index) ? index : null;
}

const cacheControlFor = pathname => {
  if (pathname.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (pathname.startsWith('/audio/')) return 'private, max-age=86400';
  return 'no-cache';
};

export function serveWebApp(req, res, distDirectory, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  const file = resolveWebFile(distDirectory, pathname);
  if (!file) return false;
  const stat = fileStat(file);
  const etag = fileEtag(stat);
  const headers = { ...SECURITY_HEADERS, etag, 'cache-control': cacheControlFor(pathname) };
  if (matchesEtag(req.headers['if-none-match'], etag)) {
    res.writeHead(304, headers).end();
    return true;
  }
  res.writeHead(200, {
    ...headers,
    'content-type': WEB_MIME[extname(file).toLowerCase()] ?? 'application/octet-stream',
    'content-length': String(stat.size),
  });
  if (req.method === 'HEAD') res.end();
  else pipeline(createReadStream(file), res, () => {});
  return true;
}
