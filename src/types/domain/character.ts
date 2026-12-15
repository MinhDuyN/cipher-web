import type { PublicPlayerAssetRef } from '@/types/domain/asset';

/**
 * Character Player-Safe Domain Contracts (Task A1 / Isolated in A6.1 Remediation).
 *
 * Contains PUBLIC character profiles only.
 * OWNER_ONLY character truth (OwnerCharacterProfile, CharacterAuthoringRecord)
 * lives exclusively in '@/types/domain/ownerContracts' and '@/types/domain/owner'.
 */

/**
 * PUBLIC: Non-spoiler character profile shown on the public Case Detail page
 * and unlocked player character dossiers.
 */
export interface PublicCharacterProfile {
  id: string;
  caseVersionId?: string;
  code: string;
  displayName: string;
  publicRole: string;
  publicNote: string;
  assetNote: string;
  portraitAssetId?: string | null;
  portraitAssetUrl?: string | null;
  portraitAsset?: PublicPlayerAssetRef | null;
  isCanonPendingSync: boolean;
}
