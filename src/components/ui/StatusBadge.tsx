import type { CaseStatus } from '@/types/case';

const STATUS: Record<CaseStatus, { label: string; tone: string }> = {
  available: { label: 'Đang mở', tone: 'border-status-open/50 text-status-open' },
  preview: { label: 'Xem trước', tone: 'border-brass/50 text-brass-soft' },
  coming_soon: { label: 'Sắp ra mắt', tone: 'border-control text-ink-secondary' },
};

export function StatusBadge({ status }: { status: CaseStatus }) {
  const { label, tone } = STATUS[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border bg-charcoal px-2.5 py-0.5 text-xs font-medium ${tone}`}
    >
      {label}
    </span>
  );
}
