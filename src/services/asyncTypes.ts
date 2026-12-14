/**
 * Standardized Async, Mutation & Error Contracts (Task A3).
 *
 * Provider-independent contracts shared between UI hooks and Repository boundaries.
 * Never expose raw technical stack traces or backend internals in userMessage.
 */

export type AppErrorKind = 'business' | 'system' | 'not_found' | 'cancelled';

export interface AppError {
  readonly kind: AppErrorKind;
  readonly code: string;
  readonly userMessage: string;
}

export class RepositoryError extends Error {
  readonly kind: AppErrorKind;
  readonly code: string;
  readonly userMessage: string;

  constructor(kind: AppErrorKind, code: string, userMessage: string) {
    super(userMessage);
    this.name = 'RepositoryError';
    this.kind = kind;
    this.code = code;
    this.userMessage = userMessage;
  }

  toAppError(): AppError {
    return {
      kind: this.kind,
      code: this.code,
      userMessage: this.userMessage,
    };
  }
}

export interface RequestOptions {
  readonly signal?: AbortSignal;
}

export type AsyncState<T> =
  | { readonly status: 'loading' }
  | { readonly status: 'success'; readonly data: T }
  | { readonly status: 'empty' }
  | { readonly status: 'error'; readonly error: AppError };

export type MutationState<TData> =
  | { readonly status: 'idle' }
  | { readonly status: 'submitting' }
  | { readonly status: 'success'; readonly data: TData }
  | { readonly status: 'error'; readonly error: AppError };

export function isAbortError(error: unknown): boolean {
  if (error instanceof RepositoryError && error.kind === 'cancelled') {
    return true;
  }
  return error instanceof DOMException && error.name === 'AbortError';
}

export function assertNotAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new RepositoryError(
      'cancelled',
      'REQUEST_ABORTED',
      'Yêu cầu đã được hủy.',
    );
  }
}

export function toSafeAppError(
  error: unknown,
  fallbackMessage = 'Không thể tải dữ liệu lúc này. Vui lòng thử lại.',
): AppError {
  if (error instanceof RepositoryError) {
    return error.toAppError();
  }
  if (isAbortError(error)) {
    return {
      kind: 'cancelled',
      code: 'REQUEST_ABORTED',
      userMessage: 'Yêu cầu đã được hủy.',
    };
  }
  return {
    kind: 'system',
    code: 'UNEXPECTED_ERROR',
    userMessage: fallbackMessage,
  };
}
