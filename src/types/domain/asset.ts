/**
 * Asset Player-Safe Domain Contracts (Task A1 / Remediation R1 / Isolated in A6.1 Remediation).
 *
 * Aligned with the project asset registry and design guUIDELINES.md, and DEC-003:
 * - Approved mission-gated assets remain private and require server-authorized short-lived signed URLs.
 * - AssetRecord (internal manifest/DB record) lives exclusively in '@/types/domain/ownerContracts'
 *   and '@/types/domain/owner' — never exported from this Player-safe module.
 * - PlayerAssetRef distinguishes public_static (expiresAt: null) from private_signed (required expiresAt).
 */

export type AssetCategory = 'character' | 'scene' | 'evidence' | 'ui' | 'audio';

export type PlayerAssetDeliveryType = 'public_static' | 'private_signed';

interface BasePlayerAssetRef {
  readonly assetId: string;
  readonly category: AssetCategory;
  readonly deliveryUrl: string;
  readonly altText: string;
}

/**
 * PUBLIC: Static public asset delivery reference (catalogue cover, public UI, public portraits).
 */
export interface PublicPlayerAssetRef extends BasePlayerAssetRef {
  readonly deliveryType: 'public_static';
  readonly expiresAt: null;
}

/**
 * USER_PRIVATE: Mission-gated private signed asset delivery reference (DEC-003).
 * Always requires a short-lived ISO-8601 expiresAt timestamp.
 */
export interface PrivatePlayerAssetRef extends BasePlayerAssetRef {
  readonly deliveryType: 'private_signed';
  readonly expiresAt: string;
}

/**
 * Unified Player-safe asset delivery contract.
 * Owner-only assets must NEVER be mapped to PlayerAssetRef.
 */
export type PlayerAssetRef = PublicPlayerAssetRef | PrivatePlayerAssetRef;

