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
const publicCase = c => ({
  id: c.id, slug: c.id, code: c.public?.code ?? c.code, title: c.public?.title ?? c.title,
  subtitle: c.public?.subtitle ?? '', version: c.public?.version ?? '1.0', status: c.public?.status ?? 'available',
  difficulty: c.public?.difficulty ?? 'standard', locationLabel: c.public?.locationLabel ?? c.place,
  eraLabel: c.public?.eraLabel ?? 'Điều tra tài liệu thực tế', teaser: c.public?.teaser ?? '',
  coverCaption: c.public?.coverCaption ?? '', coverAssetHint: c.public?.coverAssetHint ?? '', coverAssetUrl: c.cover,
  featured: Boolean(c.public?.featured), tags: c.public?.tags ?? [], metrics: {
    characterCount: c.people?.length ?? 0, missionCount: c.stages?.length ?? 0,
    evidenceCount: c.evidence?.length ?? 0, estimatedDuration: c.public?.estimatedDuration ?? '30–45 phút',
  }, publicBriefing: c.public?.publicBriefing ?? [], investigationScope: c.public?.investigationScope ?? [],
  publicCharacters: c.public?.publicCharacters ?? [], playModesNotice: c.public?.playModesNotice ?? {
    supportedNow: 'Chơi ngay', guestNote: 'Không cần đăng ký.', accountNote: 'Tiến trình theo phiên chơi.',
  }, canonNotice: c.public?.canonNotice,
});
const hydrateEvidence = e => {
  const source = e.data?.source;
  if (!source) return e;
  try {
    const file = resolve(dir, '..', source);
    return { ...e, templateData: JSON.parse(readFileSync(file, 'utf8')) };
  } catch { return e; }
};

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
    if (root === 'api' && a === 'cases' && !id && req.method === 'GET')
      return send(res, 200, [...cases.values()].filter(released).map(publicCase));
    if (root === 'api' && a === 'cases' && id && req.method === 'GET') {
      const c = cases.get(id);
      return c && released(c) ? send(res, 200, publicCase(c)) : send(res, 404, { error: 'Hồ sơ chưa mở' });
    }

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
      const playerView = view(c, state);
      playerView.evidence = playerView.evidence.map(hydrateEvidence);
      return send(res, 200, { sessionId: id, ...playerView, result });
    }
    send(res, 404, { error: 'Sai đường dẫn' });
  } catch (e) {
    if (!(e instanceof GameError)) console.error(e);
    send(res, e instanceof GameError ? 400 : 500, { error: e instanceof GameError ? e.message : 'Lỗi máy chủ' });
  }
}).listen(process.env.PORT ?? 3001, () => console.log('API chạy ở cổng', process.env.PORT ?? 3001));
