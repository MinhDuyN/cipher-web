import { ArrowLeft, FileWarning } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { useAsyncQuery } from '@/hooks/useAsyncQuery';
import { caseRepository } from '@/services/caseRepository';
import { getLastPlayedCaseSlug } from '@/services/lastPlayedCase';

export function RoomPreviewRedirect() {
  const { state, retry } = useAsyncQuery(
    async (signal) => {
      const lastSlug = getLastPlayedCaseSlug();
      if (lastSlug) {
        const lastCase = await caseRepository.getCaseBySlug(lastSlug, { signal });
        if (lastCase) return lastCase;
      }
      return caseRepository.getFeaturedCase({ signal });
    },
    [],
    {
      isEmpty: (caseDetail) => caseDetail === null,
      errorMessage: 'Không thể tìm hồ sơ vừa chơi. Vui lòng thử lại.',
    },
  );

  if (state.status === 'loading') {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-obsidian px-4 text-ink-primary"
        aria-live="polite"
      >
        <p className="font-mono text-xs tracking-[0.18em] text-ink-muted uppercase">
          Đang trở về hồ sơ vụ án...
        </p>
      </main>
    );
  }

  if (state.status === 'error') {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-4 text-center text-ink-primary">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-charcoal text-brass">
          <FileWarning className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="mt-5 text-sm text-ink-secondary" role="alert">
          {state.error.userMessage}
        </p>
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={retry}
            className="rounded border border-brass bg-brass px-4 py-2 text-xs font-semibold text-obsidian hover:bg-brass-soft"
          >
            Thử lại
          </button>
          <Link
            to="/cases"
            className="inline-flex items-center gap-2 rounded border border-hairline-strong bg-charcoal px-4 py-2 text-xs font-medium text-ink-primary hover:border-brass/60"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Danh mục vụ án
          </Link>
        </div>
      </main>
    );
  }

  if (state.status !== 'success' || !state.data) {
    return <Navigate to="/cases" replace />;
  }

  return (
    <Navigate
      to={`/cases/${encodeURIComponent(state.data.slug)}`}
      replace
    />
  );
}
