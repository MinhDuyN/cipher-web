import { ArrowRight, Clock, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DocumentaryPlaceholder } from '@/components/ui/DocumentaryPlaceholder';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { CaseSummary } from '@/types/case';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface CaseCardProps {
  caseItem: CaseSummary;
}

const DIFFICULTY_LABELS: Record<CaseSummary['difficulty'], string> = {
  standard: 'Tiêu chuẩn',
  challenging: 'Thử thách',
  advanced: 'Nâng cao',
};

export function CaseCard({ caseItem }: CaseCardProps) {
  const isOpenable = caseItem.status === 'available' || caseItem.status === 'preview';

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-hairline bg-charcoal transition-colors hover:border-hairline-strong">
      <DocumentaryPlaceholder
        code={caseItem.code}
        label={caseItem.coverAssetHint}
        sublabel={caseItem.coverCaption}
        variant="cover"
        sealed={!isOpenable}
        minimalOverlay
        assetUrl={
          (caseItem.coverAsset
            ? getValidatedAssetDeliveryUrl(caseItem.coverAsset)
            : null) ?? caseItem.coverAssetUrl
        }
      />
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs tracking-[0.16em] text-brass uppercase">
              {caseItem.code}
            </span>
            <StatusBadge status={caseItem.status} />
          </div>
          <h3 className="mt-3 font-serif text-xl font-semibold tracking-tight text-ink-primary">
            {caseItem.title}
          </h3>
          {caseItem.subtitle && (
            <p className="mt-0.5 font-mono text-[11px] tracking-[0.16em] text-ink-muted uppercase">
              {caseItem.subtitle}
            </p>
          )}
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            {caseItem.teaser}
          </p>
        </div>
        <div className="mt-6 border-t border-hairline pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Clock className="h-3.5 w-3.5 text-brass/80" aria-hidden="true" />
              {caseItem.metrics.estimatedDuration}
            </span>
            <span className="font-mono">
              Độ khó: {DIFFICULTY_LABELS[caseItem.difficulty]}
            </span>
          </div>

          <div className="mt-4">
            {isOpenable ? (
              <Link
                to={`/cases/${caseItem.slug}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded border border-brass/70 bg-brass/10 px-4 py-2.5 text-sm font-medium text-brass-soft transition-colors hover:bg-brass hover:text-obsidian"
              >
                Mở chi tiết vụ án
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <div className="flex items-center justify-between rounded border border-hairline bg-obsidian/70 px-4 py-2.5 text-xs font-medium text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Hồ sơ chưa mở công khai
                </span>
                <span className="font-mono uppercase">ĐÃ NIÊM PHONG</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
