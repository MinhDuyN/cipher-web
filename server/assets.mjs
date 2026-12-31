import { readdirSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

const CASE_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const IMAGE_PATTERN = /\.(?:png|jpe?g|webp)$/i;
const AUDIO_PATTERN = /\.(?:mp3|wav|ogg|m4a)$/i;
const VIDEO_PATTERN = /\.(?:mp4|webm)$/i;
const PUBLIC_PRESENTATION_CODES = new Set(['intro', 'transition', 'intro-audio']);

export function normalizeAssetCode(code) {
  const match = typeof code === 'string' ? /^([a-z]+)0*(\d+)$/i.exec(code) : null;
  return match ? `${match[1].toUpperCase()}${Number(match[2])}` : code?.toLowerCase();
}

function scanAssetDirectory(
  contentDir,
  caseId,
  subdir,
  filenamePattern,
  extPattern,
  mediaKind,
  codeTransform = normalizeAssetCode,
) {
  if (typeof caseId !== 'string' || !CASE_ID_PATTERN.test(caseId)) return [];

  const caseDir = resolve(contentDir, caseId);
  const assetDir = resolve(caseDir, subdir);
  if (!assetDir.startsWith(caseDir + sep)) return [];

  let names;
  try {
    names = readdirSync(assetDir, { withFileTypes: true })
      .filter(entry => entry.isFile())
      .map(entry => entry.name);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  const prefix = `${caseId}_`;
  return names.flatMap(filename => {
    if (!filename.startsWith(prefix) || !extPattern.test(filename)) return [];
    const match = filenamePattern.exec(filename.slice(prefix.length));
    if (!match) return [];

    const code = codeTransform(match[1]);
    const index = Number(match[2]);
    return [{
      assetId: `${code}-${index}`.toLowerCase(),
      caseId,
      code,
      index,
      mediaKind,
      filename,
      filePath: join(assetDir, filename),
      extension: filename.slice(filename.lastIndexOf('.')).toLowerCase(),
    }];
  }).sort((a, b) => a.code.localeCompare(b.code) || a.index - b.index);
}

export function listCaseAssets(contentDir, caseId) {
  return scanAssetDirectory(
    contentDir,
    caseId,
    'images',
    /^(NV0*\d+|EV0*\d+|cover|intro|transition|night|ending(?:-(?:secret|true|bittersweet|bad))?)_(\d+)\.(?:png|jpe?g|webp)$/i,
    IMAGE_PATTERN,
    'image',
  );
}

export function listCaseMediaAssets(contentDir, caseId) {
  return [
    ...scanAssetDirectory(
      contentDir,
      caseId,
      'audio',
      /^(EV0*\d+|intro|ending|stage0*\d+)_(\d+)\.(?:mp3|wav|ogg|m4a)$/i,
      AUDIO_PATTERN,
      'audio',
      raw => (/^(?:intro|ending)$/i.test(raw) ? `${raw.toLowerCase()}-audio` : normalizeAssetCode(raw)),
    ),
    ...scanAssetDirectory(
      contentDir,
      caseId,
      'video',
      /^(EV0*\d+)_(\d+)\.(?:mp4|webm)$/i,
      VIDEO_PATTERN,
      'video',
    ),
  ].sort((a, b) => a.code.localeCompare(b.code) || a.index - b.index);
}

export function getCaseAssetsForCode(contentDir, caseId, code) {
  const normalizedCode = normalizeAssetCode(code);
  return listCaseAssets(contentDir, caseId).filter(asset => asset.code === normalizedCode);
}

export function getCaseMediaAssetsForCode(contentDir, caseId, code) {
  const normalizedCode = normalizeAssetCode(code);
  return listCaseMediaAssets(contentDir, caseId).filter(asset => asset.code === normalizedCode);
}

export function getPublicCaseAsset(contentDir, caseId, assetId, publicCharacterCodes = []) {
  const publicCodes = new Set(publicCharacterCodes.map(normalizeAssetCode));
  return [...listCaseAssets(contentDir, caseId), ...listCaseMediaAssets(contentDir, caseId)].find(asset =>
    asset.assetId === assetId &&
    (asset.code === 'cover' || PUBLIC_PRESENTATION_CODES.has(asset.code) || publicCodes.has(asset.code)),
  ) ?? null;
}

const ASSET_WINDOW_MS = 6 * 60 * 60 * 1000;

/**
 * Hạn của địa chỉ ảnh có chữ ký, làm tròn theo cửa sổ để địa chỉ không đổi ở mỗi phản hồi.
 * Địa chỉ sống từ 6 tới 12 giờ.
 */
export function assetExpiresAt(now = Date.now()) {
  return (Math.floor(now / ASSET_WINDOW_MS) + 2) * ASSET_WINDOW_MS;
}

/** ETag theo kích thước và giờ sửa file, dùng chung cho ảnh chứng cứ và bản build. */
export function fileEtag({ size, mtimeMs }) {
  return `"${size.toString(16)}-${Math.trunc(mtimeMs).toString(16)}"`;
}

/** Trình duyệt đã có đúng bản này chưa. If-None-Match có thể gồm nhiều mã, và proxy có thể thêm W/. */
export function matchesEtag(ifNoneMatch, etag) {
  if (typeof ifNoneMatch !== 'string') return false;
  return ifNoneMatch.split(',').some(value => {
    const candidate = value.trim();
    return candidate === '*' || candidate.replace(/^W\//, '') === etag;
  });
}

export function isEvidenceAssetUnlocked(state, evidenceId) {
  return Array.isArray(state?.revealed) && state.revealed.includes(evidenceId);
}
