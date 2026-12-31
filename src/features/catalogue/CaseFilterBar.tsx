import type { CaseStatus, CaseSummary } from '@/types/case';

export type CaseFilterValue = 'all' | CaseStatus;

interface CaseFilterBarProps {
  activeFilter: CaseFilterValue;
  onChange: (value: CaseFilterValue) => void;
  cases: readonly CaseSummary[];
}

const FILTER_OPTIONS: { value: CaseFilterValue; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'available', label: 'Đang mở' },
  { value: 'preview', label: 'Xem trước' },
  { value: 'coming_soon', label: 'Sắp ra mắt' },
  { value: 'paused', label: 'Tạm ngưng' },
];

/** Chỉ hiện nhóm có vụ án; mọi vụ cùng một trạng thái thì không cần lọc. */
export function CaseFilterBar({ activeFilter, onChange, cases }: CaseFilterBarProps) {
  const options = FILTER_OPTIONS.map((option) => ({
    ...option,
    count:
      option.value === 'all'
        ? cases.length
        : cases.filter((item) => item.status === option.value).length,
  })).filter((option) => option.count > 0);
  if (options.length < 3) return null;

  return (
    <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Lọc theo trạng thái">
      {options.map(({ value, label, count }) => {
        const isActive = activeFilter === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(value)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors ${
              isActive
                ? 'border-accent bg-slate-hover text-ink-primary'
                : 'border-control text-ink-secondary hover:border-accent hover:text-ink-primary'
            }`}
          >
            {label}
            <span className="font-mono text-xs text-ink-muted">{count}</span>
          </button>
        );
      })}
    </div>
  );
}
