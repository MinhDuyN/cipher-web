import { ArrowLeft, Home, Play, RotateCcw, X } from 'lucide-react';

interface ExitSessionDialogProps {
  onContinue: () => void;
  onStartNew: () => void;
  onGoHome: () => void;
}

export function ExitSessionDialog({
  onContinue,
  onStartNew,
  onGoHome,
}: ExitSessionDialogProps) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-session-title"
      onClick={onContinue}
    >
      <section
        className="w-full max-w-md rounded-lg border border-hairline-strong bg-charcoal p-5 shadow-2xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-brass uppercase">
              Phiên điều tra được lưu
            </p>
            <h2 id="exit-session-title" className="mt-1 font-serif text-xl font-semibold text-ink-primary">
              Bạn muốn làm gì tiếp?
            </h2>
          </div>
          <button
            type="button"
            onClick={onContinue}
            className="rounded border border-hairline-strong bg-obsidian p-1.5 text-ink-secondary hover:text-ink-primary"
            aria-label="Tiếp tục điều tra"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
          Tiến trình và vị trí chứng cứ trên bảng đã được lưu trên thiết bị này.
        </p>
        <div className="mt-5 grid gap-2.5">
          <button
            type="button"
            onClick={onContinue}
            className="flex items-center justify-center gap-2 rounded border border-brass bg-brass px-4 py-3 text-sm font-semibold text-obsidian hover:bg-brass-soft"
          >
            <Play className="h-4 w-4" />
            Tiếp tục điều tra
          </button>
          <button
            type="button"
            onClick={onStartNew}
            className="flex items-center justify-center gap-2 rounded border border-hairline-strong bg-obsidian px-4 py-3 text-sm font-medium text-ink-primary hover:border-brass/60"
          >
            <RotateCcw className="h-4 w-4" />
            Chơi mới từ đầu
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center justify-center gap-2 rounded border border-hairline bg-charcoal px-4 py-3 text-sm text-ink-secondary hover:text-ink-primary"
          >
            <Home className="h-4 w-4" />
            Về trang chủ
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}
