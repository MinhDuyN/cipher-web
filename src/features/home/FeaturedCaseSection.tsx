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
          index="01"
          eyebrow="Hồ sơ nổi bật"
          title="Hồ sơ nổi bật hiện tại"
          description="Vụ án đầu tiên mở màn cho hệ thống điều tra Cipher — được thiết kế theo chuẩn tài liệu thực tế và bảo vệ nội dung chống spoiler."
        />

        <div className="mt-10 overflow-hidden rounded-lg border border-hairline bg-charcoal">
          <div className="grid lg:grid-cols-12">
            <div className="lg:col-span-6">
              <DocumentaryPlaceholder
                code={featuredCase.code}
                label={featuredCase.coverAssetHint}
                sublabel={featuredCase.coverCaption}
                variant="cover"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs tracking-[0.16em] text-brass uppercase">
                    {featuredCase.code}
                    {featuredCase.version ? ` · ${featuredCase.version}` : ''}
                  </span>
                  <StatusBadge status={featuredCase.status} />
                </div>

                <h3 className="mt-4 font-serif text-2xl font-semibold tracking-tight text-ink-primary sm:text-3xl">
                  {featuredCase.title}
                </h3>
                {featuredCase.subtitle && (
                  <p className="mt-1 font-mono text-xs tracking-[0.18em] text-ink-muted uppercase">
                    {featuredCase.subtitle}
                  </p>
                )}

                <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  {featuredCase.teaser}
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-3 border-y border-hairline py-4 text-xs sm:grid-cols-4">
                  <div>
                    <dt className="flex items-center gap-1.5 font-mono text-ink-muted uppercase">
                      <Users className="h-3.5 w-3.5 text-brass/80" aria-hidden="true" />
                      Nhân vật
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-ink-primary">
                      {featuredCase.metrics.characterCount ?? '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 font-mono text-ink-muted uppercase">
                      <Layers className="h-3.5 w-3.5 text-brass/80" aria-hidden="true" />
                      Nhiệm vụ
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-ink-primary">
                      {featuredCase.metrics.missionCount ?? '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 font-mono text-ink-muted uppercase">
                      <FileText className="h-3.5 w-3.5 text-brass/80" aria-hidden="true" />
                      Chứng cứ
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-ink-primary">
                      {featuredCase.metrics.evidenceCount ?? '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 font-mono text-ink-muted uppercase">
                      <Clock className="h-3.5 w-3.5 text-brass/80" aria-hidden="true" />
                      Thời lượng
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-ink-primary">
                      {featuredCase.metrics.estimatedDuration}
                    </dd>
                  </div>
                </dl>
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
