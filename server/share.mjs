// Chạy game ở chế độ chia sẻ cho bạn bè: `pnpm run share`.
// File này tự chạy lại chính nó với --permission: game chỉ đọc được server/, content/, dist/, public/
// và chỉ ghi được vào server/share/. Nó không đọc được file khác trên máy, không chạy được chương trình khác.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join, resolve } from 'node:path';
import { createServer } from 'node:net';

// Mượn hệ điều hành cấp cho một cổng trống rồi trả lại ngay, để game nghe trên đó.
const freePort = () => new Promise((ok, fail) => {
  const probe = createServer();
  probe.on('error', fail);
  probe.listen(0, '127.0.0.1', () => {
    const { port } = probe.address();
    probe.close(() => ok(port));
  });
});

// Vụ án bạn bè được thấy. Vụ chưa đủ ảnh thì để ngoài danh sách này.
const SHARED_CASES = ['case-001-dem-mua-ben-co-chin', 'case-002-con-cua-me', 'case-003-vang-mot'];
//const SHARED_CASES = ['case-001-dem-mua-ben-co-chin'];

const directory = join(import.meta.dirname, 'share');

if (process.permission) await startGame();
else startIsolated();

function startIsolated() {
  // Thư mục phải có sẵn thì Node mới cấp quyền ghi cho cả thư mục.
  mkdirSync(directory, { recursive: true });
  const root = resolve(import.meta.dirname, '..');
  const child = spawn(process.execPath, [
    '--permission',
    ...['server', 'content', 'dist', 'public'].map(name => `--allow-fs-read=${join(root, name)}`),
    `--allow-fs-write=${directory}`,
    import.meta.filename,
  ], { stdio: 'inherit' });
  child.on('exit', code => process.exit(code ?? 1));
}

async function startGame() {
  const secret = name => {
    const file = join(directory, name);
    if (!existsSync(file)) writeFileSync(file, randomBytes(24).toString('hex'));
    return readFileSync(file, 'utf8').trim();
  };

  process.env.HOST = '127.0.0.1';
  // SHARE_PORT: một số cố định, hoặc "auto" để tự tìm một cổng trống trên máy này.
  // Cổng chỉ mở ở 127.0.0.1 nên không hiện ra mạng; đổi số chỉ để khỏi trùng phần mềm khác.
  const wanted = process.env.SHARE_PORT ?? '3100';
  process.env.PORT = String(wanted === 'auto' ? await freePort() : wanted);
  process.env.DB_PATH = join(directory, 'game.db');
  process.env.ASSET_SIGNING_SECRET = secret('asset.key');
  process.env.SHARE_INVITE_KEY = secret('invite.key');
  process.env.SHARE_CASES = SHARED_CASES.join(',');
  await import('./server.mjs');
  console.log(`Game đang nghe ở cổng ${process.env.PORT}. Trỏ tunnel (ngrok/Tailscale) vào cổng này.`);
  console.log(`Phần cuối của link mời: /moi/${process.env.SHARE_INVITE_KEY}`);
  console.log('Muốn đổi link mời: tắt game, xóa server/share/invite.key rồi chạy lại.');
}
