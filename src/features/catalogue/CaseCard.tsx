import { Link } from 'react-router-dom';
import { CaseCover } from '@/components/ui/CaseCover';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { casePath, DIFFICULTY_LABELS, isPlayable } from '@/constants/caseEntry';
import type { CaseSummary } from '@/types/case';

interface CaseCardProps {
  caseItem: CaseSummary;
  number: number;
}

/** Ảnh hiện trường in khổ lớn, có dấu mộc đánh số. Liên kết ở tên vụ án phủ kín thẻ nên bấm chỗ nào cũng mở. */
export function CaseCard({ caseItem, number }: CaseCardProps) {
  const playable = isPlayable(caseItem.status);

  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-[10px] border border-hairline bg-charcoal p-3 pb-6 outline-offset-4 transition-colors hover:border-hairline-strong sm:p-4 sm:pb-7 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-accent">
      <div className="relative overflow-hidden bg-obsidian">
        <CaseCover
          caseItem={caseItem}
          className={playable ? 'transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]' : ''}
        />
        <span className="evidence-marker absolute! top-3 left-3" aria-hidden="true">
          {number}
        </span>
        {caseItem.status !== 'available' && (
          <span className="absolute top-3 right-3">
            <StatusBadge status={caseItem.status} />
          </span>
        )}
      </div>
      <h2 className="mt-4 font-display text-[28px] leading-[1.2] font-bold text-balance text-ink-primary sm:text-[34px]">
        {playable ? (
          <Link
            to={casePath(caseItem.slug)}
            className="decoration-marker decoration-4 underline-offset-8 outline-none group-hover:underline after:absolute after:inset-0"
          >
            {caseItem.title}
          </Link>
        ) : (
          caseItem.title
        )}
      </h2>
      <p className="mt-2 max-w-[60ch] text-base leading-[26px] text-ink-secondary">{caseItem.teaser}</p>
      <p className="mt-3 text-sm leading-[22px] text-ink-muted">
        {caseItem.metrics.estimatedDuration} · Độ khó: {DIFFICULTY_LABELS[caseItem.difficulty]}
      </p>
    </article>
  );
}
