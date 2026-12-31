import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createSaveTokens } from './saveToken.mjs';

const SECRET = 'khoa-kiem-thu-0123456789-0123456789-abcdef';
const CASE = 'case-005-may-cu';

const freePort = () => new Promise((ok, fail) => {
  const probe = createServer().on('error', fail).listen(0, '127.0.0.1', () => {
    const { port } = probe.address();
    probe.close(() => ok(port));
  });
});

/** Mỗi lần gọi là một máy chủ mới với dữ liệu trống, như sau khi Cloud Run tắt máy. */
async function startServer(directory, secret) {
  const port = await freePort();
  const child = spawn(process.execPath, [join(import.meta.dirname, 'server.mjs')], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', DB_PATH: join(directory, `${port}.db`), ASSET_SIGNING_SECRET: secret },
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  await new Promise((ok, fail) => {
    child.stdout.on('data', chunk => String(chunk).includes('API chạy') && ok());
    child.on('exit', () => fail(new Error('Máy chủ không chạy')));
  });
  const base = `http://127.0.0.1:${port}`;
  return {
    base,
    call: async (path, body) => {
      const res = await fetch(`${base}/api/sessions${path}`, body && {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
      });
      return { status: res.status, data: await res.json() };
    },
    stop: () => new Promise(ok => { child.once('exit', ok); child.kill(); }),
  };
}

test('bản lưu bị sửa, sai khóa hoặc rác thì không mở được', () => {
  const tokens = createSaveTokens(SECRET);
  const session = { id: 'a', caseId: 'b', state: { score: 900 } };
  const save = tokens.seal(session);
  assert.deepEqual(tokens.open(save), session);
  assert.equal(Buffer.from(save, 'base64url').includes('score'), false);
  const bytes = Buffer.from(save, 'base64url');
  bytes[bytes.length - 1] ^= 1;
  assert.equal(tokens.open(bytes.toString('base64url')), null);
  assert.equal(createSaveTokens(`${SECRET}-khac`).open(save), null);
  for (const junk of [undefined, null, 5, '', 'abc', 'x'.repeat(200)]) assert.equal(tokens.open(junk), null);
  for (const weak of [undefined, '', 'ngan', 'replace-with-a-long-random-secret']) assert.equal(createSaveTokens(weak), null);
});

test('máy chủ mất dữ liệu: gửi lại bản lưu thì ván và ảnh còn nguyên', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'cipher-save-'));
  const servers = [];
  const start = async secret => { const s = await startServer(directory, secret); servers.push(s); return s; };
  try {
    const [old, fresh] = await Promise.all([start(SECRET), start(SECRET)]);
    const { data: begun } = await old.call('', { caseId: CASE });
    const id = begun.sessionId;
    for (const f of begun.folders.filter(f => f.sealed > 0 && !f.requiresPassword)) await old.call(`/${id}/open`, { folderId: f.id });
    const { data: before } = await old.call(`/${id}/board`, { board: { dau: 'moi' } });
    assert.ok(before.evidence.length > begun.evidence.length);
    assert.ok(before.save);

    const image = before.evidence.flatMap(e => e.assets).find(a => a.deliveryType === 'private_signed').deliveryUrl;
    assert.equal((await fetch(fresh.base + image)).status, 200, 'ảnh đang xem vẫn mở được trước khi khôi phục');
    assert.equal((await fetch(fresh.base + image.replace(CASE, 'case-002-con-cua-me'))).status, 404);
    assert.equal((await fetch(fresh.base + image.replace(/token=\w+/, `token=${'0'.repeat(64)}`))).status, 404);

    assert.equal((await fresh.call(`/${id}`)).status, 404);
    assert.equal((await fresh.call(`/${id}/restore`, { save: 'hỏng' })).status, 400);
    assert.equal((await fresh.call('/phien-khac/restore', { save: before.save })).status, 400);
    assert.equal((await fresh.call(`/${id}/restore`, { save: before.save })).status, 200);
    const { data: after } = await fresh.call(`/${id}`);
    const seen = v => [v.score, v.board, v.task, v.evidence.map(e => e.id), v.stats];
    assert.deepEqual(seen(after), seen(before));

    // Máy chủ còn ván thì bản lưu cũ không được đè lên ván mới hơn.
    assert.equal((await fresh.call(`/${id}/restore`, { save: begun.save })).data.evidence.length, before.evidence.length);
  } finally {
    await Promise.all(servers.map(s => s.stop()));
    rmSync(directory, { recursive: true, force: true, maxRetries: 5 });
  }
});
