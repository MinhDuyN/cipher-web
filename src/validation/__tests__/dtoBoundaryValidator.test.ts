import { describe, expect, it } from 'vitest';
import type { PublicCaseDetail } from '@/types/domain/case';
import type { PublicCharacterProfile } from '@/types/domain/character';
import {
  projectPublishedCharacterProfile,
  projectPublishedPublicSnapshot,
  validatePlayerCharacterProjection,
  validatePublishedPublicSnapshot,
} from '@/validation/ownerDtoProjection';
import {
  MAX_SUBMISSION_EVIDENCE_IDS,
  MAX_SUBMISSION_NOTE_LENGTH,
  validateMissionSubmissionRequest,
  validatePlayerEvidenceDTO,
  validatePlayerMissionDTO,
} from '@/validation/playerDtoValidator';

const FIXED_NOW = Date.parse('2026-12-12T12:00:00.000Z');

function makeValidCaseDetail(): PublicCaseDetail {
  return {
    id: 'case-001',
    slug: 'case-001',
    code: 'CASE_001',
    title: 'NGƯỜI ĐƯỢC MỞ CỬA',
    subtitle: 'THE UNLOCKED DOOR',
    version: 'v2.2',
    status: 'preview',
    difficulty: 'standard',
    locationLabel: 'Hồ sơ lưu trữ đô thị — Việt Nam',
    eraLabel: 'Điều tra tài liệu thực tế',
    teaser: 'Một cánh cửa không có dấu vết cạy phá.',
    coverCaption: 'Hồ sơ vụ án đầu tiên',
    coverAssetHint: 'Ảnh bìa 16:10',
    featured: true,
    tags: ['Hồ sơ mở đầu', 'Chơi đơn'],
    metrics: {
      characterCount: 6,
      missionCount: 4,
      evidenceCount: 13,
      estimatedDuration: '45–75 phút',
    },
    publicBriefing: ['Đoạn giới thiệu công khai.'],
    investigationScope: ['4 nhiệm vụ điều tra.'],
    publicCharacters: [
      {
        id: 'char-01',
        caseVersionId: 'case-001-v2-2',
        code: 'NV-01',
        displayName: 'Nhân vật 01',
        publicRole: 'Nhân chứng',
        publicNote: 'Ghi chú công khai.',
        assetNote: 'Chân dung 3:4 (authoring)',
        portraitAssetId: 'asset-char-01',
        isCanonPendingSync: true,
      },
    ],
    playModesNotice: {
      supportedNow: 'Chế độ xem trước',
      guestNote: 'Hỗ trợ Khách',
      accountNote: 'Hỗ trợ Tài khoản',
    },
    canonNotice: 'Tuân thủ CASE_001 v2.2.',
  };
}

