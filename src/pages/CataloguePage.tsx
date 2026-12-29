import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CaseCard } from '@/features/catalogue/CaseCard';
import { CaseFilterBar, type CaseFilterValue } from '@/features/catalogue/CaseFilterBar';
import { useAsyncQuery } from '@/hooks/useAsyncQuery';
import { caseRepository } from '@/services/caseRepository';

export function CataloguePage() {
  const [filter, setFilter] = useState<CaseFilterValue>('all');
  const { state, retry } = useAsyncQuery(
    (signal) => caseRepository.listCases('all', { signal }),
    [],
    {
      isEmpty: (items) => items.length === 0,
      errorMessage: 'Không thể tải danh mục vụ án lúc này. Vui lòng thử lại.',
    },
  );
  const cases = state.status === 'success' ? state.data : [];

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <SectionHeader
        as="h1"
        title="Danh mục vụ án"
        description="Chọn một vụ để xem hồ sơ và bắt đầu điều tra."
      />
      <CaseFilterBar activeFilter={filter} onChange={setFilter} cases={cases} />

      {state.status === 'loading' && (
        <p className="py-16 text-center text-sm text-ink-secondary" role="status">
          Đang tải danh mục vụ án…
        </p>
      )}

      {state.status === 'error' && (
        <div
          className="mt-6 rounded-md border border-hairline bg-charcoal p-8 text-center"
          role="alert"
        >
          <p className="text-base text-ink-secondary">{state.error.userMessage}</p>
          <Button onClick={retry} className="mt-5">
            Thử lại
          </Button>
        </div>
      )}

      {state.status === 'empty' && (
        <p className="mt-6 rounded-md border border-hairline bg-charcoal p-8 text-center text-base text-ink-secondary">
          Chưa có vụ án nào.
        </p>
      )}

      {cases.length > 0 && (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2">
          {cases
            .filter((item) => filter === 'all' || item.status === filter)
            .map((item, index) => (
              <li key={item.id} className="flex">
                <CaseCard caseItem={item} number={index + 1} />
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
