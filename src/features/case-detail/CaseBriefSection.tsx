import type { CaseDetail } from '@/types/case';

interface CaseBriefSectionProps {
  caseDetail: CaseDetail;
}

const HEADING = 'font-display text-[28px] leading-[1.2] font-bold text-ink-primary sm:text-[36px]';

export function CaseBriefSection({ caseDetail }: CaseBriefSectionProps) {
  const { publicBriefing, investigationScope, canonNotice } = caseDetail;
  // Đoạn cuối thường là câu hỏi của vụ án: tách ra làm điểm nhấn.
  const last = publicBriefing[publicBriefing.length - 1];
  const question = publicBriefing.length > 1 && last.trim().endsWith('?') ? last : null;
  const [lead, ...rest] = question ? publicBriefing.slice(0, -1) : publicBriefing;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start lg:gap-14">
      <section>
        <h2 className={HEADING}>Tóm tắt vụ án</h2>
        <div className="mt-4 max-w-[64ch] space-y-4 text-base leading-7 text-ink-secondary">
          <p className="text-lg leading-8 text-ink-primary">{lead}</p>
          {rest.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {question && (
          <p className="mt-8 max-w-[44ch] border-t-4 border-marker pt-5 font-display text-[28px] leading-[1.3] font-bold text-balance text-ink-primary">
            {question}
          </p>
        )}
        {canonNotice && <p className="mt-8 text-sm leading-[22px] text-ink-muted">{canonNotice}</p>}
      </section>

      <section>
        <h2 className={HEADING}>Trong hồ sơ có</h2>
        <ul className="mt-3 divide-y divide-hairline">
          {investigationScope.map((item) => {
            // "8 nhân vật…": số đứng đầu thành chữ lớn, phần còn lại là chú thích.
            const [, count, label] = /^(\d+)\s+(.+)$/.exec(item) ?? [null, null, item];
            return (
              <li key={item} className="flex items-baseline gap-4 py-3.5 last:pb-0">
                {count && (
                  <span className="min-w-9 shrink-0 font-display text-[36px] leading-10 font-bold text-ink-primary">
                    {count}{' '}
                  </span>
                )}
                <span className="text-base leading-[26px] text-ink-secondary">{label}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
