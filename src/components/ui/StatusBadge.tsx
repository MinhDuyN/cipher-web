import type { CaseStatus } from '@/types/case';

interface StatusBadgeProps {
  status: CaseStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (status === 'available') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-status-open/35 bg-status-open/10 px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wider text-status-open uppercase">
        <span className="h-1.5 w-1.5 rounded-full bg-status-open" aria-hidden="true" />
        Đang mở
      </span>
    );
  }

  if (status === 'preview') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-brass/40 bg-brass/10 px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wider text-brass-soft uppercase">
        <span className="h-1.5 w-1.5 rounded-full bg-brass" aria-hidden="true" />
        Xem trước
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline-strong bg-slate-panel px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wider text-status-pending uppercase">
      <span className="h-1.5 w-1.5 rounded-full bg-status-pending" aria-hidden="true" />
      Sắp ra mắt
    </span>
  );
}
