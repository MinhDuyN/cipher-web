import { describe, expect, it } from 'vitest';
import {
  createIssue,
  detectForbiddenKeys,
  hasErrors,
  isPlainObject,
  mergeIssues,
  validateAllowlistKeys,
  validateIdentifier,
  validateNonEmptyString,
  validatePlainObject,
  validateSafeHttpsUrl,
  validationFailure,
  validationSuccess,
} from '@/validation';

describe('validationTypes invariants & helpers', () => {
  it('allows validationSuccess with warnings only', () => {
    const warn = createIssue('WARN_TEST', 'warning', 'field', 'Warning message');
    const ok = validationSuccess('ok', [warn]);
    expect(ok.valid).toBe(true);
    expect(ok.value).toBe('ok');
    expect(ok.issues).toEqual([warn]);
    expect(hasErrors(ok.issues)).toBe(false);
  });

  it('converts validationSuccess into failure when error issues are provided', () => {
    const warn = createIssue('WARN_TEST', 'warning', 'field', 'Warning message');
    const err = createIssue('ERR_TEST', 'error', 'field', 'Error message');
    const res = validationSuccess('should-not-expose', [warn, err]);
    expect(res.valid).toBe(false);
    expect(res.value).toBeUndefined();
    expect(res.issues).toEqual([warn, err]);
    expect(hasErrors(res.issues)).toBe(true);
  });

  it('adds predictable VALIDATION_FAILED error when validationFailure receives empty issues', () => {
    const fail = validationFailure<string>([]);
    expect(fail.valid).toBe(false);
    expect(fail.value).toBeUndefined();
    expect(hasErrors(fail.issues)).toBe(true);
    expect(fail.issues).toHaveLength(1);
    expect(fail.issues[0]?.code).toBe('VALIDATION_FAILED');
    expect(fail.issues[0]?.severity).toBe('error');
  });

  it('preserves warnings and adds VALIDATION_FAILED when validationFailure receives warning-only issues', () => {
    const warn = createIssue('WARN_ONLY', 'warning', 'field', 'Advisory warning');
    const fail = validationFailure<string>([warn]);
    expect(fail.valid).toBe(false);
    expect(fail.value).toBeUndefined();
    expect(hasErrors(fail.issues)).toBe(true);
    expect(fail.issues).toHaveLength(2);
    expect(fail.issues[0]).toEqual(warn);
    expect(fail.issues[1]?.code).toBe('VALIDATION_FAILED');
  });

  it('mergeIssues combines groups without mutating source arrays', () => {
    const groupA = [createIssue('WARN_A', 'warning', 'a', 'A')];
    const groupB = [createIssue('ERR_B', 'error', 'b', 'B')];
    const merged = mergeIssues(groupA, groupB);
    expect(merged).toHaveLength(2);
    expect(hasErrors(merged)).toBe(true);
    expect(groupA).toHaveLength(1);
    expect(groupB).toHaveLength(1);
    merged.push(createIssue('EXTRA', 'warning', 'c', 'C'));
    expect(groupA).toHaveLength(1);
    expect(groupB).toHaveLength(1);
  });
});

