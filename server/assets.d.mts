export interface ResolvedCaseAsset {
  assetId: string;
  caseId: string;
  code: string;
  index: number;
  mediaKind?: 'image' | 'audio' | 'video';
  filename: string;
  filePath: string;
  extension: string;
}

export function normalizeAssetCode(code: string): string;
export function listCaseAssets(contentDir: string, caseId: string): ResolvedCaseAsset[];
export function listCaseMediaAssets(contentDir: string, caseId: string): ResolvedCaseAsset[];
export function getCaseAssetsForCode(
  contentDir: string,
  caseId: string,
  code: string,
): ResolvedCaseAsset[];
export function getCaseMediaAssetsForCode(
  contentDir: string,
  caseId: string,
  code: string,
): ResolvedCaseAsset[];
export function getPublicCaseAsset(
  contentDir: string,
  caseId: string,
  assetId: string,
  publicCharacterCodes?: readonly string[],
): ResolvedCaseAsset | null;
export function assetExpiresAt(now?: number): number;
export function fileEtag(stat: { size: number; mtimeMs: number }): string;
export function matchesEtag(ifNoneMatch: string | undefined, etag: string): boolean;
export function isEvidenceAssetUnlocked(state: unknown, evidenceId: string): boolean;
