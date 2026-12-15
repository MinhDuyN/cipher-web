import { describe, expect, it } from 'vitest';
import type { AssetRecord } from '@/types/domain/owner';
import {
  getValidatedAssetDeliveryUrl,
  isAssetApproved,
  isAssetReady,
  validateAssetRecord,
  validatePlayerAssetRef,
} from '@/validation/assetValidator';

function makeAsset(overrides: Partial<AssetRecord> = {}): AssetRecord {
  return {
    id: 'asset-001',
    assetCode: 'EV001_IMG',
    filename: 'ev001-door-frame.webp',
    category: 'evidence',
    caseId: 'case-001',
    caseVersionId: 'case-001-v2-2',
    visibility: 'mission_gated',
    storageClass: 'private_object',
    storageKey: 'cases/case-001/v2-2/ev001-door-frame.webp',
    evidenceId: 'ev-01',
    unlockRuleId: 'rule-01',
    status: 'APPROVED',
    dimensions: '1600x1000',
    format: 'webp',
    approvedBy: 'owner-duy',
    notes: null,
    ...overrides,
  };
}

describe('assetValidator — readiness vs approval & DEC-003', () => {
  it('accepts a ready and approved mission_gated private_object asset for live_gameplay', () => {
    const asset = makeAsset();
    expect(isAssetApproved(asset)).toBe(true);
    expect(isAssetReady(asset)).toBe(true);

    const res = validateAssetRecord(asset, 'assets[0]', {
      releaseTarget: 'live_gameplay',
    });
    expect(res.valid).toBe(true);
    expect(res.issues).toHaveLength(0);
  });

  it('treats readiness and approval as independent conditions (EXPORTED without approvedBy is NOT approved)', () => {
    const exportedUnapproved = makeAsset({
      status: 'EXPORTED',
      approvedBy: null,
    });
    expect(isAssetReady(exportedUnapproved)).toBe(true);
    expect(isAssetApproved(exportedUnapproved)).toBe(false);

    const res = validateAssetRecord(exportedUnapproved, 'assets[0]', {
      releaseTarget: 'live_gameplay',
    });
    expect(res.valid).toBe(false);
    expect(res.issues.map((i) => i.code)).toEqual(['ASSET_NOT_APPROVED']);
    expect(res.issues[0]?.path).toBe('assets[0].approvedBy');
  });

  it('rejects APPROVED asset missing storageKey as ASSET_NOT_READY in live_gameplay', () => {
    const approvedNotReady = makeAsset({
      status: 'APPROVED',
      approvedBy: 'owner-duy',
      storageKey: null,
    });
    expect(isAssetApproved(approvedNotReady)).toBe(true);
    expect(isAssetReady(approvedNotReady)).toBe(false);

    const res = validateAssetRecord(approvedNotReady, 'assets[1]', {
      releaseTarget: 'live_gameplay',
    });
    expect(res.valid).toBe(false);
    expect(res.issues.map((i) => i.code)).toEqual(['ASSET_NOT_READY']);
    expect(res.issues[0]?.path).toBe('assets[1].storageKey');
  });

  it('allows placeholder assets with warning in catalogue_preview but blocks in live_gameplay', () => {
    const placeholder = makeAsset({
      visibility: 'public',
      storageClass: 'public_static',
      status: 'TODO',
      storageKey: null,
      approvedBy: null,
    });

    const previewRes = validateAssetRecord(placeholder, 'assets[0]', {
      releaseTarget: 'catalogue_preview',
    });
    expect(previewRes.valid).toBe(true);
    expect(previewRes.issues).toHaveLength(1);
    expect(previewRes.issues[0]?.severity).toBe('warning');
    expect(previewRes.issues[0]?.code).toBe('ASSET_PLACEHOLDER_ALLOWED_IN_PREVIEW');

    const liveRes = validateAssetRecord(placeholder, 'assets[0]', {
      releaseTarget: 'live_gameplay',
    });
    expect(liveRes.valid).toBe(false);
    expect(liveRes.issues.map((i) => i.code)).toEqual([
      'ASSET_NOT_APPROVED',
      'ASSET_NOT_READY',
    ]);
  });

  it('enforces DEC-003 visibility x storageClass compatibility matrix even in catalogue_preview', () => {
    const gatedPublic = makeAsset({
      visibility: 'mission_gated',
      storageClass: 'public_static',
    });
    expect(
      validateAssetRecord(gatedPublic, 'a', { releaseTarget: 'catalogue_preview' })
        .issues[0]?.code,
    ).toBe('ASSET_DEC003_STORAGE_VIOLATION');

    const ownerPublic = makeAsset({
      visibility: 'owner_only',
      storageClass: 'public_static',
    });
    expect(validateAssetRecord(ownerPublic, 'a').issues[0]?.code).toBe(
      'ASSET_OWNER_ONLY_PUBLIC_STORAGE',
    );

    const publicPrivate = makeAsset({
      visibility: 'public',
      storageClass: 'private_object',
    });
    expect(validateAssetRecord(publicPrivate, 'a').issues[0]?.code).toBe(
      'ASSET_PUBLIC_STORAGE_MISMATCH',
    );

    const ownerLocal = makeAsset({
      visibility: 'owner_only',
      storageClass: 'local_source_only',
      storageKey: null,
      approvedBy: null,
    });
    expect(
      validateAssetRecord(ownerLocal, 'a', { releaseTarget: 'live_gameplay' }).valid,
    ).toBe(true);
  });

  it('rejects local filesystem paths in filename and storageKey', () => {
    const winPath = makeAsset({ storageKey: 'D:\\Cipher\\private\\ev001.jpg' });
    expect(validateAssetRecord(winPath, 'a').issues[0]?.code).toBe(
      'ASSET_LOCAL_PATH_FORBIDDEN',
    );

    const traversal = makeAsset({ filename: '../../secret.png' });
    expect(validateAssetRecord(traversal, 'a').issues[0]?.code).toBe(
      'ASSET_LOCAL_PATH_FORBIDDEN',
    );
  });
});

