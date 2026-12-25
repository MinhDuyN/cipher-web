import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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

/** Dải trượt các vụ án: vụ kế tiếp ló ra ở mép phải, bên dưới là ảnh nhỏ của mọi vụ. */
export function CaseCarousel({ cases, progress }: CaseCarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const settleTimerRef = useRef<number | undefined>(undefined);
  const [active, setActive] = useState(0);
  const hasMany = cases.length > 1;

  const goTo = (index: number) => {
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
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-serif text-[22px] leading-[30px] font-semibold text-ink-primary">
          {hasMany ? `${cases.length} vụ án đang chờ bạn` : 'Vụ án đang chờ bạn'}
        </h2>
        {hasMany && (
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="icon"
              className="border border-control enabled:hover:border-brass"
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
              aria-label="Vụ án trước"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </Button>
            <span className="min-w-10 text-center font-mono text-sm text-ink-secondary" aria-live="polite">
              {active + 1}/{cases.length}
            </span>
            <Button
              variant="icon"
              className="border border-control enabled:hover:border-brass"
              onClick={() => goTo(active + 1)}
              disabled={active === cases.length - 1}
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
                'overflow-hidden rounded-md border-2 bg-charcoal text-left transition-colors',
                index === active ? 'border-brass' : 'border-hairline opacity-75 hover:border-brass hover:opacity-100',
              ].join(' ')}
            >
              <CaseCover caseItem={item} />
              <span className="block truncate px-2.5 py-2 text-sm font-medium text-ink-primary">{item.title}</span>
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
