import { useCallback, useEffect, useRef, useState } from 'react';
import {
  isAbortError,
  toSafeAppError,
  type AsyncState,
} from '@/services/asyncTypes';

interface UseAsyncQueryOptions<T> {
  readonly isEmpty?: (data: T) => boolean;
  readonly errorMessage?: string;
}

/**
 * Minimal request-lifecycle hook (Task A3):
 * - Aborts in-flight requests on unmount or dependency change.
 * - Guards against stale responses overwriting newer requests via requestIdRef.
 * - Normalizes errors into safe user-facing AppError objects.
 */
export function useAsyncQuery<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: readonly unknown[],
  options?: UseAsyncQueryOptions<T>,
): {
  state: AsyncState<T>;
  retry: () => void;
} {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' });
  const [reloadToken, setReloadToken] = useState(0);
  const requestIdRef = useRef(0);
  const fetcherRef = useRef(fetcher);
  const isEmptyRef = useRef(options?.isEmpty);
  const errorMessageRef = useRef(options?.errorMessage);

  fetcherRef.current = fetcher;
  isEmptyRef.current = options?.isEmpty;
  errorMessageRef.current = options?.errorMessage;

  const retry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;

    setState({ status: 'loading' });

    fetcherRef
      .current(controller.signal)
      .then((data) => {
        if (controller.signal.aborted || currentRequestId !== requestIdRef.current) {
          return;
        }
        if (isEmptyRef.current?.(data)) {
          setState({ status: 'empty' });
          return;
        }
        setState({ status: 'success', data });
      })
      .catch((error: unknown) => {
        if (
          controller.signal.aborted ||
          currentRequestId !== requestIdRef.current ||
          isAbortError(error)
        ) {
          return;
        }
        setState({
          status: 'error',
          error: toSafeAppError(error, errorMessageRef.current),
        });
      });

    return () => {
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadToken]);

  return { state, retry };
}