describe('validatePlayerAssetRef & getValidatedAssetDeliveryUrl — R1 unified contract', () => {
  const fixedNow = Date.parse('2026-12-12T12:00:00.000Z');

  it('accepts valid public_static PlayerAssetRef with HTTPS URL and null expiresAt', () => {
    const ref = {
      assetId: 'asset-cover-01',
      category: 'ui',
      deliveryType: 'public_static',
      deliveryUrl: 'https://cdn.cipher.example/public/case-001-cover.webp',
      expiresAt: null,
      altText: 'Ảnh bìa vụ án CASE_001',
    };
    const res = validatePlayerAssetRef(ref, 'cover', { expectedVisibility: 'public' });
    expect(res.valid).toBe(true);
    expect(res.value).not.toBe(ref);
    expect(getValidatedAssetDeliveryUrl(ref)).toBe(ref.deliveryUrl);
  });

  it('accepts valid short-lived private_signed PlayerAssetRef', () => {
    const ref = {
      assetId: 'asset-ev001',
      category: 'evidence',
      deliveryType: 'private_signed',
      deliveryUrl: 'https://storage.cipher.example/object/sign/ev001?token=xyz',
      expiresAt: '2026-12-12T12:15:00.000Z',
      altText: 'Ảnh hiện trường EV001',
    };
    const res = validatePlayerAssetRef(ref, 'ev001', {
      expectedVisibility: 'mission_gated',
      nowMs: fixedNow,
    });
    expect(res.valid).toBe(true);
    expect(getValidatedAssetDeliveryUrl(ref, { nowMs: fixedNow })).toBe(ref.deliveryUrl);
  });

  it('accepts same-origin public and signed session-gated asset endpoints', () => {
    const publicRef = {
      assetId: 'nv1-1',
      category: 'character',
      deliveryType: 'public_static',
      deliveryUrl: '/api/assets/public/case-next/nv1-1',
      expiresAt: null,
      altText: 'Chân dung nhân vật',
    };
    const privateRef = {
      assetId: 'ev19-2',
      category: 'scene',
      deliveryType: 'private_signed',
      deliveryUrl: `/api/sessions/session-01/assets/ev19-2?expires=${fixedNow + 900_000}&token=${'a'.repeat(64)}`,
      expiresAt: new Date(fixedNow + 900_000).toISOString(),
      altText: 'Ảnh chứng cứ',
    };

    expect(validatePlayerAssetRef(publicRef, 'portrait', {
      expectedVisibility: 'public',
    }).valid).toBe(true);
    expect(validatePlayerAssetRef(privateRef, 'evidence', {
      expectedVisibility: 'mission_gated',
      nowMs: fixedNow,
    }).valid).toBe(true);
    expect(getValidatedAssetDeliveryUrl(privateRef, { nowMs: fixedNow })).toBe(privateRef.deliveryUrl);
  });

  it('rejects unrecognized relative URLs rather than treating them as asset delivery', () => {
    const ref = {
      assetId: 'asset-ev001',
      category: 'evidence',
      deliveryType: 'public_static',
      deliveryUrl: '/files/../private/ev001.png',
      expiresAt: null,
      altText: 'EV001',
    };

    expect(validatePlayerAssetRef(ref, 'evidence').valid).toBe(false);
    expect(getValidatedAssetDeliveryUrl(ref)).toBeNull();
  });

  it('requires internal asset endpoint visibility to match its delivery type', () => {
    const ref = {
      assetId: 'ev19-2',
      category: 'evidence',
      deliveryType: 'public_static',
      deliveryUrl: '/api/sessions/session-01/assets/ev19-2?expires=1797077700000&token=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      expiresAt: null,
      altText: 'Ảnh chứng cứ',
    };

    expect(validatePlayerAssetRef(ref, 'evidence').issues[0]?.code)
      .toBe('ASSET_DELIVERY_URL_MISMATCH');
  });

  it('rejects owner_only, mismatched deliveryType, missing/expired/too-long expiry, HTTP, storage keys, local paths, and unknown fields', () => {
    expect(
      validatePlayerAssetRef({}, 'ref', { expectedVisibility: 'owner_only' }).issues[0]
        ?.code,
    ).toBe('OWNER_ONLY_ASSET_FORBIDDEN_FOR_PLAYER');

    expect(
      validatePlayerAssetRef(
        {
          assetId: 'asset-ev001',
          category: 'evidence',
          deliveryType: 'public_static',
          deliveryUrl: 'https://cdn.cipher.example/ev001.webp',
          expiresAt: null,
          altText: 'EV001',
        },
        'ref',
        { expectedVisibility: 'mission_gated', nowMs: fixedNow },
      ).issues[0]?.code,
    ).toBe('ASSET_DEC003_DELIVERY_MISMATCH');

    expect(
      validatePlayerAssetRef(
        {
          assetId: 'asset-ev001',
          category: 'evidence',
          deliveryType: 'private_signed',
          deliveryUrl: 'https://storage.cipher.example/sign/ev001?token=xyz',
          expiresAt: null,
          altText: 'EV001',
        },
        'ref',
        { nowMs: fixedNow },
      ).issues[0]?.code,
    ).toBe('PRIVATE_ASSET_MISSING_EXPIRY');

    const expiredRef = {
      assetId: 'asset-ev001',
      category: 'evidence',
      deliveryType: 'private_signed',
      deliveryUrl: 'https://storage.cipher.example/sign/ev001?token=xyz',
      expiresAt: '2026-12-12T11:59:00.000Z',
      altText: 'EV001',
    };
    expect(
      validatePlayerAssetRef(expiredRef, 'ref', { nowMs: fixedNow }).issues[0]?.code,
    ).toBe('PRIVATE_ASSET_EXPIRED');
    expect(getValidatedAssetDeliveryUrl(expiredRef, { nowMs: fixedNow })).toBeNull();

    expect(
      validatePlayerAssetRef(
        {
          assetId: 'asset-ev001',
          category: 'evidence',
          deliveryType: 'private_signed',
          deliveryUrl: 'https://storage.cipher.example/sign/ev001?token=xyz',
          expiresAt: '2026-12-20T12:00:00.000Z',
          altText: 'EV001',
        },
        'ref',
        { nowMs: fixedNow },
      ).issues[0]?.code,
    ).toBe('PRIVATE_ASSET_EXPIRY_TOO_LONG');

    expect(
      validatePlayerAssetRef(
        {
          assetId: 'asset-ev001',
          category: 'evidence',
          deliveryType: 'public_static',
          deliveryUrl: 'http://insecure.cipher.example/ev001.webp',
          expiresAt: null,
          altText: 'EV001',
        },
        'ref',
      ).issues[0]?.code,
    ).toBe('UNSAFE_URL_SCHEME');

    expect(
      validatePlayerAssetRef(
        {
          assetId: 'asset-ev001',
          category: 'evidence',
          deliveryType: 'private_signed',
          deliveryUrl: 'private/cases/case-001/ev001.webp',
          expiresAt: '2026-12-12T12:15:00.000Z',
          altText: 'EV001',
        },
        'ref',
        { nowMs: fixedNow },
      ).issues[0]?.code,
    ).toBe('ASSET_STORAGE_KEY_LEAK');

    expect(
      validatePlayerAssetRef(
        {
          assetId: 'asset-ev001',
          category: 'evidence',
          deliveryType: 'private_signed',
          deliveryUrl: 'D:\\Cipher\\private\\ev001.webp',
          expiresAt: '2026-12-12T12:15:00.000Z',
          altText: 'EV001',
        },
        'ref',
        { nowMs: fixedNow },
      ).issues[0]?.code,
    ).toBe('ASSET_LOCAL_PATH_LEAK');

    expect(
      validatePlayerAssetRef(
        {
          assetId: 'asset-ev001',
          category: 'evidence',
          deliveryType: 'private_signed',
          deliveryUrl: 'https://storage.cipher.example/sign/ev001?token=xyz',
          expiresAt: '2026-12-12T12:15:00.000Z',
          altText: 'EV001',
          brandNewUnknownField: 'leak',
        },
        'ref',
        { nowMs: fixedNow },
      ).issues[0]?.code,
    ).toBe('UNEXPECTED_KEY');
  });
});
