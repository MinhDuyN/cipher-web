import { FileText } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

/** Ảnh nhỏ của tài liệu trong danh sách; không có ảnh thì dùng biểu tượng. */
export function EvidenceThumb({ item }: { item: UnlockedPlayerEvidenceDTO }) {
  const asset = item.assets[0];
  return (
    <AssetImage
      src={asset ? getValidatedAssetDeliveryUrl(asset) : null}
      alt=""
      className="h-16 w-12 shrink-0 rounded border border-hairline-strong object-cover"
      fallback={
        <span className="flex h-16 w-12 shrink-0 items-center justify-center rounded border border-hairline bg-obsidian text-ink-muted">
          <FileText className="h-5 w-5" aria-hidden="true" />
        </span>
      }
    />
  );
}