describe('validateNonEmptyString', () => {
  it('accepts valid non-empty strings without mutating value', () => {
    const result = validateNonEmptyString('CASE_001 — Người được mở cửa', 'title');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('CASE_001 — Người được mở cửa');
    expect(result.issues).toEqual([]);
  });

  it('rejects empty and whitespace-only strings', () => {
    for (const input of ['', ' ', '   \t\n  ']) {
      const result = validateNonEmptyString(input, 'title');
      expect(result.valid).toBe(false);
      expect(result.value).toBeUndefined();
      expect(result.issues[0]?.code).toBe('EMPTY_STRING');
      expect(result.issues[0]?.path).toBe('title');
    }
  });

  it('rejects non-string runtime values without silent coercion', () => {
    for (const input of [null, undefined, 0, 123, true, false, {}, [], Symbol('x'), () => 'a']) {
      const result = validateNonEmptyString(input, 'title');
      expect(result.valid).toBe(false);
      expect(result.issues[0]?.code).toBe('INVALID_STRING_TYPE');
    }
  });

  it('measures minLength and maxLength consistently on original string length', () => {
    // ' a ' has original length 3 (non-empty when trimmed)
    expect(validateNonEmptyString(' a ', 'code', { minLength: 3, maxLength: 3 }).valid).toBe(true);
    expect(validateNonEmptyString(' a ', 'code', { minLength: 4 }).issues[0]?.code).toBe(
      'STRING_TOO_SHORT',
    );
    expect(validateNonEmptyString(' a ', 'code', { maxLength: 2 }).issues[0]?.code).toBe(
      'STRING_TOO_LONG',
    );
    expect(validateNonEmptyString('abc', 'code', { minLength: 3, maxLength: 3 }).valid).toBe(true);
  });

  it('rejects invalid minLength/maxLength options (negative, NaN, Infinity, fractional, impossible range)', () => {
    const invalidOptionSets = [
      { minLength: -1 },
      { maxLength: -1 },
      { minLength: Number.NaN },
      { maxLength: Number.NaN },
      { minLength: Number.POSITIVE_INFINITY },
      { maxLength: Number.POSITIVE_INFINITY },
      { minLength: 1.5 },
      { maxLength: 2.5 },
      { minLength: 5, maxLength: 3 },
    ];
    for (const opts of invalidOptionSets) {
      const res = validateNonEmptyString('valid', 'title', opts);
      expect(res.valid).toBe(false);
      expect(res.issues[0]?.code).toBe('INVALID_VALIDATION_OPTION');
    }
  });
});

describe('validateIdentifier', () => {
  it('accepts canonical Cipher identifiers', () => {
    for (const id of ['case-001', 'CASE_001', 'EV001', 'm-01', 'NV-01', 'a', '0_test-9']) {
      const result = validateIdentifier(id, 'id');
      expect(result.valid).toBe(true);
      expect(result.value).toBe(id);
    }
  });

  it('rejects empty, malformed, whitespace-padded, path traversal, and overly long identifiers', () => {
    expect(validateIdentifier('', 'id').issues[0]?.code).toBe('EMPTY_IDENTIFIER');

    for (const invalid of [
      ' case-001',
      'case-001 ',
      'case 001',
      '-leading-dash',
      '_leading-underscore',
      '../etc/passwd',
      'case/001',
      'case.001',
      'vụ-án-01',
    ]) {
      const result = validateIdentifier(invalid, 'id');
      expect(result.valid).toBe(false);
      expect(result.issues[0]?.code).toBe('INVALID_IDENTIFIER_FORMAT');
    }

    expect(validateIdentifier('a'.repeat(129), 'id').issues[0]?.code).toBe('IDENTIFIER_TOO_LONG');
    expect(validateIdentifier('a'.repeat(128), 'id').valid).toBe(true);
    expect(validateIdentifier('abcd', 'id', { maxLength: 3 }).issues[0]?.code).toBe(
      'IDENTIFIER_TOO_LONG',
    );
  });

  it('rejects invalid maxLength option values', () => {
    for (const badMax of [0, -1, Number.NaN, Number.POSITIVE_INFINITY, 2.5]) {
      const result = validateIdentifier('case-001', 'id', { maxLength: badMax });
      expect(result.valid).toBe(false);
      expect(result.issues[0]?.code).toBe('INVALID_VALIDATION_OPTION');
    }
  });

  it('rejects unexpected runtime values', () => {
    for (const input of [null, undefined, 42, Number.NaN, true, [], {}]) {
      const result = validateIdentifier(input, 'id');
      expect(result.valid).toBe(false);
      expect(result.issues[0]?.code).toBe('INVALID_IDENTIFIER_TYPE');
    }
  });
});

