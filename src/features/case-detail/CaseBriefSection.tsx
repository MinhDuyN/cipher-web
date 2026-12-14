import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import type { CaseDetail } from '@/types/case';

interface CaseBriefSectionProps {
  caseDetail: CaseDetail;
}

export function CaseBriefSection({ caseDetail }: CaseBriefSectionProps) {
  return (
    <section className="space-y-8">
      <SectionHeader
        index="01"
        eyebrow="Hồ sơ công khai"
        title="Giới thiệu vụ án (Không tiết lộ nội dung ẩn)"
      />

      <div className="space-y-4 rounded-lg border border-hairline bg-charcoal p-6 sm:p-8">
        {caseDetail.publicBriefing.map((paragraph, index) => (
          <p key={index} className="text-sm leading-relaxed text-ink-secondary sm:text-base">
            {paragraph}
          </p>
        ))}

        {caseDetail.canonNotice && (
          <div className="mt-6 flex items-start gap-3 rounded border border-brass/25 bg-obsidian/80 p-4 text-xs leading-relaxed text-ink-secondary">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
            <span>{caseDetail.canonNotice}</span>
          </div>
        )}
      </div>

      <div className="rounded-lg border border-hairline bg-charcoal p-6 sm:p-8">
        <h3 className="font-mono text-xs font-medium tracking-[0.18em] text-brass uppercase">
          Cấu trúc điều tra công khai
        </h3>
        <ul className="mt-4 space-y-3">
          {caseDetail.investigationScope.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 text-sm leading-relaxed text-ink-secondary"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-status-open"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
