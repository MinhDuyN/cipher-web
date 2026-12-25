import { FolderClosed } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { CaseSummary } from '@/types/case';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface CaseCoverProps {
  caseItem: CaseSummary;
  className?: string;
}

/** Ảnh bìa 16:9 của vụ án; chưa có ảnh thì hiện bìa hồ sơ trống. */
export function CaseCover({ caseItem, className = '' }: CaseCoverProps) {
  const src =
    (caseItem.coverAsset ? getValidatedAssetDeliveryUrl(caseItem.coverAsset) : null) ??
    caseItem.coverAssetUrl ??
    null;

  return (
    <div className={`aspect-video overflow-hidden bg-slate-panel ${className}`}>
      <AssetImage
        src={src}
        alt={caseItem.coverAsset?.altText ?? caseItem.coverCaption}
        className="h-full w-full object-cover"
        fallback={
          <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-sm leading-[22px] text-ink-secondary">
            <FolderClosed className="h-8 w-8 text-ink-muted" aria-hidden="true" />
            {caseItem.coverCaption}
          </div>
        }
      />
    </div>
  );
}
