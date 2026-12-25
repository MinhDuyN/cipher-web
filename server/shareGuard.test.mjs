import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createShareGuard } from './shareGuard.mjs';

const KEY = 'a'.repeat(48);
function setup() {
  let time = Date.UTC(2026, 0, 1);
  const guard = createShareGuard(KEY, () => time);
  const send = (path, { method = 'GET', cookie } = {}) => {
    const out = { headers: {} };
    const res = {
      setHeader: (name, value) => { out.headers[name] = value; },
      writeHead(status, headers) { out.status = status; Object.assign(out.headers, headers); return res; },
      end(text) { out.body = text; },
    };
    out.blocked = guard({ method, headers: { cookie } }, res, path);
    return out;
  };
  const join = () => send(`/moi/${KEY}`).headers['set-cookie']?.split(';')[0];
  return { send, join, wait: ms => { time += ms; } };
}

test('không có link mời thì bị chặn mọi đường dẫn', () => {
  const { send } = setup();
  for (const path of ['/', '/assets/index.js', '/api/cases', '/files/x', '/moi/sai', '/moi/'])
    assert.equal(send(path).status, 403, path);
  assert.match(send('/api/cases').body, /^\{"error"/);
});

test('bấm link mời là vào được, cookie giả hoặc hết hạn thì không', () => {
  const { send, join, wait } = setup();
  const entry = send(`/moi/${KEY}`);
  assert.equal(entry.status, 302);
  assert.equal(entry.headers.location, '/');
  assert.match(entry.headers['set-cookie'], /HttpOnly; Secure; SameSite=Lax/);
  assert.ok(!entry.headers['set-cookie'].includes(KEY));
  const cookie = join();
  assert.equal(send('/api/cases', { cookie }).blocked, false);
  assert.equal(send('/', { cookie: `khac=1; ${cookie}` }).blocked, false);
  const forged = cookie.slice(0, -1) + (cookie.endsWith('0') ? '1' : '0');
  assert.equal(send('/', { cookie: forged }).status, 403);
  wait(31 * 24 * 3600_000);
  assert.equal(send('/', { cookie }).status, 403);
});

test('dò mật khẩu bị chặn theo người chơi, đổi phiên chơi cũng không né được', () => {
  const { send, join, wait } = setup();
  const cookie = join(), other = join();
  const unlock = (n, who = cookie) => send(`/api/sessions/s${n}/unlock`, { method: 'POST', cookie: who });
  for (let n = 0; n < 10; n++) assert.equal(unlock(n).blocked, false);
  assert.equal(unlock(11).status, 429);
  assert.equal(unlock(12, other).blocked, false);
  assert.equal(send('/api/sessions/s1/board', { method: 'POST', cookie }).blocked, false);
  wait(60_000);
  assert.equal(unlock(13).blocked, false);
});

test('không xin được cookie mới vô hạn', () => {
  const { send, join } = setup();
  const cookie = join();
  for (let n = 1; n < 60; n++) join();
  assert.equal(send(`/moi/${KEY}`).status, 429);
  assert.equal(send(`/moi/${KEY}`, { cookie }).status, 302);
});