describe('R2 — Full nested allowlist projections & detached PublishedPublicSnapshot', () => {
  it('projects a valid PublicCaseDetail into a detached snapshot preserving all Player fields and stripping authoring metadata', () => {
    const source = makeValidCaseDetail();
    const projected = projectPublishedPublicSnapshot(source, {
      assetId: 'asset-cover-01',
      category: 'ui',
      deliveryType: 'public_static',
      deliveryUrl: 'https://cdn.cipher.example/public/case-001-cover.webp',
      expiresAt: null,
      altText: 'Ảnh bìa CASE_001',
    });

    const res = validatePublishedPublicSnapshot(projected);
    expect(res.valid).toBe(true);
    expect(res.value).toBeDefined();
    expect(res.value?.caseDetail.title).toBe('NGƯỜI ĐƯỢC MỞ CỬA');
    expect(res.value?.caseDetail.publicCharacters[0]?.displayName).toBe('Nhân vật 01');
    expect('assetNote' in (res.value?.caseDetail.publicCharacters[0] ?? {})).toBe(false);
    expect('isCanonPendingSync' in (res.value?.caseDetail.publicCharacters[0] ?? {})).toBe(false);

    // Detached object graph: mutating source or input does not affect projected/validated output
    expect(res.value).not.toBe(projected);
    expect(res.value?.caseDetail).not.toBe(projected.caseDetail);
    expect(res.value?.caseDetail.metrics).not.toBe(projected.caseDetail.metrics);
    expect(res.value?.caseDetail.publicCharacters).not.toBe(projected.caseDetail.publicCharacters);
    expect(res.value?.caseDetail.publicCharacters[0]).not.toBe(projected.caseDetail.publicCharacters[0]);
  });

  it('rejects brand-new Owner fields NOT in OWNER_FORBIDDEN_FIELDS at every nested level', () => {
    const clean = projectPublishedPublicSnapshot(makeValidCaseDetail());

    // 1. Root level unknown key
    const rootUnknown = { ...clean, brandNewRootSecret: 'leak' };
    expect(validatePublishedPublicSnapshot(rootUnknown).issues.map((i) => i.code)).toContain(
      'UNEXPECTED_KEY',
    );

    // 2. caseDetail level unknown key
    const detailUnknown = {
      caseDetail: { ...clean.caseDetail, brandNewCulpritScoreWeight: 99 },
    };
    const rDetail = validatePublishedPublicSnapshot(detailUnknown);
    expect(rDetail.valid).toBe(false);
    expect(rDetail.issues[0]?.code).toBe('UNEXPECTED_KEY');
    expect(rDetail.issues[0]?.path).toBe('publicPayload.caseDetail.brandNewCulpritScoreWeight');

    // 3. Nested metrics unknown key
    const metricsUnknown = {
      caseDetail: {
        ...clean.caseDetail,
        metrics: { ...clean.caseDetail.metrics, internalDifficultyScore: 9.5 },
      },
    };
    const rMetrics = validatePublishedPublicSnapshot(metricsUnknown);
    expect(rMetrics.valid).toBe(false);
    expect(rMetrics.issues[0]?.path).toBe(
      'publicPayload.caseDetail.metrics.internalDifficultyScore',
    );

    // 4. Nested playModesNotice unknown key
    const noticeUnknown = {
      caseDetail: {
        ...clean.caseDetail,
        playModesNotice: { ...clean.caseDetail.playModesNotice, secretFlag: true },
      },
    };
    const rNotice = validatePublishedPublicSnapshot(noticeUnknown);
    expect(rNotice.valid).toBe(false);
    expect(rNotice.issues[0]?.path).toBe(
      'publicPayload.caseDetail.playModesNotice.secretFlag',
    );

    // 5. Nested publicCharacters[0] unknown key
    const charUnknown = {
      caseDetail: {
        ...clean.caseDetail,
        publicCharacters: [
          { ...clean.caseDetail.publicCharacters[0], secretMotiveCode: 'M-99' },
        ],
      },
    };
    const rChar = validatePublishedPublicSnapshot(charUnknown);
    expect(rChar.valid).toBe(false);
    expect(rChar.issues[0]?.path).toBe(
      'publicPayload.caseDetail.publicCharacters[0].secretMotiveCode',
    );

    // 6. Nested coverAsset unknown key
    const assetUnknown = {
      caseDetail: {
        ...clean.caseDetail,
        coverAsset: {
          assetId: 'asset-cover-01',
          category: 'ui',
          deliveryType: 'public_static',
          deliveryUrl: 'https://cdn.cipher.example/cover.webp',
          expiresAt: null,
          altText: 'Cover',
          unpublishedBucketId: 'bucket-secret',
        },
      },
    };
    const rAsset = validatePublishedPublicSnapshot(assetUnknown);
    expect(rAsset.valid).toBe(false);
    expect(rAsset.issues[0]?.path).toBe(
      'publicPayload.caseDetail.coverAsset.unpublishedBucketId',
    );
  });

  it('rejects prototype pollution keys parsed from JSON inside snapshot', () => {
    const clean = projectPublishedPublicSnapshot(makeValidCaseDetail());
    const rawJson = JSON.stringify(clean).replace(
      '"title":',
      '"__proto__":{"polluted":true},"title":',
    );
    const parsed: unknown = JSON.parse(rawJson);
    const res = validatePublishedPublicSnapshot(parsed);
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.path === 'publicPayload.caseDetail.__proto__')).toBe(true);
  });

  it('strips assetNote and isCanonPendingSync via explicit character allowlist projection', () => {
    const char: PublicCharacterProfile = makeValidCaseDetail().publicCharacters[0];
    const projected = projectPublishedCharacterProfile(char);
    expect(validatePlayerCharacterProjection(projected).valid).toBe(true);
    expect(validatePlayerCharacterProjection(char).valid).toBe(false);
  });
});

