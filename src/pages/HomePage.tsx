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
      const listed = await caseRepository.listCases('all', { signal });
      const cases = listed.filter((item) => isPlayable(item.status));
      const paused = listed.filter((item) => item.status === 'paused');
      const progress = await findSavedProgress(
        cases.map((item) => item.slug),
        { signal },
      );
      const featuredCase =
        cases.find((item) => item.slug === progress?.caseSlug) ??
        cases.find((item) => item.featured) ??
        cases[0];
      return featuredCase
        ? { cases: [featuredCase, ...cases.filter((item) => item !== featuredCase)], paused, progress }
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
      <div className="bg-obsidian">
        {state.status === 'loading' && (
          <div
            className="flex min-h-[calc(100svh-4rem)] items-center justify-center"
            role="status"
          >
            <p className="text-base text-white/80">Đang tải vụ án…</p>
          </div>
        )}
        {state.status === 'error' && (
          <div
            className="bg-charcoal px-4 py-24 text-center"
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
      <HeroSection />
      <HowToPlaySection steps={HOW_TO_PLAY_STEPS} />
    </>
  );
}
