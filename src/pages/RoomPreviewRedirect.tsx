import { isPlayable } from '@/constants/caseEntry';
import { ArrowLeft } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { useAsyncQuery } from '@/hooks/useAsyncQuery';
import { caseRepository } from '@/services/caseRepository';
import { getLastPlayedCaseSlug } from '@/services/lastPlayedCase';

export function RoomPreviewRedirect() {
  const { state, retry } = useAsyncQuery(
    async (signal) => {
      const lastSlug = getLastPlayedCaseSlug();
      if (lastSlug) {
        const lastCase = await caseRepository.getCaseBySlug(lastSlug, { signal });
        if (lastCase && isPlayable(lastCase.status)) return lastCase;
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
        <p className="text-base text-ink-secondary">Đang trở về hồ sơ vụ án…</p>
      </main>
    );
  }

  if (state.status === 'error') {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-4 text-center text-ink-primary">
        <p className="text-base text-ink-secondary" role="alert">
          {state.error.userMessage}
        </p>
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={retry}
            className={buttonClasses('primary')}
          >
            Thử lại
          </button>
          <Link
            to="/cases"
            className={buttonClasses('secondary')}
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
