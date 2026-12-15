import type { CaseStatus } from '@/types/case';

export type CaseFilterValue = 'all' | CaseStatus;

interface CaseFilterBarProps {
  activeFilter: CaseFilterValue;
  onChange: (value: CaseFilterValue) => void;
  counts: {
    all: number;
    available: number;
    preview: number;
    coming_soon: number;
  };
}

const FILTER_OPTIONS: { value: CaseFilterValue; label: string }[] = [
  { value: 'all', label: 'Tất cả hồ sơ' },
  { value: 'available', label: 'Đang mở' },
  { value: 'preview', label: 'Xem trước' },
  { value: 'coming_soon', label: 'Sắp ra mắt' },
];

export function CaseFilterBar({
  activeFilter,
  onChange,
  counts,
}: CaseFilterBarProps) {
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="tablist"
      aria-label="Lọc danh mục vụ án theo trạng thái"
    >
      {FILTER_OPTIONS.map((option) => {
        const isActive = activeFilter === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={[
              'inline-flex items-center gap-2 rounded border px-3.5 py-2 text-xs font-medium tracking-wide transition-colors',
              isActive
                ? 'border-brass bg-brass/15 text-brass-soft'
                : 'border-hairline bg-charcoal text-ink-secondary hover:border-hairline-strong hover:text-ink-primary',
            ].join(' ')}
          >
            <span>{option.label}</span>
            <span className="rounded bg-obsidian/80 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
              {counts[option.value]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
