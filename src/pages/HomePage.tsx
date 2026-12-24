import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { isPlayable } from '@/constants/caseEntry';
import { HOW_TO_PLAY_STEPS } from '@/data/howToPlay';
import { FeaturedCaseSection } from '@/features/home/FeaturedCaseSection';
import { HeroSection } from '@/features/home/HeroSection';
import { HowToPlaySection } from '@/features/home/HowToPlaySection';
import { useAsyncQuery } from '@/hooks/useAsyncQuery';
import { caseRepository } from '@/services/caseRepository';
import { findSavedProgress } from '@/services/playerSessionRepository';

export function HomePage() {
  const { state, retry } = useAsyncQuery(
    async (signal) => {
      const cases = (await caseRepository.listCases('all', { signal })).filter((item) =>
        isPlayable(item.status),
      );
      const progress = await findSavedProgress(
        cases.map((item) => item.slug),
        { signal },
      );
      const featuredCase =
        cases.find((item) => item.slug === progress?.caseSlug) ??
        cases.find((item) => item.featured) ??
        cases[0];
      return featuredCase ? { featuredCase, progress } : null;
    },
    [],
    {
      isEmpty: (data) => data === null,
      errorMessage: 'Không thể tải vụ án lúc này. Vui lòng thử lại.',
    },
  );

  return (
    <>
      <HeroSection />
      <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
        {state.status === 'loading' && (
          <div
            className="flex min-h-[512px] items-center justify-center rounded-[10px] border border-hairline bg-charcoal lg:min-h-[322px]"
            role="status"
          >
            <p className="text-sm text-ink-secondary">Đang tải vụ án…</p>
          </div>
        )}
        {state.status === 'error' && (
          <div
            className="rounded-[10px] border border-hairline bg-charcoal p-8 text-center"
            role="alert"
          >
            <p className="text-base text-ink-secondary">{state.error.userMessage}</p>
            <Button onClick={retry} className="mt-5">
              Thử lại
            </Button>
          </div>
        )}
        {state.status === 'success' && state.data && <FeaturedCaseSection {...state.data} />}
        <Link to="/cases" className={buttonClasses('ghost', 'mt-3 -ml-4 text-brass-soft!')}>
          Xem tất cả vụ án
        </Link>
      </div>
      <HowToPlaySection steps={HOW_TO_PLAY_STEPS} />
    </>
  );
}
