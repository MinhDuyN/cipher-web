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
    <section>
      <div className="relative flex min-h-[min(64svh,620px)] flex-col justify-end overflow-hidden bg-obsidian">
        <CaseCover caseItem={caseDetail} className="stage-photo absolute! inset-0 aspect-auto!" />
        <div
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(16_15_13/0.88),rgb(16_15_13/0.35)_45%,rgb(16_15_13/0.3))]"
          aria-hidden="true"
        />
        <div className="relative mx-auto flex w-full max-w-[1320px] flex-1 flex-col justify-between gap-32 px-4 pt-3 pb-8 text-white sm:px-6 lg:px-8">
          <Link
            to="/cases"
            className={buttonClasses('ghost', '-ml-4 self-start text-white! hover:bg-white/15! focus-visible:outline-white!')}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Danh mục vụ án
          </Link>
          <div>
            {caseDetail.status !== 'available' && <StatusBadge status={caseDetail.status} />}
            <h1 className="font-display text-[44px] leading-[1.1] font-bold text-balance sm:text-[72px] lg:text-[92px]">
              {caseDetail.title}
            </h1>
            <p className="mt-4 max-w-[60ch] text-lg leading-7 text-white/90">{caseDetail.teaser}</p>
          </div>
        </div>
      </div>

      <div className="bg-charcoal">
        <div className="mx-auto grid max-w-[1320px] gap-x-14 gap-y-8 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <InvestigationStartPanel
            slug={caseDetail.slug}
            playable={isPlayable(caseDetail.status)}
            paused={caseDetail.status === 'paused'}
            progress={progress}
            contentNotice={caseDetail.contentNotice}
          />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-sm leading-5 text-ink-muted">{label}</dt>
                <dd className="mt-0.5 font-display text-xl leading-7 font-semibold text-ink-primary">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
