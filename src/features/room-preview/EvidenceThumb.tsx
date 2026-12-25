import { UserRound } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { DocumentPreview } from './DocumentPreview';

const THUMB_SIZE = { width: 48, height: 64 };

/** Ảnh nhỏ của tài liệu trong danh sách; không có ảnh thì thu nhỏ chính trang giấy đó. */
export function EvidenceThumb({ item }: { item: UnlockedPlayerEvidenceDTO }) {
  const asset = item.assets[0];
  return (
    <AssetImage
      src={asset ? getValidatedAssetDeliveryUrl(asset) : null}
      alt=""
      className="h-16 w-12 shrink-0 rounded border border-hairline-strong object-cover"
      fallback={
        item.category === 'character' ? (
          <span className="flex h-16 w-12 shrink-0 items-center justify-center rounded border border-hairline bg-obsidian text-ink-muted">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </span>
        ) : (
          <span className="ev-thumb block h-16 w-12 shrink-0 overflow-hidden rounded-[2px] bg-obsidian shadow-card brightness-90 sepia-[.25]">
            <DocumentPreview item={item} size={THUMB_SIZE} />
          </span>
        )
      }
    />
  );
}
