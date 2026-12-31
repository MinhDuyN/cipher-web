import type { PublicCharacterProfile } from '@/types/domain/character';
import type { PublicPlayerAssetRef } from '@/types/domain/asset';

/**
 * Case & CaseVersion Player-Safe Domain Contracts (Task A1 / Isolated in A6.1 Remediation).
 *
 * Separation rules:
 * - PublicCaseSummary / PublicCaseDetail: PUBLIC (Player-safe, non-spoiler).
 * - Owner-only authoring contracts (CaseRecord, CaseVersionSummary) live exclusively
 *   in '@/types/domain/ownerContracts' and are re-exported via '@/types/domain/owner'.
 */

/** Public catalogue visibility shown on the Player Website. */
export type CaseCatalogueStatus = 'available' | 'preview' | 'coming_soon' | 'paused';

/** Authoring & release lifecycle of a CaseVersion. */
export type PublicationStatus = 'draft' | 'review' | 'published' | 'archived';

export type CaseDifficulty = 'standard' | 'challenging' | 'advanced';

export interface CaseMetrics {
  characterCount?: number;
  missionCount?: number;
  evidenceCount?: number;
  estimatedDuration: string;
}

/**
 * PUBLIC: Minimal published version reference safe to expose to players.
 */
export interface PublicCaseVersionRef {
  versionId: string;
  versionLabel: string;
  publishedAt: string;
}

/**
 * PUBLIC: Player-safe case summary for Homepage and Catalogue.
 * Must never contain draft content, answer keys, culprit hints, or owner notes.
 */
export interface PublicCaseSummary {
  id: string;
  slug: string;
  code: string;
  title: string;
  subtitle?: string;
  version?: string;
  status: CaseCatalogueStatus;
  difficulty: CaseDifficulty;
  locationLabel: string;
  eraLabel: string;
  teaser: string;
  coverCaption: string;
  coverAssetHint: string;
  coverAssetUrl?: string;
  coverAsset?: PublicPlayerAssetRef;
  featured?: boolean;
  tags: string[];
  metrics: CaseMetrics;
}

/**
 * PUBLIC: Player-safe case detail page contract (non-spoiler).
 */
export interface PublicCaseDetail extends PublicCaseSummary {
  publicBriefing: string[];
  investigationScope: string[];
  publicCharacters: PublicCharacterProfile[];
  playModesNotice: {
    supportedNow: string;
    guestNote: string;
    accountNote: string;
  };
  canonNotice?: string;
  /** Báo trước nội dung có thể gây sốc, hiện ngay trên nút bắt đầu. */
  contentNotice?: string;
}
