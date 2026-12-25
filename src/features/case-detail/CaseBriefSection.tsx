import type { CaseDetail } from '@/types/case';

interface CaseBriefSectionProps {
  caseDetail: CaseDetail;
}

const HEADING = 'font-serif text-[22px] leading-[30px] font-semibold';

export function CaseBriefSection({ caseDetail }: CaseBriefSectionProps) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start">
      <section className="max-w-[760px] rounded-sm bg-paper p-5 text-paper-ink shadow-paper sm:p-12">
        <h2 className={HEADING}>Tóm tắt vụ án</h2>
        <div className="mt-4 max-w-[68ch] space-y-4 font-serif text-base leading-[26px]">
          {caseDetail.publicBriefing.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {caseDetail.canonNotice && (
          <p className="mt-6 border-t border-paper-ink/25 pt-4 text-sm leading-[22px] text-paper-ink-soft">
            {caseDetail.canonNotice}
          </p>
        )}
      </section>

      <section>
        <h2 className={`${HEADING} text-ink-primary`}>Trong hồ sơ có</h2>
        <ul className="mt-3 divide-y divide-hairline border-y border-hairline">
          {caseDetail.investigationScope.map((item) => (
            <li key={item} className="py-3 text-base leading-[26px] text-ink-secondary">
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
