import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { CaseCover } from '@/components/ui/CaseCover';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DIFFICULTY_LABELS, isPlayable } from '@/constants/caseEntry';
import { InvestigationStartPanel } from '@/features/case-detail/InvestigationStartPanel';
import type { SavedCaseProgress } from '@/services/playerSessionRepository';
import type { CaseDetail } from '@/types/case';

interface CaseDetailHeroProps {
  caseDetail: CaseDetail;
  progress: SavedCaseProgress | null;
}

export function CaseDetailHero({ caseDetail, progress }: CaseDetailHeroProps) {
  const { metrics } = caseDetail;
  const facts = [
    { label: 'Thời lượng', value: metrics.estimatedDuration },
    { label: 'Độ khó', value: DIFFICULTY_LABELS[caseDetail.difficulty] },
    ...(metrics.missionCount ? [{ label: 'Số chặng', value: metrics.missionCount }] : []),
    { label: 'Địa điểm', value: caseDetail.locationLabel },
  ];

  return (
    <section className="border-b border-hairline bg-charcoal">
      <div className="mx-auto max-w-6xl px-4 pt-3 pb-8 sm:px-6 sm:pb-12 lg:px-8">
        <Link to="/cases" className={buttonClasses('ghost', '-ml-4')}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Danh mục vụ án
        </Link>

        <div className="mt-2 grid gap-8 lg:grid-cols-2 lg:items-start">
          <div>
            <p className="flex flex-wrap items-center gap-3 text-sm text-ink-secondary">
              <span className="font-mono">{caseDetail.code}</span>
              {caseDetail.status !== 'available' && <StatusBadge status={caseDetail.status} />}
            </p>
            <h1 className="mt-1 font-serif text-[30px] leading-[38px] font-semibold text-balance text-ink-primary sm:text-[40px] sm:leading-[48px]">
              {caseDetail.title}
            </h1>
            <p className="mt-3 max-w-[60ch] text-base leading-[26px] text-ink-secondary">
              {caseDetail.teaser}
            </p>
            <div className="mt-6">
              <InvestigationStartPanel
                slug={caseDetail.slug}
                playable={isPlayable(caseDetail.status)}
                progress={progress}
                contentNotice={caseDetail.contentNotice}
              />
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-hairline pt-5">
              {facts.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-xs text-ink-muted">{label}</dt>
                  <dd className="mt-0.5 text-base leading-[26px] text-ink-primary">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <CaseCover
            caseItem={caseDetail}
            className="rounded-[10px] border border-hairline shadow-card"
          />
        </div>
      </div>
    </section>
  );
}
