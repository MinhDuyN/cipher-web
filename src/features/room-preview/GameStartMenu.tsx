import { LogOut, Play, RotateCcw } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { PublicPlayerAssetRef } from '@/types/domain/asset';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface GameStartMenuProps {
  title: string;
  asset?: PublicPlayerAssetRef;
  status: 'playing' | 'solved' | 'lost';
  stageLabel: string;
  score: number;
  /** Lời báo hư cấu. Vụ nào có thì hiện dưới các nút. */
  notice?: string;
  /** Vụ chơi trong laptop thì không dùng chữ phá án. */
  inLaptop?: boolean;
  onNew: () => void;
  onContinue: () => void;
  onExit: () => void;
}

/** Chỉ hiện khi đã có phiên hoặc vừa hết điểm. Lần chơi đầu vào thẳng lời dẫn. */
export function GameStartMenu({
  title,
  asset,
  status,
  stageLabel,
  score,
  notice,
  inLaptop = false,
  onNew,
  onContinue,
  onExit,
}: GameStartMenuProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>();
  const lost = status === 'lost';

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={lost ? 'Đã hết điểm điều tra' : title}
      tabIndex={-1}
      className="fixed inset-0 z-[95] bg-obsidian text-ink-primary outline-none"
    >
      <AssetImage
        src={asset ? getValidatedAssetDeliveryUrl(asset) : null}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        fallback={null}
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent"
        aria-hidden="true"
      />
      <div className="relative h-full overflow-x-hidden overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-6xl flex-col justify-end px-4 pt-12 pb-6 sm:justify-center sm:px-6 lg:px-8">
          <div className="story-scrim w-full sm:max-w-sm">
            <h1 className="font-display text-[30px] leading-[38px] font-semibold text-balance sm:text-[40px] sm:leading-[48px]">
              {lost ? 'Đã hết điểm điều tra' : title}
            </h1>
            <p className="mt-3 text-base leading-[26px] text-ink-secondary">
              {lost
                ? 'Vụ án dừng ở đây. Bạn có thể mở lại hồ sơ từ đầu và thử hướng suy luận khác.'
                : status === 'solved'
                  ? `${inLaptop ? 'Đã xem tới đoạn kết' : 'Đã phá án'} · ${score.toLocaleString('vi-VN')} điểm`
                  : `${stageLabel} · ${score.toLocaleString('vi-VN')} điểm`}
            </p>
            <nav className="mt-6 flex flex-col gap-3" aria-label="Lựa chọn">
              {!lost && (
                <Button onClick={onContinue}>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {status === 'solved' ? (inLaptop ? 'Xem lại đoạn kết' : 'Xem lại kết án') : 'Chơi tiếp'}
                </Button>
              )}
              <Button variant={lost ? 'primary' : 'secondary'} onClick={onNew}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {lost ? 'Chơi lại từ đầu' : 'Chơi mới…'}
              </Button>
              <Button variant="ghost" onClick={onExit}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Về danh mục vụ án
              </Button>
            </nav>
            {notice && <p className="mt-6 border-t border-hairline-strong pt-4 text-base leading-[26px] text-ink-primary">{notice}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
