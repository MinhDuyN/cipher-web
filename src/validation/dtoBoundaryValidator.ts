/**
 * Player-Safe DTO Boundary Compatibility Barrel (Task A6.1 Remediation R2).
 *
 * Security rule:
 * - Re-exports ONLY Player-safe validators from '@/validation/playerDtoValidator'.
 * - Contains ZERO Owner-only exports or imports, eliminating any bypass path to
 *   Owner/System projections or OWNER_FORBIDDEN_FIELDS.
 * - Owner-only projections and snapshot validation live exclusively in
 *   '@/validation/ownerDtoProjection' (re-exported via '@/validation/owner').
 */

export {
  MAX_SUBMISSION_EVIDENCE_IDS,
  MAX_SUBMISSION_NOTE_LENGTH,
  validateMissionSubmissionRequest,
  validatePlayerEvidenceDTO,
  validatePlayerMissionDTO,
} from '@/validation/playerDtoValidator';
export type { ValidatePlayerEvidenceOptions } from '@/validation/playerDtoValidator';
