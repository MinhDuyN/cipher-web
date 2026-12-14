/**
 * Shared Runtime Validation Contracts (Task A5.1 / A5.1.1).
 *
 * Pure TypeScript foundation used across subsequent A5 validation stages.
 * Zero production dependencies; zero browser-specific globals.
 *
 * Invariants:
 * - valid === true NEVER coexists with any issue of severity 'error'.
 * - valid === false ALWAYS contains at least one issue of severity 'error'.
 */

export type ValidationSeverity = 'error' | 'warning';

export interface ValidationIssue {
  readonly code: string;
  readonly severity: ValidationSeverity;
  readonly path: string;
  readonly message: string;
}

export interface ValidationResult<T> {
  readonly valid: boolean;
  readonly value?: T;
  readonly issues: readonly ValidationIssue[];
}

export function createIssue(
  code: string,
  severity: ValidationSeverity,
  path: string,
  message: string,
): ValidationIssue {
  return { code, severity, path, message };
}

export function hasErrors(issues: readonly ValidationIssue[]): boolean {
  return issues.some((issue) => issue.severity === 'error');
}

export function validationSuccess<T>(
  value: T,
  issues: readonly ValidationIssue[] = [],
): ValidationResult<T> {
  if (hasErrors(issues)) {
    return validationFailure<T>(issues);
  }
  return {
    valid: true,
    value,
    issues: [...issues],
  };
}

export function validationFailure<T = never>(
  issues: readonly ValidationIssue[],
): ValidationResult<T> {
  const normalizedIssues = hasErrors(issues)
    ? [...issues]
    : [
        ...issues,
        createIssue(
          'VALIDATION_FAILED',
          'error',
          '',
          'Validation failed without a specific error issue.',
        ),
      ];

  return {
    valid: false,
    issues: normalizedIssues,
  };
}

export function mergeIssues(
  ...groups: ReadonlyArray<readonly ValidationIssue[]>
): ValidationIssue[] {
  const merged: ValidationIssue[] = [];
  for (const group of groups) {
    for (const issue of group) {
      merged.push(issue);
    }
  }
  return merged;
}
