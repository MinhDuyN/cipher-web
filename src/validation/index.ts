/**
 * Shared Runtime Validation Foundation barrel (Task A5.1).
 *
 * Exports only reusable validation contracts and pure primitives.
 * Does NOT expose Owner-only domain contracts.
 */

export {
  createIssue,
  hasErrors,
  mergeIssues,
  validationFailure,
  validationSuccess,
} from '@/validation/validationTypes';
export type {
  ValidationIssue,
  ValidationResult,
  ValidationSeverity,
} from '@/validation/validationTypes';

export {
  detectForbiddenKeys,
  isPlainObject,
  validateAllowlistKeys,
  validateIdentifier,
  validateNonEmptyString,
  validatePlainObject,
  validateSafeHttpsUrl,
} from '@/validation/primitives';
export type {
  ForbiddenKeysOptions,
  IdentifierOptions,
  NonEmptyStringOptions,
} from '@/validation/primitives';