describe('R1 & R2 — PlayerEvidenceDTO unified PlayerAssetRef validation', () => {
  const baseUnlocked = {
    id: 'ev-01',
    code: 'EV001',
    title: 'Biên bản',
    category: 'documents_records',
    status: 'PINNED',
    summary: 'Tóm tắt',
    documentTypeLabel: 'Biên bản',
    timestampLabel: '21:00',
    contentMarkdown: 'Nội dung biên bản.',
    assets: [],
    boardPosition: { x: 10, y: 20, rotation: 0 },
  };

  it('accepts mixed valid public_static and short-lived private_signed assets in PlayerEvidenceDTO', () => {
    const dto = {
      ...baseUnlocked,
      assets: [
        {
          assetId: 'asset-pub-1',
          category: 'ui',
          deliveryType: 'public_static',
          deliveryUrl: 'https://cdn.cipher.example/public/stamp.webp',
          expiresAt: null,
          altText: 'Dấu mộc công khai',
        },
        {
          assetId: 'asset-priv-1',
          category: 'evidence',
          deliveryType: 'private_signed',
          deliveryUrl: 'https://storage.cipher.example/sign/ev001?token=abc',
          expiresAt: '2026-12-12T12:15:00.000Z',
          altText: 'Ảnh hiện trường EV001',
        },
      ],
    };

    const res = validatePlayerEvidenceDTO(dto, 'ev', { nowMs: FIXED_NOW });
    expect(res.valid).toBe(true);
    expect(res.value).not.toBe(dto);
  });

  it('rejects expired, missing-expiry, excessive-TTL, HTTP, local-path, and raw-storage-key assets inside PlayerEvidenceDTO', () => {
    const badCases: Array<[unknown, string]> = [
      [
        {
          assetId: 'a1',
          category: 'evidence',
          deliveryType: 'private_signed',
          deliveryUrl: 'https://storage.cipher.example/sign/ev001?token=abc',
          expiresAt: '2026-12-12T11:59:00.000Z',
          altText: 'Expired',
        },
        'PRIVATE_ASSET_EXPIRED',
      ],
      [
        {
          assetId: 'a1',
          category: 'evidence',
          deliveryType: 'private_signed',
          deliveryUrl: 'https://storage.cipher.example/sign/ev001?token=abc',
          expiresAt: null,
          altText: 'No expiry',
        },
        'PRIVATE_ASSET_MISSING_EXPIRY',
      ],
      [
        {
          assetId: 'a1',
          category: 'evidence',
          deliveryType: 'private_signed',
          deliveryUrl: 'https://storage.cipher.example/sign/ev001?token=abc',
          expiresAt: '2026-12-30T12:00:00.000Z',
          altText: 'TTL too long',
        },
        'PRIVATE_ASSET_EXPIRY_TOO_LONG',
      ],
      [
        {
          assetId: 'a1',
          category: 'evidence',
          deliveryType: 'public_static',
          deliveryUrl: 'http://insecure.cipher.example/ev001.jpg',
          expiresAt: null,
          altText: 'HTTP',
        },
        'UNSAFE_URL_SCHEME',
      ],
      [
        {
          assetId: 'a1',
          category: 'evidence',
          deliveryType: 'private_signed',
          deliveryUrl: 'D:\\Cipher\\private\\ev001.jpg',
          expiresAt: '2026-12-12T12:15:00.000Z',
          altText: 'Local',
        },
        'ASSET_LOCAL_PATH_LEAK',
      ],
      [
        {
          assetId: 'a1',
          category: 'evidence',
          deliveryType: 'private_signed',
          deliveryUrl: 'private/cases/case-001/ev001.jpg',
          expiresAt: '2026-12-12T12:15:00.000Z',
          altText: 'Storage key',
        },
        'ASSET_STORAGE_KEY_LEAK',
      ],
      ['https://storage.cipher.example/raw-string-url', 'INVALID_PLAIN_OBJECT'],
    ];

    for (const [badAsset, expectedCode] of badCases) {
      const res = validatePlayerEvidenceDTO(
        { ...baseUnlocked, assets: [badAsset] },
        'ev',
        { nowMs: FIXED_NOW },
      );
      expect(res.valid).toBe(false);
      expect(res.issues[0]?.code).toBe(expectedCode);
    }
  });

  it('rejects leaked fields on LOCKED PlayerEvidenceDTO and unknown nested fields on boardPosition', () => {
    const cleanLocked = {
      id: 'ev-08',
      code: 'EV008',
      category: 'forensic_exam',
      status: 'LOCKED',
      genericNotice: 'Chứng cứ chưa được mở khóa.',
    };
    expect(validatePlayerEvidenceDTO(cleanLocked).valid).toBe(true);

    const leakyLocked = { ...cleanLocked, title: 'Leak', assets: [] };
    const r1 = validatePlayerEvidenceDTO(leakyLocked, 'ev');
    expect(r1.valid).toBe(false);
    expect(r1.issues.map((i) => i.path)).toEqual(['ev.title', 'ev.assets']);

    const badPos = {
      ...baseUnlocked,
      boardPosition: { x: 1, y: 2, rotation: 0, secretZ: 99 },
    };
    const r2 = validatePlayerEvidenceDTO(badPos, 'ev');
    expect(r2.valid).toBe(false);
    expect(r2.issues[0]?.path).toBe('ev.boardPosition.secretZ');
  });
});

