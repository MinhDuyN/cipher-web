import { Button } from '@/components/ui/Button';
import { isPlayable } from '@/constants/caseEntry';
import { HOW_TO_PLAY_STEPS } from '@/data/howToPlay';
import { CaseCarousel } from '@/features/home/CaseCarousel';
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
      return featuredCase
        ? { cases: [featuredCase, ...cases.filter((item) => item !== featuredCase)], progress }
        : null;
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
        {state.status === 'success' && state.data && <CaseCarousel {...state.data} />}
      </div>
      <HowToPlaySection steps={HOW_TO_PLAY_STEPS} />
    </>
  );
}
