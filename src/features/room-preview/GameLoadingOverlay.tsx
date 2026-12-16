import { useEffect, useState } from 'react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PublicPlayerAssetRef } from '@/types/domain/asset';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface GameLoadingOverlayProps {
  title: string;
  asset?: PublicPlayerAssetRef;
}

export function GameLoadingOverlay({ title, asset }: GameLoadingOverlayProps) {
  const [progress, setProgress] = useState(28);
  const assetUrl = asset ? getValidatedAssetDeliveryUrl(asset) : null;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((current) => Math.min(92, current + 8));
    }, 90);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden bg-obsidian text-ink-primary">
      {assetUrl && (
        <>
          <AssetImage
            src={assetUrl}
            alt=""
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-[3px]"
            fallback={null}
          />
          <div className="absolute inset-0 bg-[#080A0D]/75" />
        </>
      )}
      <div className="absolute inset-0 archival-grid opacity-35" />
      <div className="relative flex h-full items-center justify-center px-5">
        <div className="w-full max-w-lg text-center">
          <p className="font-mono text-[10px] tracking-[0.28em] text-brass-soft uppercase">
            HỒ SƠ ĐANG ĐƯỢC MỞ
          </p>
          <h1 className="mt-4 font-serif text-2xl font-semibold tracking-tight text-white sm:text-4xl">
            {title}
          </h1>
          <div className="mt-8 border-t border-hairline pt-4">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-ink-secondary uppercase">
              <span>Đang xếp tài liệu điều tra</span>
              <span className="text-brass-soft">{progress}%</span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full border border-hairline bg-obsidian">
              <div
                className="h-full rounded-full bg-brass transition-[width] duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