describe('validateSafeHttpsUrl', () => {
  it('accepts valid HTTPS URLs including signed URL query parameters', () => {
    const urls = [
      'https://example.com',
      'https://cdn.cipher.example/assets/case-001/cover.webp',
      'https://storage.example.com/private/ev001.jpg?token=abc123&expires=1735689600',
      'https://sub.domain.co.uk:8443/path/to/file#section',
    ];
    for (const url of urls) {
      const result = validateSafeHttpsUrl(url, 'deliveryUrl');
      expect(result.valid).toBe(true);
      expect(result.value).toBe(url);
    }
  });

  it('rejects HTTP and unsafe URL schemes', () => {
    const unsafeUrls = [
      'http://example.com/image.png',
      'http://localhost:5173/test',
      'javascript:alert(1)',
      'JAVASCRIPT:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'file:///D:/Cipher/private/secret.md',
      'blob:https://example.com/550e8400-e29b-41d4-a716-446655440000',
      'ftp://example.com/file.zip',
      'vbscript:msgbox(1)',
    ];
    for (const url of unsafeUrls) {
      const result = validateSafeHttpsUrl(url, 'deliveryUrl');
      expect(result.valid).toBe(false);
      expect(result.issues[0]?.code).toBe('UNSAFE_URL_SCHEME');
    }
  });

  it('rejects embedded credentials in HTTPS URLs', () => {
    const withCreds = 'https://user:pass@example.com/private';
    const result = validateSafeHttpsUrl(withCreds, 'deliveryUrl');
    expect(result.valid).toBe(false);
    expect(result.issues[0]?.code).toBe('URL_CREDENTIALS_FORBIDDEN');
  });

  it('rejects malformed URLs, relative paths, whitespace, control characters, and non-strings', () => {
    for (const malformed of [
      '',
      ' ',
      'https://example.com ',
      ' https://example.com',
      '/assets/case-001/cover.png',
      'assets/case-001/cover.png',
      'not-a-url',
      'https://exa mple.com',
      'https://example.com/\u0000evil',
      'https://',
    ]) {
      const result = validateSafeHttpsUrl(malformed, 'deliveryUrl');
      expect(result.valid).toBe(false);
      expect(result.issues[0]?.code).toBe('MALFORMED_URL');
    }

    for (const nonString of [null, undefined, 123, {}, [], new URL('https://example.com')]) {
      const result = validateSafeHttpsUrl(nonString, 'deliveryUrl');
      expect(result.valid).toBe(false);
      expect(result.issues[0]?.code).toBe('INVALID_URL_TYPE');
    }
  });
});

describe('isPlainObject & validatePlainObject', () => {
  it('accepts plain objects and null-prototype objects', () => {
    expect(isPlainObject({})).toBe(true);
    expect(isPlainObject({ a: 1 })).toBe(true);
    expect(isPlainObject(Object.create(null))).toBe(true);

    const res = validatePlainObject({ ok: true }, 'payload');
    expect(res.valid).toBe(true);
    expect(res.value).toEqual({ ok: true });
  });

  it('rejects null, primitives, arrays, built-in instances, and custom class instances', () => {
    class CustomBox {
      value = 1;
    }

    const nonPlain = [
      null,
      undefined,
      'string',
      42,
      true,
      Symbol('s'),
      BigInt(1),
      [],
      [1, 2],
      new Date(),
      /regex/,
      new Map(),
      new Set(),
      new CustomBox(),
      () => undefined,
    ];

    for (const value of nonPlain) {
      expect(isPlainObject(value)).toBe(false);
      const res = validatePlainObject(value, 'payload');
      expect(res.valid).toBe(false);
      expect(res.issues[0]?.code).toBe('INVALID_PLAIN_OBJECT');
      expect(res.issues[0]?.path).toBe('payload');
    }
  });
});

