import { useRef } from 'react';
import { Maximize, Maximize2, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { DEFAULT_BGM_VOLUME } from '@/services/roomAudio';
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
  const lastNonZeroVolumeRef = useRef(
    settings.bgmVolume > 0 ? settings.bgmVolume : DEFAULT_BGM_VOLUME,
  );
  const volumePercent = Math.round(settings.bgmVolume * 100);
  const isMuted = settings.bgmVolume <= 0;

  const handleToggleMute = () => {
    if (isMuted) {
      const restored =
        lastNonZeroVolumeRef.current > 0
          ? lastNonZeroVolumeRef.current
          : DEFAULT_BGM_VOLUME;
      onChange({ ...settings, bgmVolume: restored });
    } else {
      lastNonZeroVolumeRef.current = settings.bgmVolume;
      onChange({ ...settings, bgmVolume: 0 });
    }
  };

  const handleVolumeChange = (percent: number) => {
    const nextVolume = Math.min(1, Math.max(0, percent / 100));
    if (nextVolume > 0) {
      lastNonZeroVolumeRef.current = nextVolume;
    }
    onChange({ ...settings, bgmVolume: nextVolume });
  };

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
        <div className="space-y-1.5 rounded border border-hairline bg-obsidian/60 px-2.5 py-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="bgm-volume-slider"
              className="flex items-center gap-1.5 text-ink-primary"
            >
              <button
                type="button"
                onClick={handleToggleMute}
                className="rounded p-0.5 text-brass transition-colors hover:bg-slate-panel hover:text-brass-soft"
                aria-label={isMuted ? 'Bật nhạc nền' : 'Tắt tiếng nhạc nền'}
                title={isMuted ? 'Bật nhạc nền' : 'Tắt tiếng nhạc nền'}
              >
                {isMuted ? (
                  <VolumeX className="h-3.5 w-3.5 text-ink-muted" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
              <span>Âm lượng nhạc nền</span>
            </label>
            <span className="font-mono text-[11px] font-semibold text-brass-soft tabular-nums">
              {volumePercent}%
            </span>
          </div>
          <input
            id="bgm-volume-slider"
            type="range"
            min={0}
            max={100}
            step={1}
            value={volumePercent}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-panel accent-[#C69C6D]"
            aria-label="Thanh kéo điều chỉnh âm lượng nhạc nền"
          />
        </div>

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
          className="pointer-coarse:hidden inline-flex w-full items-center justify-center gap-2 rounded border border-hairline-strong bg-obsidian px-3 py-2 text-xs font-medium text-ink-primary transition-colors hover:border-brass/60 hover:text-brass-soft"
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
