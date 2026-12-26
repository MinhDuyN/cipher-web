import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { CaseCover } from '@/components/ui/CaseCover';
import { FeaturedCaseSection } from '@/features/home/FeaturedCaseSection';
import type { SavedCaseProgress } from '@/services/playerSessionRepository';
import type { CaseSummary } from '@/types/case';

interface CaseCarouselProps {
  /** Vụ đứng đầu hiện trước. */
  cases: readonly CaseSummary[];
  progress: SavedCaseProgress | null;
}

/**
 * Dải trượt các vụ án: vụ kế tiếp ló ra ở mép phải, bên dưới là ảnh nhỏ của mọi vụ.
 * Tự chuyển vụ khi thanh chạy dưới ảnh nhỏ đầy. Máy bật giảm chuyển động thì không tự chuyển.
 */
export function CaseCarousel({ cases, progress }: CaseCarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const settleTimerRef = useRef<number | undefined>(undefined);
  const [active, setActive] = useState(0);
  const [stopped, setStopped] = useState(false);
  // Đang trỏ chuột, chạm hoặc dùng bàn phím trong thẻ vụ án thì tạm dừng để đọc.
  const [held, setHeld] = useState(false);
  const hasMany = cases.length > 1;

  const goTo = (target: number) => {
    const index = (target + cases.length) % cases.length;
    const track = trackRef.current;
    const slide = track?.children[index] as HTMLElement | undefined;
    if (!track || !slide) return;
    setActive(index);
    track.scrollTo({ left: slide.offsetLeft - track.offsetLeft });
  };

  const readActive = () => {
    const track = trackRef.current;
    if (!track) return;
    // Vụ cuối không trượt được tới sát mép trái, nên hết đường cuộn thì tính là vụ cuối.
    if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 4) {
      setActive(cases.length - 1);
      return;
    }
    const offsets = [...track.children].map((slide) =>
      Math.abs((slide as HTMLElement).offsetLeft - track.offsetLeft - track.scrollLeft),
    );
    setActive(offsets.indexOf(Math.min(...offsets)));
  };

  // Chờ trượt xong mới tính lại, để bấm nút liên tiếp không bị vị trí giữa đường kéo lùi.
  const handleScroll = () => {
    window.clearTimeout(settleTimerRef.current);
    settleTimerRef.current = window.setTimeout(readActive, 120);
  };
  useEffect(() => () => window.clearTimeout(settleTimerRef.current), []);

  return (
    <section aria-label="Các vụ án">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2 className="font-serif text-[22px] leading-[30px] font-semibold text-ink-primary">
          {hasMany ? `${cases.length} vụ án đang chờ bạn` : 'Vụ án đang chờ bạn'}
        </h2>
        {hasMany && (
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Button
              variant="icon"
              className="motion-reduce:hidden"
              onClick={() => setStopped(!stopped)}
              aria-label={stopped ? 'Tự động chuyển vụ án' : 'Dừng tự động chuyển'}
            >
              {stopped ? (
                <Play className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Pause className="h-5 w-5" aria-hidden="true" />
              )}
            </Button>
            <Button
              variant="icon"
              className="border border-control enabled:hover:border-brass"
              onClick={() => goTo(active - 1)}
              aria-label="Vụ án trước"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </Button>
            <span className="min-w-10 text-center font-mono text-sm text-ink-secondary" aria-live={stopped ? 'polite' : 'off'}>
              {active + 1}/{cases.length}
            </span>
            <Button
              variant="icon"
              className="border border-control enabled:hover:border-brass"
              onClick={() => goTo(active + 1)}
              aria-label="Vụ án tiếp theo"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>

      <ul
        ref={trackRef}
        onScroll={handleScroll}
        onPointerEnter={(event) => event.pointerType === 'mouse' && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onTouchStart={() => setHeld(true)}
        onTouchEnd={() => setHeld(false)}
        onTouchCancel={() => setHeld(false)}
        onFocus={(event) => event.target.matches(':focus-visible') && setHeld(true)}
        onBlur={() => setHeld(false)}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth [scrollbar-width:none] motion-reduce:scroll-auto"
      >
        {cases.map((item) => (
          <li key={item.id} className={`shrink-0 snap-start ${hasMany ? 'w-[92%] lg:w-[94%]' : 'w-full'}`}>
            <FeaturedCaseSection
              featuredCase={item}
              progress={progress?.caseSlug === item.slug ? progress : null}
            />
          </li>
        ))}
      </ul>

      {hasMany && (
        <div className="mt-4 grid auto-cols-[minmax(140px,220px)] grid-flow-col justify-start gap-3 overflow-x-auto p-1">
          {cases.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(index)}
              aria-current={index === active || undefined}
              aria-label={`Chuyển tới vụ ${item.title}`}
              className={[
                'relative overflow-hidden rounded-md border-2 bg-charcoal text-left transition-colors',
                index === active ? 'border-brass' : 'border-hairline opacity-75 hover:border-brass hover:opacity-100',
              ].join(' ')}
            >
              <CaseCover caseItem={item} />
              <span className="block truncate px-2.5 py-2 text-sm font-medium text-ink-primary">{item.title}</span>
              {index === active && !stopped && (
                <span
                  aria-hidden="true"
                  className="slide-timer absolute inset-x-0 bottom-0 h-[3px] bg-brass motion-reduce:hidden"
                  style={{ animationPlayState: held ? 'paused' : 'running' }}
                  onAnimationEnd={() => goTo(active + 1)}
                />
              )}
            </button>
          ))}
        </div>
      )}

      <Link to="/cases" className={buttonClasses('secondary', 'mt-5')}>
        Xem tất cả vụ án
      </Link>
    </section>
  );
}
