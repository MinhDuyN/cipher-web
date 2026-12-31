import { useId, useRef, type ReactNode } from 'react';
import { AssetImage } from '@/components/ui/AssetImage';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { PlayerAssetRef } from '@/types/domain/asset';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface StoryFrameProps {
  eyebrow: string;
  title: string;
  asset?: PlayerAssetRef;
  /** Nền tự vẽ, thay cho một tấm hình. */
  backdrop?: ReactNode;
  onEscape?: () => void;
  children: ReactNode;
  /** Hàng nút, luôn thấy dù chữ dài. */
  footer: ReactNode;
}

/** Khung toàn màn hình của lời dẫn và kết án. Chữ cuộn, nút đứng yên ở chân. */
export function StoryFrame({ eyebrow, title, asset, backdrop, onEscape, children, footer }: StoryFrameProps) {
  const titleId = useId();
  const frameRef = useDialogFocus<HTMLDivElement>(onEscape);
  // Giữ nguyên URL lúc mở: đọc lâu quá hạn ký thì ảnh đã tải vẫn còn.
  const urlsRef = useRef(new Map<string, string | null>());
  if (asset && !urlsRef.current.has(asset.assetId)) urlsRef.current.set(asset.assetId, getValidatedAssetDeliveryUrl(asset));
  const assetUrl = asset ? urlsRef.current.get(asset.assetId) ?? null : null;

  return (
    <div
      ref={frameRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      className="fixed inset-0 z-[70] flex flex-col bg-obsidian text-ink-primary outline-none"
    >
      {backdrop || (
        <AssetImage
          key={asset?.assetId}
          src={assetUrl}
          alt=""
          className="story-photo absolute inset-0 h-full w-full object-cover"
          fallback={null}
        />
      )}
      <div
        className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/45 to-transparent"
        aria-hidden="true"
      />
      <div className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto [mask-image:linear-gradient(to_top,transparent,black_24px)]">
        <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-end px-4 pt-12 pb-6 sm:px-6">
          <div className="story-scrim">
            <p className="text-sm leading-[22px] font-medium text-accent-soft">{eyebrow}</p>
            <h1
              id={titleId}
              className="mt-1 font-display text-[28px] leading-9 font-semibold text-balance"
            >
              {title}
            </h1>
            {children}
          </div>
        </div>
      </div>
      <div className="relative">
        <div className="mx-auto flex max-w-2xl items-center justify-end gap-2 px-4 pt-1 pb-5 sm:px-6 sm:pb-8">
          {footer}
        </div>
      </div>
    </div>
  );
}
