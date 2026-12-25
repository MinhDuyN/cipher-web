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

export function FeaturedCaseSection({ featuredCase, progress }: FeaturedCaseSectionProps) {
  const titleId = useId();
  const detailPath = casePath(featuredCase.slug);

  return (
    <section
      aria-labelledby={titleId}
      className="grid h-full overflow-hidden rounded-[10px] border border-hairline bg-charcoal shadow-card lg:grid-cols-2"
    >
      <CaseCover caseItem={featuredCase} className="lg:aspect-auto lg:min-h-[320px]" />
      <div className="flex flex-col p-5 sm:p-8">
        <p className="text-sm leading-[22px] font-medium text-brass-soft">
          {progress ? 'Bạn đang chơi dở' : featuredCase.featured ? 'Vụ án nổi bật' : 'Vụ án'}
        </p>
        <h2
          id={titleId}
          className="mt-1 font-serif text-[28px] leading-9 font-semibold text-balance text-ink-primary"
        >
          {featuredCase.title}
        </h2>
        <p className="mt-2 text-base leading-[26px] text-ink-secondary">{featuredCase.teaser}</p>
        <p className="mt-3 text-sm leading-[22px] text-ink-secondary">
          {progress
            ? formatProgress(progress)
            : `${featuredCase.metrics.estimatedDuration} · Độ khó: ${DIFFICULTY_LABELS[featuredCase.difficulty]}`}
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:mt-auto lg:pt-6">
          {progress ? (
            <>
              <Link
                to={roomPath(featuredCase.slug)}
                state={RESUME_ENTRY}
                className={buttonClasses('primary')}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Chơi tiếp
              </Link>
              <Link to={detailPath} className={buttonClasses('secondary')}>
                Xem hồ sơ vụ án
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
    </section>
  );
}
