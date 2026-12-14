import { useCallback, useEffect, useRef, useState } from 'react';
import {
  isAbortError,
  toSafeAppError,
  type MutationState,
} from '@/services/asyncTypes';

interface UseAsyncMutationOptions {
  readonly errorMessage?: string;
}

/**
 * Minimal mutation lifecycle hook (Task A3):
 * - Prevents duplicate concurrent submissions while in-flight.
 * - Stops client waiting safely on unmount (never sets state on unmounted component
 *   and never reports a fake success after client cancellation).
 * - Important API note: aborting a client request does NOT guarantee the server
 *   did not process a non-idempotent write. Callers should pass a clientRequestId /
 *   idempotency key and block accidental modal dismissal while status === 'submitting'.
 * - Separates business vs system errors via safe AppError objects.
 */
export function useAsyncMutation<TInput, TResult>(
  mutator: (input: TInput, signal: AbortSignal) => Promise<TResult>,
  options?: UseAsyncMutationOptions,
): {
  state: MutationState<TResult>;
  execute: (input: TInput) => Promise<TResult | null>;
  reset: () => void;
} {
  const [state, setState] = useState<MutationState<TResult>>({ status: 'idle' });
  const inFlightRef = useRef(false);
  const controllerRef = useRef<AbortController | null>(null);
  const mutatorRef = useRef(mutator);
  const errorMessageRef = useRef(options?.errorMessage);

  mutatorRef.current = mutator;
  errorMessageRef.current = options?.errorMessage;

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
      inFlightRef.current = false;
    };
  }, []);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    inFlightRef.current = false;
    setState({ status: 'idle' });
  }, []);

  const execute = useCallback(async (input: TInput): Promise<TResult | null> => {
    if (inFlightRef.current) {
      return null;
    }

    const controller = new AbortController();
    controllerRef.current = controller;
    inFlightRef.current = true;
    setState({ status: 'submitting' });

    try {
      const data = await mutatorRef.current(input, controller.signal);
      if (controller.signal.aborted) {
        return null;
      }
      setState({ status: 'success', data });
      return data;
    } catch (error: unknown) {
      if (controller.signal.aborted || isAbortError(error)) {
        return null;
      }
      setState({
        status: 'error',
        error: toSafeAppError(error, errorMessageRef.current),
      });
      return null;
    } finally {
      if (controllerRef.current === controller) {
        inFlightRef.current = false;
      }
    }
  }, []);

  return { state, execute, reset };
}