describe('detectForbiddenKeys', () => {
  const ownerForbidden = ['isCulprit', 'hiddenMotive', 'ownerNotes', 'storageKey'];

  it('passes when no forbidden keys exist', () => {
    const payload = { id: 'char-01', code: 'NV-01', displayName: 'Nhân vật 01' };
    const result = detectForbiddenKeys(payload, ownerForbidden, 'character');
    expect(result.valid).toBe(true);
    expect(result.value).toEqual(payload);
  });

  it('detects top-level forbidden keys with exact paths', () => {
    const payload = { id: 'char-01', isCulprit: true, ownerNotes: 'secret' };
    const result = detectForbiddenKeys(payload, ownerForbidden, 'character');
    expect(result.valid).toBe(false);
    expect(result.issues).toHaveLength(2);
    expect(result.issues.map((i) => i.path)).toEqual([
      'character.isCulprit',
      'character.ownerNotes',
    ]);
    expect(result.issues.every((i) => i.code === 'FORBIDDEN_KEY_DETECTED')).toBe(true);
  });

  it('supports recursive detection across nested objects and arrays with exact paths', () => {
    const payload = {
      caseDetail: {
        publicCharacters: [
          { id: 'c1', code: 'NV-01' },
          { id: 'c2', code: 'NV-02', hiddenMotive: 'leak' },
        ],
      },
      meta: { storageKey: 'private/ev001.jpg' },
    };

    const shallow = detectForbiddenKeys(payload, ownerForbidden, 'snapshot');
    expect(shallow.valid).toBe(true);

    const deep = detectForbiddenKeys(payload, ownerForbidden, 'snapshot', {
      recursive: true,
    });
    expect(deep.valid).toBe(false);
    expect(deep.issues.map((i) => i.path)).toEqual([
      'snapshot.caseDetail.publicCharacters[1].hiddenMotive',
      'snapshot.meta.storageKey',
    ]);
  });

  it('detects direct self-reference, indirect circular reference, and multiple circular branches cleanly', () => {
    const selfRef: Record<string, unknown> = { id: 'a' };
    selfRef.self = selfRef;
    const directRes = detectForbiddenKeys(selfRef, ownerForbidden, 'root', {
      recursive: true,
    });
    expect(directRes.valid).toBe(false);
    expect(directRes.issues).toHaveLength(1);
    expect(directRes.issues[0]?.code).toBe('CIRCULAR_REFERENCE_DETECTED');
    expect(directRes.issues[0]?.path).toBe('root.self');

    const nodeA: Record<string, unknown> = { name: 'A' };
    const nodeB: Record<string, unknown> = { name: 'B', backToA: nodeA };
    nodeA.next = nodeB;
    const indirectRes = detectForbiddenKeys(nodeA, ownerForbidden, 'graph', {
      recursive: true,
    });
    expect(indirectRes.valid).toBe(false);
    expect(indirectRes.issues[0]?.code).toBe('CIRCULAR_REFERENCE_DETECTED');
    expect(indirectRes.issues[0]?.path).toBe('graph.next.backToA');

    // Multiple circular branches should resolve linearly without exponential blowup
    const multi: Record<string, unknown> = { id: 'm' };
    multi.left = multi;
    multi.right = multi;
    const multiRes = detectForbiddenKeys(multi, ownerForbidden, 'multi', {
      recursive: true,
    });
    expect(multiRes.valid).toBe(false);
    expect(multiRes.issues).toHaveLength(2);
    expect(multiRes.issues.map((i) => i.path)).toEqual(['multi.left', 'multi.right']);
  });

  it('allows shared DAG object references without false-positive cycle errors', () => {
    const sharedSafe = { label: 'Shared metadata', version: 'v2.2' };
    const dag = { first: sharedSafe, second: sharedSafe, list: [sharedSafe] };
    const safeRes = detectForbiddenKeys(dag, ownerForbidden, 'dag', {
      recursive: true,
    });
    expect(safeRes.valid).toBe(true);

    // And still detects forbidden keys inside shared DAG nodes
    const sharedLeaky = { ownerNotes: 'secret' };
    const leakyDag = { first: sharedLeaky, second: sharedLeaky };
    const leakyRes = detectForbiddenKeys(leakyDag, ownerForbidden, 'dag', {
      recursive: true,
    });
    expect(leakyRes.valid).toBe(false);
    expect(leakyRes.issues.map((i) => i.path)).toEqual([
      'dag.first.ownerNotes',
      'dag.second.ownerNotes',
    ]);
  });

  it('allows primitive leaves at maxDepth boundary and rejects nested containers beyond maxDepth', () => {
    // depth 0 (root) -> depth 1 (a) -> primitive leaf 'ok' must PASS at maxDepth=1
    const atBoundary = { a: { leaf: 'ok', count: 3, flag: true } };
    expect(
      detectForbiddenKeys(atBoundary, ownerForbidden, 'root', {
        recursive: true,
        maxDepth: 1,
      }).valid,
    ).toBe(true);

    // depth 0 (root) -> depth 1 (a) -> depth 2 (b container) must FAIL at maxDepth=1
    const beyondBoundary = { a: { b: { leaf: 'too-deep' } } };
    const res = detectForbiddenKeys(beyondBoundary, ownerForbidden, 'root', {
      recursive: true,
      maxDepth: 1,
    });
    expect(res.valid).toBe(false);
    expect(res.issues).toHaveLength(1);
    expect(res.issues[0]?.code).toBe('MAX_SCAN_DEPTH_EXCEEDED');
    expect(res.issues[0]?.path).toBe('root.a.b');
  });

  it('rejects invalid maxDepth options (NaN, Infinity, negative, fractional)', () => {
    for (const badDepth of [Number.NaN, Number.POSITIVE_INFINITY, -1, 1.5]) {
      const res = detectForbiddenKeys({ a: 1 }, ownerForbidden, 'root', {
        recursive: true,
        maxDepth: badDepth,
      });
      expect(res.valid).toBe(false);
      expect(res.issues[0]?.code).toBe('INVALID_VALIDATION_OPTION');
    }
  });

  it('detects prototype-related own keys from JSON payloads (__proto__, constructor, prototype)', () => {
    const protoForbidden = ['__proto__', 'constructor', 'prototype'];
    const parsed: unknown = JSON.parse(
      '{"__proto__":{"polluted":true},"constructor":"bad","nested":{"prototype":"bad"}}',
    );
    const res = detectForbiddenKeys(parsed, protoForbidden, 'payload', {
      recursive: true,
    });
    expect(res.valid).toBe(false);
    expect(res.issues.map((i) => i.path)).toEqual([
      'payload.__proto__',
      'payload.constructor',
      'payload.nested.prototype',
    ]);
  });

  it('rejects non-plain-object inputs safely', () => {
    for (const bad of [null, undefined, [], 'str', 123]) {
      const result = detectForbiddenKeys(bad, ownerForbidden, 'root');
      expect(result.valid).toBe(false);
      expect(result.issues[0]?.code).toBe('INVALID_PLAIN_OBJECT');
    }
  });
});