describe('R2 — PlayerMissionDTO nested checklist allowlist & detached output', () => {
  it('validates checklist items strictly and rejects unknown/Owner keys inside checklist[]', () => {
    const validMission = {
      id: 'm-02',
      stageNumber: 2,
      stageLabel: 'Chặng 2',
      status: 'current',
      title: 'Đối chiếu mốc thời gian',
      objective: 'Kiểm tra thẻ từ.',
      checklist: [{ id: 'c-1', label: 'Đọc EV001', done: false }],
    };
    const ok = validatePlayerMissionDTO(validMission, 'm');
    expect(ok.valid).toBe(true);
    expect(ok.value).not.toBe(validMission);

    const leakyChecklist = {
      ...validMission,
      checklist: [{ id: 'c-1', label: 'Đọc EV001', done: false, secretAnswerHint: 'NV-03' }],
    };
    const fail = validatePlayerMissionDTO(leakyChecklist, 'm');
    expect(fail.valid).toBe(false);
    expect(fail.issues[0]?.code).toBe('UNEXPECTED_KEY');
    expect(fail.issues[0]?.path).toBe('m.checklist[0].secretAnswerHint');
  });
});

describe('validateMissionSubmissionRequest', () => {
  const validPayload = {
    clientRequestId: 'req-1735689600-abc123',
    sessionId: 'preview-session-case-001',
    caseVersionId: 'case-001-preview-v2-2',
    missionId: 'm-02',
    suspectId: 'suspect-preview-1',
    conclusionId: 'concl-preview-1',
    evidenceIds: ['prev-01', 'prev-03'],
    optionalNote: 'Ghi chú suy luận ngắn.',
  };

  it('accepts a valid MissionSubmissionRequest and rejects unknown/Owner/oversized/duplicate inputs', () => {
    expect(validateMissionSubmissionRequest(validPayload).valid).toBe(true);

    const withExtra = { ...validPayload, isCulprit: true, unknownField: 'x' };
    const r1 = validateMissionSubmissionRequest(withExtra);
    expect(r1.valid).toBe(false);
    expect(r1.issues.map((i) => i.code)).toEqual(['UNEXPECTED_KEY', 'UNEXPECTED_KEY']);

    expect(
      validateMissionSubmissionRequest({ ...validPayload, evidenceIds: [] }).issues[0]?.code,
    ).toBe('EMPTY_EVIDENCE_IDS');
    expect(
      validateMissionSubmissionRequest({
        ...validPayload,
        evidenceIds: ['prev-01', 'prev-01'],
      }).issues[0]?.code,
    ).toBe('DUPLICATE_EVIDENCE_ID');
    expect(
      validateMissionSubmissionRequest({
        ...validPayload,
        evidenceIds: Array.from({ length: MAX_SUBMISSION_EVIDENCE_IDS + 1 }, (_, i) => `ev-${i}`),
      }).issues[0]?.code,
    ).toBe('TOO_MANY_EVIDENCE_IDS');
    expect(
      validateMissionSubmissionRequest({
        ...validPayload,
        optionalNote: 'x'.repeat(MAX_SUBMISSION_NOTE_LENGTH + 1),
      }).issues[0]?.code,
    ).toBe('OPTIONAL_NOTE_TOO_LONG');
    expect(
      validateMissionSubmissionRequest({ ...validPayload, optionalNote: 123 }).issues[0]?.code,
    ).toBe('INVALID_OPTIONAL_NOTE_TYPE');
  });
});
