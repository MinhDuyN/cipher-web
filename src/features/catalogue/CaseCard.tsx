import { Clock, Gauge } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CaseCover } from '@/components/ui/CaseCover';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { casePath, DIFFICULTY_LABELS, isPlayable } from '@/constants/caseEntry';
import type { CaseSummary } from '@/types/case';

interface CaseCardProps {
  caseItem: CaseSummary;
}

/** Bìa kraft có gáy. Liên kết ở tên vụ án phủ kín thẻ nên bấm chỗ nào cũng mở. */
export function CaseCard({ caseItem }: CaseCardProps) {
  const playable = isPlayable(caseItem.status);

  return (
    <article
      className={`relative flex w-full overflow-hidden rounded-[10px] border-2 border-kraft bg-kraft text-paper-ink shadow-card ${
        playable
          ? 'transition duration-150 hover:border-brass has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-brass motion-safe:hover:-translate-y-0.5'
          : ''
      }`}
    >
      <div
        className="flex w-9 shrink-0 items-center justify-center border-r border-paper-ink/25 bg-paper-ink/10"
        aria-hidden="true"
      >
        <span className="rotate-180 font-mono text-xs text-paper-ink-soft [writing-mode:vertical-rl]">
          {caseItem.code}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="relative">
          <CaseCover caseItem={caseItem} />
          {caseItem.status !== 'available' && (
            <span className="absolute top-2 left-2">
              <StatusBadge status={caseItem.status} />
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-4">
          <h2 className="font-serif text-lg leading-[26px] font-semibold text-balance">
            {playable ? (
              <Link
                to={casePath(caseItem.slug)}
                className="outline-none after:absolute after:inset-0"
              >
                {caseItem.title}
              </Link>
            ) : (
              caseItem.title
            )}
          </h2>
          <p className="mt-1 mb-4 text-sm leading-[22px] text-paper-ink-soft">{caseItem.teaser}</p>
          <p className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-paper-ink/25 pt-3 text-sm leading-[22px]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" aria-hidden="true" />
              {caseItem.metrics.estimatedDuration}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Gauge className="h-4 w-4" aria-hidden="true" />
              Độ khó: {DIFFICULTY_LABELS[caseItem.difficulty]}
            </span>
          </p>
        </div>
      </div>
    </article>
  );
}
