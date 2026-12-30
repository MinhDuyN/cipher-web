import { useRef } from 'react';
import { Maximize2, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { BGM_ENABLED, DEFAULT_BGM_VOLUME } from '@/services/roomAudio';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { RoomSettings } from '@/types/roomPreview';

interface SettingsPopoverProps {
  settings: RoomSettings;
  onChange: (next: RoomSettings) => void;
  onResetView: () => void;
  onResetBoard: () => void;
  onClose: () => void;
}

export function SettingsPopover({
  settings,
  onChange,
  onResetView,
  onResetBoard,
  onClose,
}: SettingsPopoverProps) {
  const panelRef = useDialogFocus<HTMLDivElement>(onClose);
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
      ref={panelRef}
      tabIndex={-1}
      className="absolute top-full right-3 z-50 mt-2 max-h-[calc(100dvh-10rem)] w-80 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-[10px] border border-hairline-strong bg-slate-panel p-4 shadow-dialog outline-none"
      role="dialog"
      aria-label="Cài đặt"
    >
      <div className="flex items-center justify-between border-b border-hairline pb-2.5">
        <span className="font-display text-lg font-semibold text-ink-primary">
          Cài đặt
        </span>
        <button
          type="button"
          onClick={onClose}
          className="-my-2 -mr-2 inline-flex h-11 w-11 items-center justify-center rounded-md text-ink-secondary transition-colors hover:bg-slate-hover hover:text-ink-primary"
          aria-label="Đóng cài đặt"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 space-y-1 text-sm">
        {BGM_ENABLED && (
          <div className="space-y-1.5 rounded border border-hairline bg-obsidian/60 px-2.5 py-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="bgm-volume-slider"
                className="flex items-center gap-1.5 text-ink-primary"
              >
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="rounded p-0.5 text-accent transition-colors hover:bg-slate-panel hover:text-accent-soft"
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
              <span className="font-mono text-xs font-semibold text-accent-soft tabular-nums">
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
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-panel accent-accent"
              aria-label="Thanh kéo điều chỉnh âm lượng nhạc nền"
            />
          </div>
        )}

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
          <span className="text-ink-primary">Hiện lưới chấm</span>
          <input
            type="checkbox"
            checked={settings.showGrid}
            onChange={(e) => onChange({ ...settings, showGrid: e.target.checked })}
            className="h-5 w-5 accent-accent"
          />
        </label>

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
          <span className="text-ink-primary">Hiện dây nối</span>
          <input
            type="checkbox"
            checked={settings.showConnections}
            onChange={(e) =>
              onChange({ ...settings, showConnections: e.target.checked })
            }
            className="h-5 w-5 accent-accent"
          />
        </label>

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
          <span className="text-ink-primary">Thẻ nghiêng tự nhiên</span>
          <input
            type="checkbox"
            checked={settings.showPinRotation}
            onChange={(e) =>
              onChange({ ...settings, showPinRotation: e.target.checked })
            }
            className="h-5 w-5 accent-accent"
          />
        </label>
      </div>

      <div className="mt-4 space-y-2 border-t border-hairline pt-3">
        <Button
          variant="secondary"
          onClick={() => {
            onResetView();
            onClose();
          }}
          className="w-full"
        >
          <Maximize2 className="h-4 w-4 text-accent" />
          Về góc nhìn ban đầu
        </Button>

        <Button
          variant="secondary"
          onClick={() => {
            onResetBoard();
            onClose();
          }}
          className="w-full"
        >
          <RotateCcw className="h-4 w-4 text-accent/80" />
          Xếp lại bảng từ đầu…
        </Button>

        <p className="pt-1 text-sm leading-[22px] text-ink-secondary pointer-coarse:hidden">
          Muốn bảng rộng hơn, nhấn phím{' '}
          <kbd className="rounded-sm border border-control px-1.5 font-mono text-xs text-ink-primary">
            F11
          </kbd>{' '}
          để bật hoặc tắt toàn màn hình.
        </p>
      </div>
    </div>
  );
}
