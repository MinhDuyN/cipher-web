import {
  createIssue,
  validationFailure,
  validationSuccess,
  type ValidationIssue,
  type ValidationResult,
} from '@/validation/validationTypes';

/**
 * Reusable Pure TypeScript Runtime Validation Primitives (Task A5.1 / A5.1.1).
 *
 * Principles:
 * - Never trust compile-time TypeScript types at runtime boundaries.
 * - Handle null, undefined, symbols, arrays, and unexpected runtime values safely.
 * - Never silently coerce invalid types (e.g., numbers are never coerced to strings).
 * - Deterministic, zero network calls, zero browser-specific dependencies.
 */

const IDENTIFIER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const DEFAULT_MAX_IDENTIFIER_LENGTH = 128;
const DEFAULT_MAX_SCAN_DEPTH = 16;

function joinPath(base: string, segment: string): string {
  if (!base) return segment;
  return `${base}.${segment}`;
}

function toKeySet(keys: ReadonlySet<string> | readonly string[]): ReadonlySet<string> {
  return keys instanceof Set ? keys : new Set(keys);
}

function isNonNegativeInteger(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}

function isPositiveInteger(value: number): boolean {
  return Number.isInteger(value) && value >= 1;
}

function isScannableContainer(value: unknown): value is Record<string, unknown> | unknown[] {
  return Array.isArray(value) || isPlainObject(value);
}

/**
 * Runtime type guard for plain JavaScript objects ({} or Object.create(null)).
 * Rejects null, primitives, arrays, functions, Date, RegExp, Map, Set, and class instances.
 */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function validatePlainObject(
  value: unknown,
  path = '',
): ValidationResult<Record<string, unknown>> {
  if (!isPlainObject(value)) {
    return validationFailure([
      createIssue(
        'INVALID_PLAIN_OBJECT',
        'error',
        path,
        'Expected a plain object.',
      ),
    ]);
  }
  return validationSuccess(value);
}

export interface NonEmptyStringOptions {
  readonly minLength?: number;
  readonly maxLength?: number;
}

export function validateNonEmptyString(
  value: unknown,
  path = '',
  options?: NonEmptyStringOptions,
): ValidationResult<string> {
  if (options?.minLength !== undefined && !isNonNegativeInteger(options.minLength)) {
    return validationFailure([
      createIssue(
        'INVALID_VALIDATION_OPTION',
        'error',
        path,
        'minLength must be a finite non-negative integer.',
      ),
    ]);
  }

  if (options?.maxLength !== undefined && !isNonNegativeInteger(options.maxLength)) {
    return validationFailure([
      createIssue(
        'INVALID_VALIDATION_OPTION',
        'error',
        path,
        'maxLength must be a finite non-negative integer.',
      ),
    ]);
  }

  if (
    options?.minLength !== undefined &&
    options?.maxLength !== undefined &&
    options.minLength > options.maxLength
  ) {
    return validationFailure([
      createIssue(
        'INVALID_VALIDATION_OPTION',
        'error',
        path,
        'minLength must not be greater than maxLength.',
      ),
    ]);
  }

  if (typeof value !== 'string') {
    return validationFailure([
      createIssue(
        'INVALID_STRING_TYPE',
        'error',
        path,
        'Expected a string value.',
      ),
    ]);
  }

  if (value.trim().length === 0) {
    return validationFailure([
      createIssue(
        'EMPTY_STRING',
        'error',
        path,
        'String must not be empty or whitespace-only.',
      ),
    ]);
  }

  // Consistent length measurement: original string length for both minLength and maxLength.
  if (options?.minLength !== undefined && value.length < options.minLength) {
    return validationFailure([
      createIssue(
        'STRING_TOO_SHORT',
        'error',
        path,
        `String length must be at least ${options.minLength} characters.`,
      ),
    ]);
  }

  if (options?.maxLength !== undefined && value.length > options.maxLength) {
    return validationFailure([
      createIssue(
        'STRING_TOO_LONG',
        'error',
        path,
        `String length must not exceed ${options.maxLength} characters.`,
      ),
    ]);
  }

  return validationSuccess(value);
}

