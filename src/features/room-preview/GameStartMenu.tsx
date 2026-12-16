import { Play, RotateCcw, LogOut } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PublicPlayerAssetRef } from '@/types/domain/asset';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface GameStartMenuProps {
  title: string;
  asset?: PublicPlayerAssetRef;
  canContinue: boolean;
  lost?: boolean;
  onNew: () => void;
  onContinue: () => void;
  onExit: () => void;
}

export function GameStartMenu({
  title,
  asset,
  canContinue,
  lost = false,
  onNew,
  onContinue,
  onExit,
}: GameStartMenuProps) {
  const assetUrl = asset ? getValidatedAssetDeliveryUrl(asset) : null;

  return (
    <div className="fixed inset-0 z-[95] overflow-hidden bg-obsidian text-ink-primary">
      {assetUrl && (
        <>
          <AssetImage
            src={assetUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-45"
            fallback={null}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080A0D] via-[#080A0D]/95 to-[#080A0D]/25" />
        </>
      )}
      <div className="absolute inset-0 archival-grid opacity-25" />
      <div className="relative flex h-full items-center px-6 sm:px-12 lg:px-[8vw]">
        <div className="w-full max-w-xl border-l-2 border-brass pl-5 sm:pl-8">
          <p className="font-mono text-[10px] tracking-[0.28em] text-brass-soft uppercase">
            {lost ? 'Điểm điều tra đã cạn' : 'Cipher · Phòng điều tra'}
          </p>
          <h1 className="mt-4 max-w-lg font-serif text-4xl font-semibold leading-[1.08] text-white sm:text-6xl">
            {lost ? 'Bạn đã thua vụ án' : title}
          </h1>
          {lost && (
            <p className="mt-4 max-w-md text-sm leading-7 text-white/75">
              Bạn đã hết điểm điều tra. Mở lại hồ sơ từ đầu để xem dữ kiện và chọn đường suy luận khác.
            </p>
          )}

          <nav className="mt-9 flex max-w-sm flex-col gap-2" aria-label="Tùy chọn điều tra">
            <button
              type="button"
              onClick={onNew}
              className="group flex items-center gap-3 border border-hairline-strong bg-[#11151A]/90 px-4 py-3 text-left text-sm font-semibold text-white transition-colors hover:border-brass hover:bg-brass hover:text-obsidian"
            >
              <RotateCcw className="h-4 w-4 text-brass-soft group-hover:text-obsidian" />
              {lost ? 'Chơi lại' : 'Chơi mới'}
            </button>
            {!lost && (
              <button
                type="button"
                disabled={!canContinue}
                onClick={onContinue}
                className="group flex items-center gap-3 border border-hairline-strong bg-[#11151A]/90 px-4 py-3 text-left text-sm font-semibold text-white transition-colors hover:border-brass hover:bg-brass hover:text-obsidian disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Play className="h-4 w-4 text-brass-soft group-hover:text-obsidian" />
                Chơi tiếp
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="group flex items-center gap-3 border border-hairline-strong bg-[#11151A]/90 px-4 py-3 text-left text-sm font-semibold text-white transition-colors hover:border-[#C85454] hover:bg-[#A33B3B]"
            >
              <LogOut className="h-4 w-4 text-brass-soft group-hover:text-white" />
              Thoát về danh mục vụ án
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}
