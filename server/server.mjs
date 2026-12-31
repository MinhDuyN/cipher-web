import { createServer } from 'node:http';
import { existsSync, readFileSync, createReadStream, statSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { join, resolve, extname, sep } from 'node:path';
import { pipeline } from 'node:stream';
import { actions, newState, view, GameError } from './engine.mjs';
import { isCaseAvailable, isCasePaused, loadCases } from './caseRegistry.mjs';
import { serveWebApp } from './webApp.mjs';
import { createShareGuard } from './shareGuard.mjs';
import { createSaveTokens } from './saveToken.mjs';
import {
  assetExpiresAt,
  fileEtag,
  getCaseAssetsForCode,
  getCaseMediaAssetsForCode,
  getPublicCaseAsset,
  isEvidenceAssetUnlocked,
  matchesEtag,
  normalizeAssetCode,
} from './assets.mjs';

const dir = import.meta.dirname;
const envFile = resolve(dir, '..', '.env');
// Chế độ chia sẻ chạy cách ly, không được đọc .env và tự có khóa riêng.
if (!process.permission && existsSync(envFile)) process.loadEnvFile(envFile);

const casesDirectory = join(dir, 'cases');
const db = new DatabaseSync(process.env.DB_PATH ?? join(dir, 'game.db'));
db.exec('CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, case_id TEXT, state TEXT, updated_at TEXT)');
const get = db.prepare('SELECT case_id, state FROM sessions WHERE id = ?');
const put = db.prepare("INSERT OR REPLACE INTO sessions VALUES (?, ?, ?, datetime('now'))");

// Chế độ chia sẻ (server/share.mjs): chỉ vào bằng link mời, chỉ thấy các vụ được chọn.
const shareGuard = process.env.SHARE_INVITE_KEY ? createShareGuard(process.env.SHARE_INVITE_KEY) : null;
const sharedCases = process.env.SHARE_CASES?.split(',');
const released = c => isCaseAvailable(c) && (!sharedCases || sharedCases.includes(c.id));
const PAUSED_MESSAGE = 'Vụ án này đang tạm ngưng. Ván đang chơi vẫn được giữ, bạn quay lại sau nhé.';
const files = join(dir, 'files');
const content = resolve(dir, '..', 'content');
const webApp = resolve(dir, '..', 'dist');
const configuredAssetSigningSecret = process.env.ASSET_SIGNING_SECRET?.trim();
if (!configuredAssetSigningSecret) {
  console.warn('[security] ASSET_SIGNING_SECRET is unset; using a random secret. Signed asset URLs will become invalid after restart.');
}
const assetSigningSecret = configuredAssetSigningSecret || randomBytes(32).toString('hex');
const saveTokens = createSaveTokens(configuredAssetSigningSecret);
if (!saveTokens) console.warn('[save] Chưa đặt ASSET_SIGNING_SECRET cố định (từ 32 ký tự): máy chủ mất dữ liệu thì ván đang chơi mất theo.');
const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};
const send = (res, code, data) => res.writeHead(code, {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
}).end(JSON.stringify(data));
const publicAssetRef = (asset, category, altText) => ({
  assetId: asset.assetId,
  category,
  deliveryType: 'public_static',
  deliveryUrl: `/api/assets/public/${asset.caseId}/${asset.assetId}`,
  expiresAt: null,
  altText,
});
const detectiveAssetRef = (caseId, altText) => ({
  assetId: 'detective-portrait', category: 'character', deliveryType: 'public_static',
  deliveryUrl: `/api/assets/public/${caseId}/detective-portrait`, expiresAt: null, altText,
});
const privateAssetRef = (asset, sessionId, category, altText) => {
  const expires = assetExpiresAt();
  const token = signAsset(sessionId, asset.caseId, asset.assetId, expires);
  return {
    assetId: asset.assetId,
    category,
    deliveryType: 'private_signed',
    deliveryUrl: `/api/sessions/${sessionId}/assets/${asset.assetId}?case=${asset.caseId}&expires=${expires}&token=${token}`,
    expiresAt: new Date(expires).toISOString(),
    altText,
  };
};
const publicCase = c => {
  const coverAsset = getCaseAssetsForCode(content, c.id, 'cover')[0];
  const coverRef = coverAsset ? publicAssetRef(coverAsset, 'ui', c.public?.coverCaption ?? c.title) : undefined;
  const publicCharacters = (c.public?.publicCharacters ?? []).map(character => {
    const portrait = getCaseAssetsForCode(content, c.id, character.code)[0];
    const portraitRef = portrait
      ? publicAssetRef(portrait, 'character', character.assetNote ?? character.displayName)
      : character.publicRole === 'Cán bộ điều tra'
        ? detectiveAssetRef(c.id, character.assetNote ?? character.displayName)
        : null;
    return {
      ...character,
      portraitAssetId: portrait?.assetId ?? null,
      portraitAsset: portraitRef,
      portraitAssetUrl: portraitRef?.deliveryUrl ?? character.portraitAssetUrl ?? null,
    };
  });
  return {
    id: c.id, slug: c.id, code: c.public?.code ?? c.code, title: c.public?.title ?? c.title,
    subtitle: c.public?.subtitle ?? '', version: c.public?.version ?? '1.0', status: c.public?.status ?? 'available',
    difficulty: c.public?.difficulty ?? 'standard', locationLabel: c.public?.locationLabel ?? c.place,
    eraLabel: c.public?.eraLabel ?? 'Điều tra tài liệu thực tế', teaser: c.public?.teaser ?? '',
    coverCaption: c.public?.coverCaption ?? '', coverAssetHint: c.public?.coverAssetHint ?? '',
    coverAssetId: coverAsset?.assetId ?? null,
    coverAsset: coverRef,
    coverAssetUrl: coverRef?.deliveryUrl,
    featured: Boolean(c.public?.featured), tags: c.public?.tags ?? [], metrics: {
      characterCount: c.people?.length ?? 0, missionCount: c.stages?.length ?? 0,
      evidenceCount: c.evidence?.filter(e => !e.epilogue).length ?? 0, estimatedDuration: c.public?.estimatedDuration ?? '30–45 phút',
    }, publicBriefing: c.public?.publicBriefing ?? [], investigationScope: c.public?.investigationScope ?? [],
    publicCharacters, playModesNotice: c.public?.playModesNotice ?? {
      supportedNow: 'Chơi ngay', guestNote: 'Không cần đăng ký.', accountNote: 'Tiến trình theo phiên chơi.',
    }, canonNotice: c.public?.canonNotice, contentNotice: c.public?.contentNotice,
  };
};
const hydrateEvidence = (e, c, sessionId) => {
  const source = e.data?.source;
  let templateData;
  if (source) {
    try {
      templateData = JSON.parse(readFileSync(resolve(content, '..', source), 'utf8'));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  const attachments = [];
  const collectAttachments = value => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) return value.forEach(collectAttachments);
    if (typeof value.attachmentEvidenceId === 'string') attachments.push(value);
    Object.values(value).forEach(collectAttachments);
  };
  collectAttachments(templateData);
  const imageAssets = getCaseAssetsForCode(content, c.id, e.code);
  const mediaAssets = getCaseMediaAssetsForCode(content, c.id, e.code);
  // Có attachmentIndex thì chỉ lấy đúng tấm đó, nên thứ tự ảnh khớp thứ tự tin nhắn.
  const attachmentAssets = attachments.flatMap(({ attachmentEvidenceId, attachmentIndex }) => {
    const linkedEvidence = c.evidence.find(item => item.id === attachmentEvidenceId);
    const linked = linkedEvidence ? getCaseAssetsForCode(content, c.id, linkedEvidence.code) : [];
    return attachmentIndex === undefined ? linked : linked.slice(attachmentIndex, attachmentIndex + 1);
  });
  const caseAssets = [...imageAssets, ...mediaAssets];
  const imageCategory = e.type === 'character' ? 'character' : e.type === 'photo' || e.type === 'camera' ? 'scene' : 'evidence';
  const person = e.type === 'character'
    ? c.people.find(person => normalizeAssetCode(person.id) === normalizeAssetCode(e.code))
    : null;
  const isPublicCharacter = e.type === 'character' &&
    c.public?.publicCharacters?.some(character =>
      normalizeAssetCode(character.code) === normalizeAssetCode(e.code),
    );
  const assets = caseAssets.map((asset, index) => {
    const assetCategory = asset.mediaKind === 'audio' ? 'audio' : imageCategory;
    return isPublicCharacter
      ? publicAssetRef(asset, assetCategory, `${e.title}${assetsLabel(index, caseAssets.length)}`)
      : privateAssetRef(asset, sessionId, assetCategory, `${e.title}${assetsLabel(index, caseAssets.length)}`);
  });
  attachmentAssets.forEach((asset, index) => {
    assets.push(privateAssetRef(asset, sessionId, 'scene', `${e.title} · ảnh đính kèm ${index + 1}`));
  });
  // Chỉ kèm ảnh khi đường dẫn công khai của ảnh đó thật sự mở được.
  if (person?.role === 'Cán bộ điều tra' && assets.length === 0 &&
      c.public?.publicCharacters?.some(character => character.publicRole === 'Cán bộ điều tra')) {
    assets.push(detectiveAssetRef(c.id, e.title));
  }
  return {
    ...e,
    assets,
    ...(person ? { isVictim: Boolean(person.victim) } : {}),
    ...(templateData ? { templateData } : {}),
  };
};
const assetsLabel = (index, count) => count > 1 ? ` · ảnh ${index + 1}` : '';
// Ảnh kết chỉ gửi khi đã phá án, qua đường dẫn ký theo phiên như ảnh chứng cứ.
const caseUiAssets = (c, state, sessionId) => ({
  cover: getCaseAssetsForCode(content, c.id, 'cover').map((asset, index) =>
    publicAssetRef(asset, 'ui', `${c.title} · ảnh bìa ${index + 1}`),
  ),
  intro: getCaseAssetsForCode(content, c.id, 'intro').map((asset, index) =>
    publicAssetRef(asset, 'ui', `${c.title} · mở đầu ${index + 1}`),
  ),
  introAudio: getCaseMediaAssetsForCode(content, c.id, 'intro-audio').map((asset, index) =>
    publicAssetRef(asset, 'audio', `${c.title} · ghi âm mở đầu ${index + 1}`),
  ),
  // Giọng đọc chuyển chặng nói trước chuyện sắp tới, nên chỉ gửi của các chặng đã tới, qua đường dẫn ký.
  stageAudio: c.stages.slice(0, state.done ? undefined : state.stage + 1).flatMap((_, stage) => getCaseMediaAssetsForCode(content, c.id, `stage${stage + 1}`)).map((asset, index) =>
    privateAssetRef(asset, sessionId, 'audio', `${c.title} · lời kể ${index + 1}`),
  ),
  transitions: getCaseAssetsForCode(content, c.id, 'transition').map((asset, index) =>
    publicAssetRef(asset, 'ui', `${c.title} · chuyển cảnh ${index + 1}`),
  ),
  endingAudio: (state.done ? getCaseMediaAssetsForCode(content, c.id, 'ending-audio') : []).map((asset, index) =>
    privateAssetRef(asset, sessionId, 'audio', `${c.title} · lời kết ${index + 1}`),
  ),
  // Bản đồ đêm vỡ đê là đáp án của câu xếp giờ, nên chỉ gửi khi đã trả lời đúng.
  night: (view(c, state).nightMap ? getCaseAssetsForCode(content, c.id, 'night') : []).map((asset, index) =>
    privateAssetRef(asset, sessionId, 'ui', `${c.title} · bản đồ đêm ${index + 1}`),
  ),
  ending: (state.done ? getCaseAssetsForCode(content, c.id, 'ending') : []).map((asset, index) =>
    privateAssetRef(asset, sessionId, 'ui', `${c.title} · kết thúc ${index + 1}`),
  ),
});
const hydratePlayerView = (c, state, sessionId) => {
  const playerView = view(c, state);
  playerView.evidence = playerView.evidence.map(e => hydrateEvidence(e, c, sessionId));
  playerView.case = { ...playerView.case, uiAssets: caseUiAssets(c, state, sessionId) };
  return playerView;
};
const signAsset = (sessionId, caseId, assetId, expires) => createHmac('sha256', assetSigningSecret)
  .update(`${sessionId}\n${caseId}\n${assetId}\n${expires}`).digest('hex');
