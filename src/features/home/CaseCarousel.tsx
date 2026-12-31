import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CaseCover } from '@/components/ui/CaseCover';
import { FeaturedCaseSection } from '@/features/home/FeaturedCaseSection';
import type { SavedCaseProgress } from '@/services/playerSessionRepository';
import type { CaseSummary } from '@/types/case';

interface CaseCarouselProps {
  /** Vụ đứng đầu hiện trước. */
  cases: readonly CaseSummary[];
  /** Vụ tạm ngưng: có ảnh nhỏ trong dải nhưng không chọn được. */
  paused?: readonly CaseSummary[];
  progress: SavedCaseProgress | null;
}

/**
 * Một vụ án chiếm cả màn hình, bên dưới là dải ảnh của mọi vụ, mỗi ảnh có dấu mộc đánh số.
 * Tự chuyển vụ khi thanh dưới ảnh nhỏ chạy đầy. Máy bật giảm chuyển động thì không tự chuyển.
 */
export function CaseCarousel({ cases, paused = [], progress }: CaseCarouselProps) {
  const [active, setActive] = useState(0);
  const [stopped, setStopped] = useState(false);
  // Đang trỏ chuột, chạm hoặc dùng bàn phím thì tạm dừng để đọc.
  const [held, setHeld] = useState(false);
  const current = cases[active];

  return (
    <section
      aria-label="Các vụ án"
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onTouchStart={() => setHeld(true)}
      onTouchEnd={() => setHeld(false)}
      onTouchCancel={() => setHeld(false)}
      onFocus={(event) => event.target.matches(':focus-visible') && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <FeaturedCaseSection
        key={current.id}
        featuredCase={current}
        progress={progress?.caseSlug === current.slug ? progress : null}
      />

      {cases.length + paused.length > 1 && (
        <div className="mx-auto flex max-w-[1320px] items-center gap-3 px-4 pb-5 sm:px-6 lg:px-8">
          <div className="grid min-w-0 flex-1 auto-cols-[minmax(150px,1fr)] grid-flow-col gap-3 overflow-x-auto p-1 [scrollbar-width:none]">
            {cases.map((item, index) => {
              const isActive = index === active;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-current={isActive || undefined}
                  aria-label={`Chuyển tới vụ ${item.title}`}
                  className={`group relative h-[132px] overflow-hidden text-left outline-offset-2 focus-visible:outline-white! ${
                    isActive ? 'ring-2 ring-accent' : ''
                  }`}
                >
                  <CaseCover
                    caseItem={item}
                    className={`absolute! inset-0 aspect-auto! transition duration-500 ease-out motion-safe:group-hover:scale-105 ${
                      isActive ? '' : 'brightness-[0.55] group-hover:brightness-90'
                    }`}
                  />
                  <span className="evidence-marker absolute! top-1.5 left-2 origin-top-left scale-[0.8]" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pt-8 pb-2.5">
                    <span className="block truncate font-display text-base leading-6 font-semibold text-white">
                      {item.title}
                    </span>
                  </span>
                  {isActive && !stopped && cases.length > 1 && (
                    <span
                      aria-hidden="true"
                      className="slide-timer absolute inset-x-0 bottom-0 h-1 bg-marker motion-reduce:hidden"
                      style={{ animationPlayState: held ? 'paused' : 'running' }}
                      onAnimationEnd={() => setActive((active + 1) % cases.length)}
                    />
                  )}
                </button>
              );
            })}
            {paused.map((item) => (
              <div key={item.id} className="relative h-[132px] cursor-not-allowed overflow-hidden">
                <CaseCover caseItem={item} className="absolute! inset-0 aspect-auto!" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pt-8 pb-2.5">
                  <span className="block text-[13px] leading-5 text-white/80">Tạm ngưng</span>
                  <span className="block truncate font-display text-base leading-6 font-semibold text-white/85">{item.title}</span>
                </span>
              </div>
            ))}
          </div>
          <Button
            variant="icon"
            className="text-white! hover:bg-white/15! focus-visible:outline-white! motion-reduce:hidden"
            onClick={() => setStopped(!stopped)}
            aria-label={stopped ? 'Tự động chuyển vụ án' : 'Dừng tự động chuyển'}
          >
            {stopped ? (
              <Play className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Pause className="h-5 w-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      )}
    </section>
  );
}
