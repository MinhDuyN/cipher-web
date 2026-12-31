import { Button } from '@/components/ui/Button';
import { isPlayable } from '@/constants/caseEntry';
import { HOW_TO_PLAY_STEPS } from '@/data/howToPlay';
import { HomeStage } from '@/features/home/HomeStage';
import { HowToPlaySection } from '@/features/home/HowToPlaySection';
import { useAsyncQuery } from '@/hooks/useAsyncQuery';
import { caseRepository } from '@/services/caseRepository';
import { listSavedProgress } from '@/services/playerSessionRepository';

export function HomePage() {
  const { state, retry } = useAsyncQuery(
    async (signal) => {
      const listed = await caseRepository.listCases('all', { signal });
      const playable = listed.filter((item) => isPlayable(item.status));
      const paused = listed.filter((item) => item.status === 'paused');
      const progress = await listSavedProgress(
        playable.map((item) => item.slug),
        { signal },
      );
      // Vụ đang chơi dở đứng đầu, rồi tới vụ mới nhất. Vụ tạm ngưng vẫn mở thử được, xếp cuối.
      const first =
        playable.find((item) => item.slug === progress[0]?.caseSlug) ??
        playable.find((item) => item.featured) ??
        playable.at(-1);
      const open = first ? [first, ...playable.filter((item) => item !== first)] : [];
      return open.length + paused.length > 0 ? { cases: [...open, ...paused], progress } : null;
    },
    [],
    {
      isEmpty: (data) => data === null,
      errorMessage: 'Không thể tải vụ án lúc này. Vui lòng thử lại.',
    },
  );

  return (
    <>
      {state.status === 'loading' && (
        <div className="flex h-[100svh] items-center justify-center" role="status">
          <p className="text-base text-white/80">Đang tải vụ án…</p>
        </div>
      )}
      {state.status === 'error' && (
        <div className="bg-charcoal px-4 py-24 text-center" role="alert">
          <p className="text-base text-ink-secondary">{state.error.userMessage}</p>
          <Button onClick={retry} className="mt-5">
            Thử lại
          </Button>
        </div>
      )}
      {state.status === 'success' && state.data && <HomeStage {...state.data} />}
      <HowToPlaySection steps={HOW_TO_PLAY_STEPS} />
    </>
  );
}
