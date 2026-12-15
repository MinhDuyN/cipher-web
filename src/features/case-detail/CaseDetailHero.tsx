import { ArrowLeft, Clock, FileText, Layers, MapPin, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DocumentaryPlaceholder } from '@/components/ui/DocumentaryPlaceholder';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { CaseDetail } from '@/types/case';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface CaseDetailHeroProps {
  caseDetail: CaseDetail;
}

export function CaseDetailHero({ caseDetail }: CaseDetailHeroProps) {
  return (
    <section className="border-b border-hairline bg-obsidian archival-grid py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/cases"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-ink-secondary uppercase transition-colors hover:text-brass-soft"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Quay lại danh mục vụ án
        </Link>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-medium tracking-[0.18em] text-brass uppercase">
                {caseDetail.code}
              </span>
              <StatusBadge status={caseDetail.status} />
              {caseDetail.version && (
                <span className="rounded border border-hairline bg-charcoal px-2.5 py-0.5 font-mono text-[11px] text-ink-muted">
                  {caseDetail.version}
                </span>
              )}
            </div>

            <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl lg:text-5xl">
              {caseDetail.title}
            </h1>
            {caseDetail.subtitle && (
              <p className="mt-2 font-mono text-xs tracking-[0.22em] text-ink-muted uppercase">
                {caseDetail.subtitle}
              </p>
            )}

            <p className="mt-5 text-base leading-relaxed text-ink-secondary">
              {caseDetail.teaser}
            </p>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-brass/80" aria-hidden="true" />
                {caseDetail.locationLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Clock className="h-3.5 w-3.5 text-brass/80" aria-hidden="true" />
                {caseDetail.metrics.estimatedDuration}
              </span>
            </div>

            <dl className="mt-7 grid grid-cols-3 gap-3 rounded-lg border border-hairline bg-charcoal/80 p-4">
              <div>
                <dt className="flex items-center gap-1.5 font-mono text-[11px] text-ink-muted uppercase">
                  <Users className="h-3.5 w-3.5 text-brass/80" aria-hidden="true" />
                  Nhân vật
                </dt>
                <dd className="mt-1 font-mono text-lg font-semibold text-ink-primary">
                  {caseDetail.metrics.characterCount ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 font-mono text-[11px] text-ink-muted uppercase">
                  <Layers className="h-3.5 w-3.5 text-brass/80" aria-hidden="true" />
                  Nhiệm vụ
                </dt>
                <dd className="mt-1 font-mono text-lg font-semibold text-ink-primary">
                  {caseDetail.metrics.missionCount ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 font-mono text-[11px] text-ink-muted uppercase">
                  <FileText className="h-3.5 w-3.5 text-brass/80" aria-hidden="true" />
                  Chứng cứ
                </dt>
                <dd className="mt-1 font-mono text-lg font-semibold text-ink-primary">
                  {caseDetail.metrics.evidenceCount ?? '—'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-hairline">
              <DocumentaryPlaceholder
                code={caseDetail.code}
                label={caseDetail.coverAssetHint}
                sublabel={caseDetail.coverCaption}
                variant="cover"
                sealed={caseDetail.status === 'coming_soon'}
                assetUrl={
                  (caseDetail.coverAsset
                    ? getValidatedAssetDeliveryUrl(caseDetail.coverAsset)
                    : null) ?? caseDetail.coverAssetUrl
                }
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