describe('validateAllowlistKeys', () => {
  const lockedAllowed = new Set(['id', 'code', 'category', 'status', 'genericNotice']);

  it('accepts objects whose keys are a subset of the allowlist', () => {
    const lockedItem = {
      id: 'prev-08',
      code: 'PREV-08',
      category: 'forensic_exam',
      status: 'LOCKED',
      genericNotice: 'Chứng cứ chưa được mở khóa.',
    };
    const result = validateAllowlistKeys(lockedItem, lockedAllowed, 'evidence');
    expect(result.valid).toBe(true);
    expect(result.value).toEqual(lockedItem);
  });

  it('accepts an empty plain object against any allowlist', () => {
    const result = validateAllowlistKeys({}, lockedAllowed, 'evidence');
    expect(result.valid).toBe(true);
  });

  it('rejects unexpected keys including JSON-parsed prototype keys without mutating input', () => {
    const leakyLockedItem: unknown = JSON.parse(
      '{"id":"prev-08","code":"PREV-08","__proto__":{"x":1},"constructor":"evil","prototype":"evil","title":"Leaked"}',
    );
    const result = validateAllowlistKeys(leakyLockedItem, lockedAllowed, 'evidence');
    expect(result.valid).toBe(false);
    expect(result.issues.map((i) => i.code)).toEqual([
      'UNEXPECTED_KEY',
      'UNEXPECTED_KEY',
      'UNEXPECTED_KEY',
      'UNEXPECTED_KEY',
    ]);
    expect(result.issues.map((i) => i.path)).toEqual([
      'evidence.__proto__',
      'evidence.constructor',
      'evidence.prototype',
      'evidence.title',
    ]);
    expect(isPlainObject(leakyLockedItem) && 'title' in leakyLockedItem).toBe(true);
  });

  it('rejects non-plain-object inputs safely', () => {
    for (const bad of [null, undefined, ['id'], 42]) {
      const result = validateAllowlistKeys(bad, lockedAllowed, 'evidence');
      expect(result.valid).toBe(false);
      expect(result.issues[0]?.code).toBe('INVALID_PLAIN_OBJECT');
    }
  });
});
