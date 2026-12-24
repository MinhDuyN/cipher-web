import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const root = import.meta.dirname;
// Chỉ những thư mục này được Vite dev gửi ra trình duyệt. Mọi thứ khác trong project
// (server/cases, content, docs…) có đáp án nên bị chặn, kể cả qua /@fs/, ?raw, ?url.
const BROWSER_DIRECTORIES = ['src', 'node_modules'];

function isPrivateProjectFile(url: string): boolean {
  let pathname: string;
  try {
    pathname = decodeURIComponent(url.split(/[?#]/, 1)[0]).replace(/\\/g, '/');
  } catch {
    return true;
  }
  const target = pathname.startsWith('/@fs/')
    ? resolve(pathname.slice('/@fs/'.length).replace(/^(?![A-Za-z]:)/, '/'))
    : resolve(root, `./${pathname}`);
  const segments = relative(root, target).split(sep);
  if (segments[0] === '' || relative(root, target) === 'index.html') return false;
  if (BROWSER_DIRECTORIES.includes(segments[0])) return false;
  return existsSync(target);
}

const blockPrivateFiles = (): Plugin => ({
  name: 'cipher-block-private-files',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (!isPrivateProjectFile(req.url ?? '/')) return next();
      res.statusCode = 404;
      res.end('Not found');
    });
  },
});

export default defineConfig({
  plugins: [blockPrivateFiles(), react(), tailwindcss()],
  resolve: { alias: { '@': '/src' } },
  build: {
    // CSP chỉ cho font từ 'self'. Font nhỏ hơn 4 KB mà nhúng thành data: sẽ bị trình duyệt chặn.
    assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
  },
  server: {
    fs: { allow: [...BROWSER_DIRECTORIES, 'index.html'].map((name) => resolve(root, name)) },
    proxy: {
      '/api': 'http://localhost:3001',
      '/files': 'http://localhost:3001',
    },
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    },
  },
});
