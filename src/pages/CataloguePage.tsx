import { useMemo, useState } from 'react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CaseCard } from '@/features/catalogue/CaseCard';
import {
  CaseFilterBar,
  type CaseFilterValue,
} from '@/features/catalogue/CaseFilterBar';
import { useAsyncQuery } from '@/hooks/useAsyncQuery';
import { caseRepository } from '@/services/caseRepository';

export function CataloguePage() {
  const [filter, setFilter] = useState<CaseFilterValue>('all');

  const { state: allCasesState } = useAsyncQuery(
    (signal) => caseRepository.listCases('all', { signal }),
    [],
    {
      errorMessage: 'Không thể tải danh mục hồ sơ vụ án lúc này.',
    },
  );

  const { state: filteredState, retry } = useAsyncQuery(
    (signal) => caseRepository.listCases(filter, { signal }),
    [filter],
    {
      isEmpty: (items) => items.length === 0,
      errorMessage: 'Không thể tải danh sách hồ sơ theo bộ lọc. Vui lòng thử lại.',
    },
  );

  const counts = useMemo(() => {
    const allCases = allCasesState.status === 'success' ? allCasesState.data : [];
    return {
      all: allCases.length,
      available: allCases.filter((item) => item.status === 'available').length,
      preview: allCases.filter((item) => item.status === 'preview').length,
      coming_soon: allCases.filter((item) => item.status === 'coming_soon').length,
    };
  }, [allCasesState]);

  return (
    <div className="bg-obsidian py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            index="LƯU TRỮ"
            eyebrow="Danh mục vụ án"
            title="Danh mục hồ sơ vụ án Cipher"
            description="Khám phá các vụ án hiện có và lộ trình hồ sơ sắp phát hành. Mỗi vụ án vận hành độc lập trên cùng một nền tảng điều tra."
          />
          <CaseFilterBar
            activeFilter={filter}
            onChange={setFilter}
            counts={counts}
          />
        </div>

        {filteredState.status === 'loading' && (
          <div className="mt-12 py-12 text-center" aria-live="polite">
            <p className="font-mono text-xs tracking-[0.18em] text-ink-muted uppercase">
              Đang tải danh mục hồ sơ...
            </p>
          </div>
        )}

        {filteredState.status === 'error' && (
          <div
            className="mt-10 rounded-lg border border-hairline bg-charcoal p-8 text-center"
            role="alert"
          >
            <p className="text-sm text-ink-secondary">
              {filteredState.error.userMessage}
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-5 inline-flex items-center rounded border border-brass/70 bg-obsidian px-4 py-2 text-xs font-semibold text-brass-soft transition-colors hover:border-brass"
            >
              Thử lại
            </button>
          </div>
        )}

        {filteredState.status === 'empty' && (
          <div className="mt-10 rounded-lg border border-hairline bg-charcoal p-10 text-center">
            <p className="text-sm text-ink-secondary">
              Chưa có dữ liệu hồ sơ vụ án nào thuộc nhóm trạng thái này.
            </p>
          </div>
        )}

        {filteredState.status === 'success' && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {filteredState.data.map((caseItem) => (
              <CaseCard key={caseItem.id} caseItem={caseItem} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
