import { describe, expect, it } from 'vitest';
import type { PublicCaseDetail } from '@/types/domain/case';
import type { PublicCharacterProfile } from '@/types/domain/character';
import type {
  AssetRecord,
  EvidenceDefinition,
  MissionDefinition,
  OwnerMissionAnswerKey,
} from '@/types/domain/owner';
import type { DraftCaseVersion, PublishedCaseVersion } from '@/types/domain/versioning';
import { projectPublishedPublicSnapshot } from '@/validation/ownerDtoProjection';
import {
  canMutateVersion,
  validateCaseVersionForPublish,
  validateCloneToDraftInvariants,
  validateVersionLabelUniqueness,
  validateVersionTransition,
  type PublishValidationInput,
} from '@/validation/publicationValidator';

function makeValidPublishInput(
  overrides: Partial<PublishValidationInput> = {},
): PublishValidationInput {
  const char1: PublicCharacterProfile = {
    id: 'char-01',
    caseVersionId: 'ver-02',
    code: 'NV-01',
    displayName: 'Nhân vật 01',
    publicRole: 'Nhân chứng',
    publicNote: 'Ghi chú công khai.',
    assetNote: 'Nội bộ authoring',
    portraitAssetId: 'asset-char-01',
    isCanonPendingSync: false,
  };

  const fullCaseDetail: PublicCaseDetail = {
    id: 'case-001',
    slug: 'case-001',
    code: 'CASE_001',
    title: 'NGƯỜI ĐƯỢC MỞ CỬA',
    subtitle: 'THE UNLOCKED DOOR',
    version: 'v2.2',
    status: 'available',
    difficulty: 'standard',
    locationLabel: 'Hồ sơ lưu trữ đô thị — Việt Nam',
    eraLabel: 'Điều tra tài liệu thực tế',
    teaser: 'Một cánh cửa không có dấu vết cạy phá.',
    coverCaption: 'Hồ sơ vụ án đầu tiên',
    coverAssetHint: 'Ảnh bìa 16:10',
    featured: true,
    tags: ['Hồ sơ mở đầu'],
    metrics: {
      characterCount: 1,
      missionCount: 1,
      evidenceCount: 1,
      estimatedDuration: '45–75 phút',
    },
    publicBriefing: ['Đoạn giới thiệu công khai.'],
    investigationScope: ['1 nhiệm vụ mở đầu.'],
    publicCharacters: [char1],
    playModesNotice: {
      supportedNow: 'Sẵn sàng điều tra',
      guestNote: 'Hỗ trợ Khách',
      accountNote: 'Hỗ trợ Tài khoản',
    },
  };

  const assets: AssetRecord[] = [
    {
      id: 'asset-char-01',
      assetCode: 'CHAR_01',
      filename: 'char-01.webp',
      category: 'character',
      caseId: 'case-001',
      caseVersionId: 'ver-02',
      visibility: 'public',
      storageClass: 'public_static',
      storageKey: 'public/case-001/char-01.webp',
      evidenceId: null,
      unlockRuleId: null,
      status: 'APPROVED',
      dimensions: '600x800',
      format: 'webp',
      approvedBy: 'owner-duy',
      notes: null,
    },
    {
      id: 'asset-ev-01',
      assetCode: 'EV001_IMG',
      filename: 'ev001.webp',
      category: 'evidence',
      caseId: 'case-001',
      caseVersionId: 'ver-02',
      visibility: 'mission_gated',
      storageClass: 'private_object',
      storageKey: 'private/case-001/ev001.webp',
      evidenceId: 'ev-01',
      unlockRuleId: 'rule-ev1',
      status: 'APPROVED',
      dimensions: '1600x1000',
      format: 'webp',
      approvedBy: 'owner-duy',
      notes: null,
    },
  ];

  const missions: MissionDefinition[] = [
    {
      id: 'm-01',
      caseVersionId: 'ver-02',
      stageNumber: 1,
      stageLabel: 'Chặng 1',
      title: 'Khởi đầu',
      objective: 'Xem biên bản đầu tiên.',
      checklistTemplates: [{ id: 'c1', label: 'Đọc EV001' }],
      submissionMode: 'structured_choice',
      unlockRuleId: 'rule-m1',
    },
  ];

  const evidenceItems: EvidenceDefinition[] = [
    {
      id: 'ev-01',
      caseVersionId: 'ver-02',
      code: 'EV001',
      title: 'Biên bản đầu tiên',
      category: 'documents_records',
      visibility: 'mission_gated',
      summary: 'Tóm tắt.',
      documentTypeLabel: 'Biên bản',
      timestampLabel: '21:00',
      contentMarkdown: 'Nội dung.',
      assetIds: ['asset-ev-01'],
      unlockRuleId: 'rule-ev1',
      defaultBoardPosition: { x: 100, y: 100, rotation: 0 },
    },
  ];

  const answerKeys: OwnerMissionAnswerKey[] = [
    {
      missionId: 'm-01',
      caseVersionId: 'ver-02',
      expectedSuspectIds: ['char-01'],
      expectedEvidenceCodes: ['EV001'],
      expectedConclusionId: 'concl-1',
      ownerSolutionNotes: 'Internal solution note.',
    },
  ];

  return {
    caseVersion: {
      id: 'ver-02',
      caseId: 'case-001',
      versionLabel: 'v2.2',
      publicationStatus: 'review',
      isImmutable: false,
    },
    existingVersionLabelsInCase: ['v2.1'],
    releaseTarget: 'live_gameplay',
    caseMetadata: {
      slug: 'case-001',
      code: 'CASE_001',
      title: 'NGƯỜI ĐƯỢC MỞ CỬA',
      teaser: 'Một cánh cửa không có dấu vết cạy phá.',
      publicBriefing: ['Đoạn giới thiệu công khai.'],
    },
    publicCharacters: [char1],
    missions,
    answerKeys,
    evidenceItems,
    unlockRules: [
      {
        id: 'rule-m1',
        caseVersionId: 'ver-02',
        code: 'R_M1',
        targetType: 'mission',
        targetId: 'm-01',
        condition: { type: 'initial' },
      },
      {
        id: 'rule-ev1',
        caseVersionId: 'ver-02',
        code: 'R_EV1',
        targetType: 'evidence',
        targetId: 'ev-01',
        condition: { type: 'initial' },
      },
    ],
    assets,
    publicSnapshotPayload: projectPublishedPublicSnapshot(fullCaseDetail),
    validatedAt: '2026-12-12T14:00:00.000Z',
    ...overrides,
  };
}