const isValidAssetSignature = (sessionId, caseId, assetId, expires, token) => {
  if (!/^\d{13}$/.test(expires) || !/^[a-f0-9]{64}$/.test(token) || Number(expires) <= Date.now()) return false;
  const expected = Buffer.from(signAsset(sessionId, caseId, assetId, expires), 'hex');
  const supplied = Buffer.from(token, 'hex');
  return expected.length === supplied.length && timingSafeEqual(expected, supplied);
};
const saveOf = (id, c, state) => saveTokens?.seal({ id, caseId: c.id, state });
const PUBLIC_ASSET_MAX_AGE = 3600;
const deliverAsset = (req, res, asset, maxAge) => {
  const stat = statSync(asset.filePath);
  const { size } = stat;
  const etag = fileEtag(stat);
  const contentType = MIME[asset.extension] ?? 'application/octet-stream';
  const baseHeaders = {
    'content-type': contentType,
    'accept-ranges': 'bytes',
    'cache-control': `private, max-age=${maxAge}`,
    etag,
    'x-content-type-options': 'nosniff',
  };
  if (matchesEtag(req.headers['if-none-match'], etag)) {
    res.writeHead(304, baseHeaders);
    return res.end();
  }
  const rangeHeader = typeof req.headers.range === 'string' ? req.headers.range : '';
  const rangeMatch = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (rangeMatch && size > 0) {
    const start = rangeMatch[1] ? Number(rangeMatch[1]) : Math.max(0, size - Number(rangeMatch[2] || 0));
    const end = rangeMatch[1] && rangeMatch[2] ? Math.min(size - 1, Number(rangeMatch[2])) : size - 1;
    if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start > end || end >= size) {
      res.writeHead(416, { ...baseHeaders, 'content-range': `bytes */${size}` });
      return res.end();
    }
    res.writeHead(206, {
      ...baseHeaders,
      'content-range': `bytes ${start}-${end}/${size}`,
      'content-length': String(end - start + 1),
    });
    return pipeline(createReadStream(asset.filePath, { start, end }), res, () => {});
  }
  res.writeHead(200, {
    ...baseHeaders,
    'content-length': String(size),
  });
  return pipeline(createReadStream(asset.filePath), res, () => {});
};

