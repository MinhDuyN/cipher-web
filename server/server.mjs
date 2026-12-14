import { createServer } from 'node:http';
import { readFileSync, readdirSync, createReadStream, statSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { join, resolve, extname, sep } from 'node:path';
import { actions, newState, view, GameError } from './engine.mjs';

const dir = import.meta.dirname;
const cases = new Map(readdirSync(join(dir, 'cases')).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(readFileSync(join(dir, 'cases', f), 'utf8'))).map(c => [c.id, c]));
const db = new DatabaseSync(process.env.DB_PATH ?? join(dir, 'game.db'));
db.exec('CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, case_id TEXT, state TEXT, updated_at TEXT)');
const get = db.prepare('SELECT case_id, state FROM sessions WHERE id = ?');
const put = db.prepare("INSERT OR REPLACE INTO sessions VALUES (?, ?, ?, datetime('now'))");

const released = c => !c.releaseAt || Date.parse(c.releaseAt) <= Date.now();
const files = join(dir, 'files');
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4' };
const send = (res, code, data) => res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(data));

async function body(req) {
  let raw = '';
  for await (const chunk of req) if ((raw += chunk).length > 50000) throw new GameError('Dữ liệu quá lớn');
  try { return JSON.parse(raw || '{}') ?? {}; } catch { throw new GameError('JSON không hợp lệ'); }
}

createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://x').pathname;
    const [root, a, id, action] = path.split('/').slice(1);

    if (root === 'files') {
      const file = resolve(files, '.' + decodeURIComponent(path.slice(6)));
      if (!file.startsWith(files + sep) || !statSync(file, { throwIfNoEntry: false })?.isFile()) return send(res, 404, { error: 'Không có file' });
      res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
      return createReadStream(file).pipe(res);
    }
    if (root === 'api' && a === 'cases' && req.method === 'GET')
      return send(res, 200, [...cases.values()].map(c => ({ id: c.id, code: c.code, title: c.title, place: c.place,
        cover: c.cover, releaseAt: c.releaseAt ?? null, open: released(c) })));

    if (root === 'api' && a === 'sessions') {
      const input = req.method === 'POST' ? await body(req) : {};
      if (!id && req.method === 'POST') {
        const c = cases.get(input.caseId);
        if (!c || !released(c)) return send(res, 404, { error: 'Hồ sơ chưa mở' });
        const sid = randomUUID(), state = newState(c);
        put.run(sid, c.id, JSON.stringify(state));
        return send(res, 201, { sessionId: sid, ...view(c, state) });
      }
      const row = id && get.get(id);
      const c = row && cases.get(row.case_id);
      if (!c) return send(res, 404, { error: 'Không tìm thấy phiên chơi' });
      const state = JSON.parse(row.state);
      let result;
      if (req.method === 'POST') {
        if (!Object.hasOwn(actions, action)) return send(res, 404, { error: 'Sai đường dẫn' });
        result = actions[action](c, state, input);
        put.run(id, c.id, JSON.stringify(state));
      }
      return send(res, 200, { sessionId: id, ...view(c, state), result });
    }
    send(res, 404, { error: 'Sai đường dẫn' });
  } catch (e) {
    if (!(e instanceof GameError)) console.error(e);
    send(res, e instanceof GameError ? 400 : 500, { error: e instanceof GameError ? e.message : 'Lỗi máy chủ' });
  }
}).listen(process.env.PORT ?? 3001, () => console.log('API chạy ở cổng', process.env.PORT ?? 3001));