describe('publicationValidator — lifecycle, uniqueness, and Clone-to-Draft', () => {
  it('enforces allowed transitions and review_locked / immutable mutation policies', () => {
    expect(canMutateVersion('draft')).toBe(true);
    expect(canMutateVersion('review')).toBe(false);
    expect(canMutateVersion('published')).toBe(false);
    expect(canMutateVersion('archived')).toBe(false);

    expect(validateVersionTransition('draft', 'review').valid).toBe(true);
    expect(validateVersionTransition('review', 'draft').valid).toBe(true);
    expect(validateVersionTransition('review', 'published').valid).toBe(true);
    expect(validateVersionTransition('published', 'archived').valid).toBe(true);

    expect(validateVersionTransition('draft', 'published').issues[0]?.code).toBe(
      'INVALID_VERSION_TRANSITION',
    );
    expect(validateVersionTransition('published', 'draft').issues[0]?.code).toBe(
      'INVALID_VERSION_TRANSITION',
    );
    expect(validateVersionTransition('archived', 'published').issues[0]?.code).toBe(
      'INVALID_VERSION_TRANSITION',
    );
  });

  it('validates free-form versionLabel uniqueness within the same Case', () => {
    expect(validateVersionLabelUniqueness('v2.3', ['v2.1', 'v2.2']).valid).toBe(true);
    expect(
      validateVersionLabelUniqueness('V2.2', ['v2.1', 'v2.2']).issues[0]?.code,
    ).toBe('DUPLICATE_VERSION_LABEL');
  });

  it('validates Clone-to-Draft invariants', () => {
    const publishedSource: PublishedCaseVersion = {
      id: 'ver-01',
      caseId: 'case-001',
      versionLabel: 'v2.2',
      sourceVersionId: null,
      publicationStatus: 'published',
      isImmutable: true,
      publishedAt: '2026-12-12T10:00:00.000Z',
      publishedBy: 'owner-duy',
      snapshotId: 'snap-01',
      createdAt: '2026-12-12T09:00:00.000Z',
      updatedAt: '2026-12-12T10:00:00.000Z',
    };

    const validClone: DraftCaseVersion = {
      id: 'ver-02',
      caseId: 'case-001',
      versionLabel: 'v2.3',
      sourceVersionId: 'ver-01',
      publicationStatus: 'draft',
      isImmutable: false,
      publishedAt: null,
      publishedBy: null,
      snapshotId: null,
      createdAt: '2026-12-12T11:00:00.000Z',
      updatedAt: '2026-12-12T11:00:00.000Z',
    };

    expect(validateCloneToDraftInvariants(publishedSource, validClone).valid).toBe(true);

    const badClone: DraftCaseVersion = {
      ...validClone,
      id: 'ver-01',
      sourceVersionId: 'wrong-source',
    };
    const res = validateCloneToDraftInvariants(publishedSource, badClone);
    expect(res.valid).toBe(false);
    expect(res.issues.map((i) => i.code)).toEqual([
      'CLONE_REUSED_VERSION_ID',
      'CLONE_SOURCE_LINEAGE_MISMATCH',
    ]);
  });
});

