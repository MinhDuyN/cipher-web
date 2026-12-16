import { ArrowRight, Clock, FileText, Layers, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DocumentaryPlaceholder } from '@/components/ui/DocumentaryPlaceholder';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { CaseSummary } from '@/types/case';

interface FeaturedCaseSectionProps {
  featuredCase: CaseSummary;
}

export function FeaturedCaseSection({ featuredCase }: FeaturedCaseSectionProps) {
  return (
    <section className="border-b border-hairline bg-charcoal/40 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Hồ sơ nổi bật"
          title="Vụ án đang nhận điều tra"
          description="Bắt đầu bằng dữ kiện công khai, đối chiếu từng lời khai và mở hồ sơ mới chỉ khi lập luận đã có căn cứ."
        />

        <div className="mt-10 overflow-hidden border-y border-hairline bg-charcoal/70 sm:rounded-xl sm:border">
          <div className="grid lg:grid-cols-12">
            <div className="lg:col-span-6">
              <DocumentaryPlaceholder
                code={featuredCase.code}
                label={featuredCase.coverAssetHint}
                sublabel={featuredCase.coverCaption}
                variant="cover"
                minimalOverlay
                assetUrl={featuredCase.coverAsset?.deliveryUrl ?? featuredCase.coverAssetUrl}
              />
            </div>
            <div className="relative flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-8">
              <div className="absolute top-0 left-0 h-full w-1 bg-gradient-to-b from-brass via-brass/20 to-transparent" aria-hidden="true" />
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-brass-soft uppercase">
                    Hồ sơ đang điều tra
                  </span>
                  <StatusBadge status={featuredCase.status} />
                </div>

                <h3 className="mt-4 font-serif text-2xl font-semibold tracking-tight text-ink-primary sm:text-3xl">
                  {featuredCase.title}
                </h3>
                {featuredCase.subtitle && (
                  <p className="mt-2 font-mono text-[10px] tracking-[0.18em] text-ink-muted uppercase">
                    {featuredCase.subtitle}
                  </p>
                )}

                <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  {featuredCase.teaser}
                </p>

                <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-hairline bg-hairline text-xs sm:grid-cols-4">
                  {[
                    { icon: Users, label: 'Nhân vật', value: featuredCase.metrics.characterCount ?? '—' },
                    { icon: Layers, label: 'Nhiệm vụ', value: featuredCase.metrics.missionCount ?? '—' },
                    { icon: FileText, label: 'Chứng cứ', value: featuredCase.metrics.evidenceCount ?? '—' },
                    { icon: Clock, label: 'Thời lượng', value: featuredCase.metrics.estimatedDuration },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="bg-obsidian/70 px-3 py-3">
                      <dt className="flex items-center gap-1.5 font-mono text-[10px] text-ink-muted uppercase">
                        <Icon className="h-3.5 w-3.5 text-brass/80" aria-hidden="true" />
                        {label}
                      </dt>
                      <dd className="mt-1 font-mono text-sm font-medium text-ink-primary">{value}</dd>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2">
                  {featuredCase.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-hairline bg-obsidian px-2.5 py-1 text-xs text-ink-secondary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <Link
                  to={`/cases/${featuredCase.slug}`}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded border border-brass bg-brass px-4 py-2.5 text-sm font-semibold text-obsidian transition-colors hover:bg-brass-soft"
                >
                  Xem hồ sơ vụ án
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
