import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  getCaseAssetsForCode,
  getCaseMediaAssetsForCode,
  getPublicCaseAsset,
  isEvidenceAssetUnlocked,
  listCaseAssets,
  listCaseMediaAssets,
} from '../../../server/assets.mjs';

const temporaryDirs: string[] = [];

function createContentFixture(files: Record<string, string[]>) {
  const contentDir = mkdtempSync(join(tmpdir(), 'cipher-content-'));
  temporaryDirs.push(contentDir);
  for (const [caseId, filenames] of Object.entries(files)) {
    const imageDir = join(contentDir, caseId, 'images');
    mkdirSync(imageDir, { recursive: true });
    for (const filename of filenames) writeFileSync(join(imageDir, filename), '');
  }
  return contentDir;
}

afterEach(() => {
  for (const directory of temporaryDirs.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe('dynamic case image resolution', () => {
  it('resolves every runtime case-002-chuyen-tau-dem and reference case-mau asset accurately', () => {
    const contentDir = join(import.meta.dirname, '..', '..', '..', 'content');
    const caseDataPath = join(
      import.meta.dirname,
      '..',
      '..',
      '..',
      'server',
      'cases',
      'case-002-chuyen-tau-dem.json',
    );
    const runtimeAssets = listCaseAssets(contentDir, 'case-002-chuyen-tau-dem');

    expect(runtimeAssets).toHaveLength(23);
    for (const code of ['NV01', 'NV02', 'NV03', 'NV04', 'NV05', 'NV06', 'NV07', 'NV08', 'NV09']) {
      expect(
        getCaseAssetsForCode(contentDir, 'case-002-chuyen-tau-dem', code).map(
          asset => asset.filename,
        ),
      ).toEqual([`case-002-chuyen-tau-dem_${code}_01.jpg`]);
    }
    expect(getCaseAssetsForCode(contentDir, 'case-002-chuyen-tau-dem', 'NV01')[0]?.assetId).toBe(
      'nv1-1',
    );
    expect(
      getCaseAssetsForCode(contentDir, 'case-002-chuyen-tau-dem', 'EV002').map(
        asset => asset.filename,
      ),
    ).toEqual(['case-002-chuyen-tau-dem_EV002_01.png']);
    expect(
      getCaseAssetsForCode(contentDir, 'case-002-chuyen-tau-dem', 'EV009').map(
        asset => asset.filename,
      ),
    ).toEqual([
      'case-002-chuyen-tau-dem_EV009_01.png',
      'case-002-chuyen-tau-dem_EV009_02.png',
      'case-002-chuyen-tau-dem_EV009_03.png',
    ]);
    expect(runtimeAssets.some(asset => asset.code === 'cover')).toBe(true);
    expect(runtimeAssets.some(asset => asset.code === 'transition')).toBe(true);
    expect(runtimeAssets.some(asset => asset.code === 'ending')).toBe(true);

    const caseData = JSON.parse(readFileSync(caseDataPath, 'utf8'));
    const cameraEvidence = caseData.evidence.find(
      (item: { code: string }) => item.code === 'EV009',
    );
    expect(cameraEvidence).toMatchObject({
      folder: 'train-ops',
      stage: 0,
      template: 'mau-camera-giam-sat',
      data: { source: 'content/case-002-chuyen-tau-dem/docs/EV009.json' },
    });
    expect(
      getCaseAssetsForCode(contentDir, 'case-002-chuyen-tau-dem', cameraEvidence.code),
    ).toHaveLength(3);

    // Also verify reference fixture content/case-mau assets & audio
    const sampleAssets = listCaseAssets(contentDir, 'case-mau');
    const sampleMedia = listCaseMediaAssets(contentDir, 'case-mau');
    expect(sampleAssets).toHaveLength(15);
    expect(sampleMedia).toHaveLength(1);
    expect(sampleAssets.some(asset => asset.code === 'intro')).toBe(true);
  });

  it('supports new case IDs and arbitrary character/evidence codes without shared-code changes', () => {
    const contentDir = createContentFixture({
      'case-next': [
        'case-next_NV27_02.png',
        'case-next_EV19_01.webp',
        'case-next_EV19_02.jpg',
        'case-next_cover_01.png',
        'case-next_NV27_03.txt',
      ],
    });

    const assets = listCaseAssets(contentDir, 'case-next');
    expect(getCaseAssetsForCode(contentDir, 'case-next', 'NV027').map(asset => asset.index)).toEqual([2]);
    expect(getCaseAssetsForCode(contentDir, 'case-next', 'EV019').map(asset => asset.index)).toEqual([1, 2]);
    expect(getPublicCaseAsset(contentDir, 'case-next', 'cover-1')?.filename).toBe('case-next_cover_01.png');
    expect(getPublicCaseAsset(contentDir, 'case-next', 'nv27-2', ['NV27'])?.filename).toBe('case-next_NV27_02.png');
    expect(getPublicCaseAsset(contentDir, 'case-next', 'nv27-2')).toBeNull();
    expect(getPublicCaseAsset(contentDir, 'case-next', 'ev19-1')).toBeNull();
    expect(assets).toHaveLength(4);
  });

  it('only serves an evidence image when that evidence has been revealed', () => {
    expect(isEvidenceAssetUnlocked({ revealed: ['ev-open'] }, 'ev-open')).toBe(true);
    expect(isEvidenceAssetUnlocked({ revealed: ['ev-open'] }, 'ev-locked')).toBe(false);
    expect(isEvidenceAssetUnlocked({}, 'ev-locked')).toBe(false);
  });

  it('resolves private audio assets by caseId and evidence code without leaking them publicly', () => {
    const contentDir = mkdtempSync(join(tmpdir(), 'cipher-media-'));
    temporaryDirs.push(contentDir);
    const audioDir = join(contentDir, 'case-audio', 'audio');
    mkdirSync(audioDir, { recursive: true });
    writeFileSync(join(audioDir, 'case-audio_EV008_01.mp3'), '');

    expect(listCaseMediaAssets(contentDir, 'case-audio')).toHaveLength(1);
    expect(getCaseMediaAssetsForCode(contentDir, 'case-audio', 'EV008')[0]?.assetId).toBe('ev8-1');
    expect(getPublicCaseAsset(contentDir, 'case-audio', 'ev8-1')).toBeNull();
  });
});