export interface IdentifierOptions {
  readonly maxLength?: number;
}

/**
 * Validates canonical/domain identifiers (e.g., 'case-001', 'EV001', 'CASE_001', 'm-01').
 * Rejects leading/trailing whitespace, spaces, path separators, and non-ASCII characters.
 */
export function validateIdentifier(
  value: unknown,
  path = '',
  options?: IdentifierOptions,
): ValidationResult<string> {
  const maxLength = options?.maxLength ?? DEFAULT_MAX_IDENTIFIER_LENGTH;
  if (!isPositiveInteger(maxLength)) {
    return validationFailure([
      createIssue(
        'INVALID_VALIDATION_OPTION',
        'error',
        path,
        'maxLength must be a finite positive integer.',
      ),
    ]);
  }

  if (typeof value !== 'string') {
    return validationFailure([
      createIssue(
        'INVALID_IDENTIFIER_TYPE',
        'error',
        path,
        'Expected an identifier string.',
      ),
    ]);
  }

  if (value.length === 0) {
    return validationFailure([
      createIssue(
        'EMPTY_IDENTIFIER',
        'error',
        path,
        'Identifier must not be empty.',
      ),
    ]);
  }

  if (value.length > maxLength) {
    return validationFailure([
      createIssue(
        'IDENTIFIER_TOO_LONG',
        'error',
        path,
        `Identifier length must not exceed ${maxLength} characters.`,
      ),
    ]);
  }

  if (!IDENTIFIER_PATTERN.test(value)) {
    return validationFailure([
      createIssue(
        'INVALID_IDENTIFIER_FORMAT',
        'error',
        path,
        'Identifier must start with an alphanumeric character and contain only A-Z, a-z, 0-9, "_" or "-".',
      ),
    ]);
  }

  return validationSuccess(value);
}

/**
 * Validates a safe absolute HTTPS URL.
 * Rejects HTTP, javascript:, data:, file:, blob:, ftp:, malformed URLs,
 * leading/trailing whitespace, control characters, and embedded credentials.
 */
export function validateSafeHttpsUrl(
  value: unknown,
  path = '',
): ValidationResult<string> {
  if (typeof value !== 'string') {
    return validationFailure([
      createIssue(
        'INVALID_URL_TYPE',
        'error',
        path,
        'Expected a URL string.',
      ),
    ]);
  }

  if (value.length === 0 || value.trim() !== value) {
    return validationFailure([
      createIssue(
        'MALFORMED_URL',
        'error',
        path,
        'URL must not be empty or contain leading/trailing whitespace.',
      ),
    ]);
  }

  // Reject ASCII control characters and whitespace inside URL
  if (/[\u0000-\u001F\u007F\s]/.test(value)) {
    return validationFailure([
      createIssue(
        'MALFORMED_URL',
        'error',
        path,
        'URL must not contain control characters or whitespace.',
      ),
    ]);
  }

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return validationFailure([
      createIssue(
        'MALFORMED_URL',
        'error',
        path,
        'Value is not a valid absolute URL.',
      ),
    ]);
  }

  if (parsed.protocol !== 'https:') {
    return validationFailure([
      createIssue(
        'UNSAFE_URL_SCHEME',
        'error',
        path,
        `URL must use the https: scheme (received "${parsed.protocol}").`,
      ),
    ]);
  }

  if (parsed.username !== '' || parsed.password !== '') {
    return validationFailure([
      createIssue(
        'URL_CREDENTIALS_FORBIDDEN',
        'error',
        path,
        'URL must not contain embedded username or password credentials.',
      ),
    ]);
  }

  if (parsed.hostname.length === 0) {
    return validationFailure([
      createIssue(
        'MALFORMED_URL',
        'error',
        path,
        'URL must contain a valid hostname.',
      ),
    ]);
  }

  return validationSuccess(value);
}

export interface ForbiddenKeysOptions {
  readonly recursive?: boolean;
  readonly maxDepth?: number;
}