async function body(req, limit = 50_000) {
  let raw = '';
  for await (const chunk of req) if ((raw += chunk).length > limit) throw new GameError('Dữ liệu quá lớn');
  try { return JSON.parse(raw || '{}') ?? {}; } catch { throw new GameError('JSON không hợp lệ'); }
}

const server = createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url, 'http://x');
    const path = requestUrl.pathname;
    if (shareGuard?.(req, res, path)) return;
    const cases = loadCases(casesDirectory);
    const [root, a, id, action, assetId] = path.split('/').slice(1);

    if (root === 'api' && a === 'assets' && id === 'public' && action && assetId && req.method === 'GET') {
      const c = cases.get(action);
      if (c && released(c) && assetId === 'detective-portrait' &&
          c.public?.publicCharacters?.some(character => character.publicRole === 'Cán bộ điều tra')) {
        const sharedImage = resolve(dir, '..', 'public', 'thamtu.jpg');
        if (existsSync(sharedImage)) {
          return deliverAsset(req, res, { filePath: sharedImage, extension: '.jpg' }, PUBLIC_ASSET_MAX_AGE);
        }
      }
      const publicCharacterCodes = c?.public?.publicCharacters?.map(character => character.code) ?? [];
      const asset = c && released(c)
        ? getPublicCaseAsset(content, c.id, assetId, publicCharacterCodes)
        : null;
      return asset
        ? deliverAsset(req, res, asset, PUBLIC_ASSET_MAX_AGE)
        : send(res, 404, { error: 'Không có ảnh công khai' });
    }

    if (root === 'api' && a === 'sessions' && id && action === 'assets' && assetId && req.method === 'GET') {
      const row = get.get(id);
      // Máy chủ vừa mất dữ liệu: chữ ký chỉ được cấp lúc tư liệu đã mở, nên đủ để trả ảnh cho người đang xem.
      const c = cases.get(row ? row.case_id : requestUrl.searchParams.get('case'));
      if (!c || !released(c)) return send(res, 404, { error: 'Không tìm thấy phiên chơi' });
      const evidenceCode = /^([a-z]+\d+)-\d+$/.exec(assetId)?.[1];
      const evidence = evidenceCode && c.evidence.find(item => normalizeAssetCode(item.code) === evidenceCode.toUpperCase());
      const state = row && JSON.parse(row.state);
      const expires = requestUrl.searchParams.get('expires') ?? '';
      const token = requestUrl.searchParams.get('token') ?? '';
      const isEnding = /^ending(?:-audio)?-\d+$/.test(assetId);
      const stageVoice = /^stage(\d+)-\d+$/.exec(assetId);
      const isNight = /^night-\d+$/.test(assetId);
      const unlocked = !state ? isEnding || isNight || stageVoice || evidence
        : isEnding ? state.done
        : isNight ? Boolean(view(c, state).nightMap)
        : stageVoice ? state.done || Number(stageVoice[1]) <= state.stage + 1
        : evidence && isEvidenceAssetUnlocked(state, evidence.id);
      if (!unlocked || !isValidAssetSignature(id, c.id, assetId, expires, token))
        return send(res, 404, { error: 'Không có tư liệu được mở khóa' });
      const assetCode = isEnding || isNight ? assetId.replace(/-\d+$/, '') : stageVoice ? `stage${stageVoice[1]}` : evidence.code;
      const asset = [
        ...getCaseAssetsForCode(content, c.id, assetCode),
        ...getCaseMediaAssetsForCode(content, c.id, assetCode),
      ].find(item => item.assetId === assetId);
      const maxAge = Math.max(0, Math.floor((Number(expires) - Date.now()) / 1000));
      return asset ? deliverAsset(req, res, asset, maxAge) : send(res, 404, { error: 'Không có tư liệu được mở khóa' });
    }

    if (root === 'files') {
      const requestedPath = decodeURIComponent(path.slice(6)).replace(/^[/\\]+/, '');
      if (cases.has(requestedPath.split(/[\\/]/, 1)[0])) return send(res, 404, { error: 'Không có file' });
      const file = resolve(files, '.' + decodeURIComponent(path.slice(6)));
      if (!file.startsWith(files + sep) || !statSync(file, { throwIfNoEntry: false })?.isFile()) return send(res, 404, { error: 'Không có file' });
      res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
      return pipeline(createReadStream(file), res, () => {});
    }
    if (root === 'api' && a === 'cases' && !id && req.method === 'GET')
      return send(res, 200, [...cases.values()].filter(released).map(publicCase));
    if (root === 'api' && a === 'cases' && id && req.method === 'GET') {
      const c = cases.get(id);
      return c && released(c) ? send(res, 200, publicCase(c)) : send(res, 404, { error: 'Hồ sơ chưa mở' });
    }

    if (root === 'api' && a === 'sessions') {
      const input = req.method === 'POST' ? await body(req, action === 'restore' ? 200_000 : undefined) : {};
      if (!id && req.method === 'POST') {
        const c = cases.get(input.caseId);
        if (!c || !released(c)) return send(res, 404, { error: 'Hồ sơ chưa mở' });
        if (isCasePaused(c)) return send(res, 423, { error: PAUSED_MESSAGE });
        const sid = randomUUID(), state = newState(c);
        put.run(sid, c.id, JSON.stringify(state));
        return send(res, 201, { sessionId: sid, ...hydratePlayerView(c, state, sid), save: saveOf(sid, c, state) });
      }
      let row = id && get.get(id);
      const restoring = action === 'restore' && req.method === 'POST';
      // Máy chủ còn ván thì ván đó mới nhất, không để bản lưu cũ đè lên.
      if (restoring && !row) {
        const saved = saveTokens?.open(input.save);
        if (saved?.id !== id || !cases.has(saved.caseId)) throw new GameError('Bản lưu không dùng được');
        put.run(id, saved.caseId, JSON.stringify(saved.state));
        row = get.get(id);
      }
      const c = row && cases.get(row.case_id);
      if (!c || !released(c)) return send(res, 404, { error: 'Không tìm thấy phiên chơi' });
      // Không trả 404: mã đó khiến trình duyệt xóa ván đang lưu của người chơi.
      if (isCasePaused(c)) return send(res, 423, { error: PAUSED_MESSAGE });
      const state = JSON.parse(row.state);
      // Vụ án đổi số câu hỏi thì lượt chơi cũ có thể trỏ vào câu không còn.
      if (!state.done && !c.stages[state.stage]?.tasks[state.task]) {
        state.stage = Math.min(state.stage, c.stages.length - 1);
        Object.assign(state, { task: 0, statement: 0 });
      }
      let result;
      if (req.method === 'POST' && !restoring) {
        if (!Object.hasOwn(actions, action)) return send(res, 404, { error: 'Sai đường dẫn' });
        result = actions[action](c, state, input);
        put.run(id, c.id, JSON.stringify(state));
      }
      return send(res, 200, { sessionId: id, ...hydratePlayerView(c, state, id), result, save: saveOf(id, c, state) });
    }
    if (root !== 'api' && serveWebApp(req, res, webApp, path)) return;
    send(res, 404, { error: 'Sai đường dẫn' });
  } catch (e) {
    if (!(e instanceof GameError)) console.error(e);
    send(res, e instanceof GameError ? 400 : 500, { error: e instanceof GameError ? e.message : 'Lỗi máy chủ' });
  }
});
if (shareGuard) {
  server.headersTimeout = 15_000;
  server.requestTimeout = 30_000;
  server.maxConnections = 200;
}
server.listen({ port: process.env.PORT ?? 3001, host: process.env.HOST }, () => {
  const port = process.env.PORT ?? 3001;
  console.log('API chạy ở cổng', port);
  if (!existsSync(join(webApp, 'index.html'))) return;
  console.log(`Chơi trên máy này: http://localhost:${port}`);
  if (process.env.HOST) return;
  for (const { family, internal, address } of Object.values(networkInterfaces()).flat())
    if (family === 'IPv4' && !internal) console.log(`Điện thoại cùng mạng: http://${address}:${port}`);
});
