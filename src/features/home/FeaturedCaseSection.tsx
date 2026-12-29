import { useId } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { CaseCover } from '@/components/ui/CaseCover';
import {
  casePath,
  DIFFICULTY_LABELS,
  formatProgress,
  RESUME_ENTRY,
  roomPath,
} from '@/constants/caseEntry';
import type { SavedCaseProgress } from '@/services/playerSessionRepository';
import type { CaseSummary } from '@/types/case';

interface FeaturedCaseSectionProps {
  featuredCase: CaseSummary;
  /** Có thì đây là vụ đang chơi dở, nút chính vào thẳng phòng điều tra. */
  progress: SavedCaseProgress | null;
}

const ON_PHOTO_OUTLINE = 'border-white/70! text-white! hover:bg-white/15!';

/** Ảnh vụ án tràn màn hình, tên vụ đặt thẳng lên phần tối của ảnh. */
export function FeaturedCaseSection({ featuredCase, progress }: FeaturedCaseSectionProps) {
  const titleId = useId();
  const detailPath = casePath(featuredCase.slug);

  return (
    <section
      aria-labelledby={titleId}
      className="relative flex min-h-[max(440px,calc(100svh-15.5rem))] flex-col justify-end overflow-hidden"
    >
      <CaseCover caseItem={featuredCase} className="stage-photo absolute! inset-0 aspect-auto!" />
      <div
        className="absolute inset-0 bg-[linear-gradient(to_top,rgb(16_15_13/0.92),rgb(16_15_13/0.5)_42%,transparent_75%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-[1320px] px-4 pt-40 pb-8 text-white sm:px-6 lg:px-8">
        <h2
          id={titleId}
          className="font-display text-[44px] leading-[1.1] font-bold text-balance sm:text-[72px] lg:text-[92px]"
        >
          {featuredCase.title}
        </h2>
        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="max-w-[56ch] text-lg leading-7 text-white/90">{featuredCase.teaser}</p>
            <p className="mt-2 text-base leading-6 text-white/75">
              {progress
                ? `Bạn đang chơi dở · ${formatProgress(progress)}`
                : `${featuredCase.metrics.estimatedDuration} · Độ khó: ${DIFFICULTY_LABELS[featuredCase.difficulty]}`}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            {progress ? (
              <>
                <Link to={detailPath} className={buttonClasses('secondary', ON_PHOTO_OUTLINE)}>
                  Xem hồ sơ vụ án
                </Link>
                <Link
                  to={roomPath(featuredCase.slug)}
                  state={RESUME_ENTRY}
                  className={buttonClasses('primary')}
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Chơi tiếp
                </Link>
              </>
            ) : (
              <Link to={detailPath} className={buttonClasses('primary')}>
                Mở hồ sơ
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
