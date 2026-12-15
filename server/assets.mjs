import { readdirSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

const CASE_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const IMAGE_PATTERN = /\.(?:png|jpe?g|webp)$/i;
const PUBLIC_PRESENTATION_CODES = new Set(['intro', 'transition', 'ending']);

export function normalizeAssetCode(code) {
  const match = typeof code === 'string' ? /^([a-z]+)0*(\d+)$/i.exec(code) : null;
  return match ? `${match[1].toUpperCase()}${Number(match[2])}` : code?.toLowerCase();
}

export function listCaseAssets(contentDir, caseId) {
  if (typeof caseId !== 'string' || !CASE_ID_PATTERN.test(caseId)) return [];

  const caseDir = resolve(contentDir, caseId);
  const imageDir = resolve(caseDir, 'images');
  if (!imageDir.startsWith(caseDir + sep)) return [];

  let names;
  try {
    names = readdirSync(imageDir, { withFileTypes: true })
      .filter(entry => entry.isFile())
      .map(entry => entry.name);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  const prefix = `${caseId}_`;
  return names.flatMap(filename => {
    if (!filename.startsWith(prefix) || !IMAGE_PATTERN.test(filename)) return [];
    const match = /^(NV0*\d+|EV0*\d+|cover|intro|transition|ending)_(\d+)\.(?:png|jpe?g|webp)$/i
      .exec(filename.slice(prefix.length));
    if (!match) return [];

    const code = normalizeAssetCode(match[1]);
    const index = Number(match[2]);
    return [{
      assetId: `${code}-${index}`.toLowerCase(),
      caseId,
      code,
      index,
      filename,
      filePath: join(imageDir, filename),
      extension: filename.slice(filename.lastIndexOf('.')).toLowerCase(),
    }];
  }).sort((a, b) => a.code.localeCompare(b.code) || a.index - b.index);
}

export function getCaseAssetsForCode(contentDir, caseId, code) {
  const normalizedCode = normalizeAssetCode(code);
  return listCaseAssets(contentDir, caseId).filter(asset => asset.code === normalizedCode);
}

export function getPublicCaseAsset(contentDir, caseId, assetId, publicCharacterCodes = []) {
  const publicCodes = new Set(publicCharacterCodes.map(normalizeAssetCode));
  return listCaseAssets(contentDir, caseId).find(asset =>
    asset.assetId === assetId &&
    (asset.code === 'cover' || PUBLIC_PRESENTATION_CODES.has(asset.code) || publicCodes.has(asset.code)),
  ) ?? null;
}

export function isEvidenceAssetUnlocked(state, evidenceId) {
  return Array.isArray(state?.revealed) && state.revealed.includes(evidenceId);
}
