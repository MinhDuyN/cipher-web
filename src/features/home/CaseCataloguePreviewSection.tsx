import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CaseCard } from '@/features/catalogue/CaseCard';
import type { CaseSummary } from '@/types/case';

interface CaseCataloguePreviewSectionProps {
  cases: CaseSummary[];
}

export function CaseCataloguePreviewSection({ cases }: CaseCataloguePreviewSectionProps) {
  return (
    <section className="border-b border-hairline bg-obsidian py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeader
            index="02"
            eyebrow="Danh mục vụ án"
            title="Danh sách hồ sơ vụ án"
            description="Lộ trình 5–10 vụ án độc lập vận hành trên cùng một nền tảng điều tra. Các vụ án tiếp theo sẽ mở khóa dần sau khi hoàn tất thẩm định."
          />

          <Link
            to="/cases"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded border border-hairline-strong bg-charcoal px-4 py-2 text-sm font-medium text-ink-primary transition-colors hover:border-brass/60 hover:text-brass-soft sm:self-auto"
          >
            Xem toàn bộ danh mục
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
          {cases.map((caseItem) => (
            <CaseCard key={caseItem.id} caseItem={caseItem} />
          ))}
        </div>
      </div>
    </section>
  );
}
