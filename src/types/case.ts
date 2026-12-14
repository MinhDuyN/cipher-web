import type {
  CaseCatalogueStatus,
  CaseDifficulty,
  CaseMetrics,
  PublicCaseDetail,
  PublicCaseSummary,
} from '@/types/domain/case';
import type { PublicCharacterProfile } from '@/types/domain/character';

/**
 * Player Website public case types (Build 01 compatibility barrel).
 * Standardized domain contracts live in '@/types/domain/*'.
 */
export type CaseStatus = CaseCatalogueStatus;
export type {
  CaseDifficulty,
  CaseMetrics,
  PublicCharacterProfile,
};
export type CaseSummary = PublicCaseSummary;
export type CaseDetail = PublicCaseDetail;

export interface HowToPlayStep {
  stepNumber: string;
  title: string;
  description: string;
  detail: string;
}
