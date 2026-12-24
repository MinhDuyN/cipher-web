import { Maximize, X } from 'lucide-react';

interface FullscreenOnboardingBannerProps {
  onDismiss: () => void;
}

export function FullscreenOnboardingBanner({
  onDismiss,
}: FullscreenOnboardingBannerProps) {
  return (
    <div
      role="status"
      aria-label="Khuyến nghị chế độ toàn màn hình"
      className="pointer-coarse:hidden fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-md rounded-lg border border-brass/50 bg-charcoal/95 p-4 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded border border-brass/40 bg-brass/15 text-brass">
          <Maximize className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold leading-relaxed text-ink-primary">
            Cipher khuyến nghị sử dụng chế độ toàn màn hình để có không gian điều tra tốt nhất.
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
            Nhấn phím{' '}
            <kbd className="rounded border border-brass/50 bg-obsidian px-1.5 py-0.5 font-mono text-[11px] font-semibold text-brass-soft">
              F11
            </kbd>{' '}
            để bật hoặc tắt chế độ toàn màn hình của trình duyệt bất cứ lúc nào.
          </p>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-ink-muted">
              Có thể mở lại trong Cài đặt
            </span>
            <button
              type="button"
              onClick={onDismiss}
              className="rounded border border-brass/60 bg-brass/15 px-3 py-1 text-xs font-medium text-brass-soft transition-colors hover:bg-brass/25"
            >
              Đã hiểu
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="rounded p-1 text-ink-muted transition-colors hover:bg-slate-panel hover:text-ink-primary"
          aria-label="Đóng thông báo toàn màn hình"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
