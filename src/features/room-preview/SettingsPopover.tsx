import { Maximize, Maximize2, RotateCcw, X } from 'lucide-react';
import type { RoomSettings } from '@/types/roomPreview';

interface SettingsPopoverProps {
  settings: RoomSettings;
  onChange: (next: RoomSettings) => void;
  onResetView: () => void;
  onResetBoard: () => void;
  onReopenFullscreenGuide: () => void;
  onClose: () => void;
}

export function SettingsPopover({
  settings,
  onChange,
  onResetView,
  onResetBoard,
  onReopenFullscreenGuide,
  onClose,
}: SettingsPopoverProps) {
  return (
    <div
      className="absolute top-14 right-3 z-50 w-76 rounded-lg border border-hairline-strong bg-charcoal/98 p-4 shadow-2xl backdrop-blur-md"
      role="dialog"
      aria-label="Cài đặt phòng điều tra"
    >
      <div className="flex items-center justify-between border-b border-hairline pb-2.5">
        <span className="font-mono text-xs font-semibold tracking-[0.16em] text-brass uppercase">
          Cài đặt bảng điều tra
        </span>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-ink-secondary transition-colors hover:bg-slate-panel hover:text-ink-primary"
          aria-label="Đóng cài đặt"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 space-y-3 text-xs">
        <label className="flex cursor-pointer items-center justify-between gap-3">
          <span className="text-ink-primary">Hiển thị lưới chấm định vị</span>
          <input
            type="checkbox"
            checked={settings.showGrid}
            onChange={(e) => onChange({ ...settings, showGrid: e.target.checked })}
            className="h-4 w-4 accent-[#C69C6D]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-3">
          <span className="text-ink-primary">Hiển thị dây liên kết chứng cứ</span>
          <input
            type="checkbox"
            checked={settings.showConnections}
            onChange={(e) =>
              onChange({ ...settings, showConnections: e.target.checked })
            }
            className="h-4 w-4 accent-[#C69C6D]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-3">
          <span className="text-ink-primary">Độ nghiêng tự nhiên của thẻ ghim</span>
          <input
            type="checkbox"
            checked={settings.showPinRotation}
            onChange={(e) =>
              onChange({ ...settings, showPinRotation: e.target.checked })
            }
            className="h-4 w-4 accent-[#C69C6D]"
          />
        </label>
      </div>

      <div className="mt-4 space-y-2 border-t border-hairline pt-3">
        <button
          type="button"
          onClick={() => {
            onResetView();
            onClose();
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded border border-hairline-strong bg-obsidian px-3 py-2 text-xs font-medium text-ink-primary transition-colors hover:border-brass/60 hover:text-brass-soft"
        >
          <Maximize2 className="h-3.5 w-3.5 text-brass" />
          Đặt lại góc nhìn bảng (100%)
        </button>

        <button
          type="button"
          onClick={() => {
            onReopenFullscreenGuide();
            onClose();
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded border border-hairline-strong bg-obsidian px-3 py-2 text-xs font-medium text-ink-primary transition-colors hover:border-brass/60 hover:text-brass-soft"
        >
          <Maximize className="h-3.5 w-3.5 text-brass" />
          Hướng dẫn toàn màn hình (F11)
        </button>

        <button
          type="button"
          onClick={() => {
            onResetBoard();
            onClose();
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded border border-hairline bg-obsidian/70 px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-hairline-strong hover:text-ink-primary"
        >
          <RotateCcw className="h-3.5 w-3.5 text-brass/80" />
          Đặt lại toàn bộ bố cục mẫu
        </button>
      </div>
    </div>
  );
}