/**
 * Detects forbidden keys on a plain object (and optionally nested plain objects/arrays).
 * - Uses an ancestor-path Set<object> to detect circular references without rejecting shared DAG nodes.
 * - Only nested containers (plain objects and arrays) consume recursive depth; primitive leaves do not.
 * - Validates maxDepth as a finite non-negative integer.
 */
export function detectForbiddenKeys(
  value: unknown,
  forbiddenKeys: ReadonlySet<string> | readonly string[],
  path = '',
  options?: ForbiddenKeysOptions,
): ValidationResult<Record<string, unknown>> {
  const maxDepth = options?.maxDepth ?? DEFAULT_MAX_SCAN_DEPTH;
  if (!isNonNegativeInteger(maxDepth)) {
    return validationFailure([
      createIssue(
        'INVALID_VALIDATION_OPTION',
        'error',
        path,
        'maxDepth must be a finite non-negative integer.',
      ),
    ]);
  }

  const objectCheck = validatePlainObject(value, path);
  if (!objectCheck.valid || !objectCheck.value) {
    return objectCheck;
  }

  const forbiddenSet = toKeySet(forbiddenKeys);
  const recursive = options?.recursive ?? false;
  const issues: ValidationIssue[] = [];
  const ancestors = new Set<object>();

  function visitChild(child: unknown, childPath: string, nextDepth: number): void {
    if (!isScannableContainer(child)) {
      return;
    }

    if (ancestors.has(child)) {
      issues.push(
        createIssue(
          'CIRCULAR_REFERENCE_DETECTED',
          'error',
          childPath,
          'Circular object reference detected during forbidden-key scan.',
        ),
      );
      return;
    }

    if (nextDepth > maxDepth) {
      issues.push(
        createIssue(
          'MAX_SCAN_DEPTH_EXCEEDED',
          'error',
          childPath,
          `Object nesting exceeded maximum scan depth of ${maxDepth}.`,
        ),
      );
      return;
    }

    scanContainer(child, childPath, nextDepth);
  }

  function scanContainer(
    container: Record<string, unknown> | unknown[],
    currentPath: string,
    depth: number,
  ): void {
    ancestors.add(container);
    try {
      if (Array.isArray(container)) {
        for (let i = 0; i < container.length; i += 1) {
          visitChild(container[i], `${currentPath}[${i}]`, depth + 1);
        }
        return;
      }

      for (const key of Object.keys(container)) {
        const nextPath = joinPath(currentPath, key);
        if (forbiddenSet.has(key)) {
          issues.push(
            createIssue(
              'FORBIDDEN_KEY_DETECTED',
              'error',
              nextPath,
              `Forbidden key "${key}" is not allowed at this boundary.`,
            ),
          );
        }
        if (recursive) {
          visitChild(container[key], nextPath, depth + 1);
        }
      }
    } finally {
      ancestors.delete(container);
    }
  }

  scanContainer(objectCheck.value, path, 0);

  if (issues.length > 0) {
    return validationFailure(issues);
  }
  return validationSuccess(objectCheck.value);
}

/**
 * Validates that every own enumerable key of a plain object belongs to allowedKeys.
 * Rejects any unexpected extra key without mutating the input object.
 */
export function validateAllowlistKeys(
  value: unknown,
  allowedKeys: ReadonlySet<string> | readonly string[],
  path = '',
): ValidationResult<Record<string, unknown>> {
  const objectCheck = validatePlainObject(value, path);
  if (!objectCheck.valid || !objectCheck.value) {
    return objectCheck;
  }

  const allowedSet = toKeySet(allowedKeys);
  const issues: ValidationIssue[] = [];

  for (const key of Object.keys(objectCheck.value)) {
    if (!allowedSet.has(key)) {
      issues.push(
        createIssue(
          'UNEXPECTED_KEY',
          'error',
          joinPath(path, key),
          `Key "${key}" is not permitted by allowlist.`,
        ),
      );
    }
  }

  if (issues.length > 0) {
    return validationFailure(issues);
  }
  return validationSuccess(objectCheck.value);
}