describe('validateCaseVersionForPublish — unified 5-category report', () => {
  it('passes cleanly when all 5 categories satisfy live_gameplay rules', () => {
    const report = validateCaseVersionForPublish(makeValidPublishInput());
    expect(report.canPublish).toBe(true);
    expect(report.issues).toHaveLength(0);
    expect(report.summary.structural.errors).toBe(0);
    expect(report.summary.reference.errors).toBe(0);
    expect(report.summary.unlock_dependency.errors).toBe(0);
    expect(report.summary.asset_readiness.errors).toBe(0);
    expect(report.summary.security.errors).toBe(0);
  });

  it('allows publishing catalogue_preview with placeholder asset warning only', () => {
    const input = makeValidPublishInput({ releaseTarget: 'catalogue_preview' });
    const placeholderAssets = input.assets.map((a) => ({
      ...a,
      status: 'TODO' as const,
      storageKey: null,
      approvedBy: null,
    }));

    const report = validateCaseVersionForPublish({
      ...input,
      assets: placeholderAssets,
    });
    expect(report.canPublish).toBe(true);
    expect(report.summary.asset_readiness.errors).toBe(0);
    expect(report.summary.asset_readiness.warnings).toBe(2);
  });

  it('blocks publishing when Owner-only, authoring, or brand-new unknown fields leak into publicSnapshotPayload', () => {
    const base = makeValidPublishInput();
    const baseSnap = base.publicSnapshotPayload as { caseDetail: Record<string, unknown> };
    const report = validateCaseVersionForPublish({
      ...base,
      publicSnapshotPayload: {
        caseDetail: {
          ...baseSnap.caseDetail,
          brandNewSecretField: 'not-in-forbidden-list',
        },
      },
    });

    expect(report.canPublish).toBe(false);
    expect(report.summary.security.errors).toBeGreaterThan(0);
    expect(report.issues.some((i) => i.code === 'UNEXPECTED_KEY')).toBe(true);
  });

  it('blocks publishing directly from draft or with duplicate versionLabel or missing references', () => {
    const base = makeValidPublishInput();
    const report = validateCaseVersionForPublish({
      ...base,
      caseVersion: { ...base.caseVersion, publicationStatus: 'draft' },
      existingVersionLabelsInCase: ['v2.2'],
      answerKeys: [
        {
          missionId: 'm-999',
          caseVersionId: 'ver-02',
          expectedSuspectIds: ['char-999'],
          expectedEvidenceCodes: ['EV999'],
          expectedConclusionId: null,
          ownerSolutionNotes: 'bad refs',
        },
      ],
    });
    expect(report.canPublish).toBe(false);
    expect(report.summary.structural.errors).toBeGreaterThanOrEqual(2);
    expect(report.summary.reference.errors).toBeGreaterThanOrEqual(3);
  });

  it('F-01 regression: rejects unknown runtime PublicationStatus and malformed inputs without throwing TypeError', () => {
    const unknownStatus = 'corrupted_status' as unknown as PublishValidationInput['caseVersion']['publicationStatus'];
    expect(canMutateVersion(unknownStatus)).toBe(false);

    const badTransition = validateVersionTransition(unknownStatus, 'published');
    expect(badTransition.valid).toBe(false);
    expect(badTransition.issues[0]?.code).toBe('INVALID_PUBLICATION_STATUS');

    const badLabels = validateVersionLabelUniqueness(
      'v2.4',
      null as unknown as readonly string[],
    );
    expect(badLabels.valid).toBe(false);
    expect(badLabels.issues[0]?.code).toBe('INVALID_EXISTING_LABELS');

    const badClone = validateCloneToDraftInvariants(
      null as unknown as PublishedCaseVersion,
      null as unknown as DraftCaseVersion,
    );
    expect(badClone.valid).toBe(false);
    expect(badClone.issues[0]?.code).toBe('INVALID_PLAIN_OBJECT');

    const nullReport = validateCaseVersionForPublish(
      null as unknown as PublishValidationInput,
    );
    expect(nullReport.canPublish).toBe(false);
    expect(nullReport.summary.structural.errors).toBeGreaterThan(0);

    const base = makeValidPublishInput();
    const malformedReport = validateCaseVersionForPublish({
      ...base,
      caseVersion: {
        ...base.caseVersion,
        publicationStatus: unknownStatus,
      },
      caseMetadata: {
        ...base.caseMetadata,
        publicBriefing: 'not-an-array' as unknown as readonly string[],
      },
      missions: [],
      evidenceItems: [
        {
          ...base.evidenceItems[0],
          assetIds: 'not-an-array' as unknown as string[],
        },
      ],
      answerKeys: [
        {
          ...base.answerKeys[0],
          expectedSuspectIds: null as unknown as string[],
          expectedEvidenceCodes: null as unknown as string[],
        },
      ],
      unlockRules: null as unknown as readonly unknown[],
    });

    expect(malformedReport.canPublish).toBe(false);
    expect(
      malformedReport.issues.some((i) => i.code === 'INVALID_PUBLICATION_STATUS'),
    ).toBe(true);
    expect(
      malformedReport.issues.some((i) => i.code === 'STRUCT_MIN_ENTITY_COUNTS'),
    ).toBe(true);
    expect(
      malformedReport.issues.some((i) => i.code === 'INVALID_ARRAY_TYPE'),
    ).toBe(true);
  });
});
