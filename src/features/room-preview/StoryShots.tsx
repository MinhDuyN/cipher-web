import { useEffect, useRef, useState } from 'react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef } from '@/types/domain/asset';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

export interface StoryShot {
  /** Hình đổi khi lời kể tới đúng mấy chữ này. */
  readonly from: string;
  readonly image: string;
}

/** Trong một trang, tới chữ thứ mấy thì đổi sang hình nào. Trang bắt đầu bằng hình của nhịp trước đó. */
export function shotMarks(
  sectionText: string,
  beatText: string,
  shots: readonly StoryShot[],
  has: (image: string) => boolean,
): { at: number; image: string }[] {
  const start = sectionText.indexOf(beatText);
  const marks: { at: number; image: string }[] = [];
  for (const shot of shots) {
    const found = sectionText.indexOf(shot.from);
    if (found < 0 || start < 0 || found >= start + beatText.length || !has(shot.image)) continue;
    if (found <= start) marks.splice(0, marks.length, { at: 0, image: shot.image });
    else marks.push({ at: [...sectionText.slice(start, found)].length, image: shot.image });
  }
  return marks;
}

/** Các hình chồng lên nhau: hình mới hiện dần đè lên hình cũ và lấn tới rất chậm. */
export function StoryShots({ assets, active }: { assets: readonly PlayerAssetRef[]; active: string }) {
  // Giữ địa chỉ lúc mở, để ký lại giữa chừng không làm ảnh tải lần nữa.
  const urlsRef = useRef(new Map<string, string | null>());
  for (const asset of assets) if (!urlsRef.current.has(asset.assetId)) urlsRef.current.set(asset.assetId, getValidatedAssetDeliveryUrl(asset));
  // Vẽ xong khung đầu mới bật hình, thì hình đầu tiên cũng hiện dần.
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    setShown(active);
  }, [active]);
  return (
    <div className="absolute inset-0 isolate overflow-hidden" aria-hidden="true">
      {assets.map((asset) => (
        <AssetImage
          key={asset.assetId}
          src={urlsRef.current.get(asset.assetId) ?? null}
          alt=""
          className={`story-shot absolute inset-0 h-full w-full object-cover ${shown === asset.assetId ? 'story-shot-on' : ''}`}
          fallback={null}
        />
      ))}
    </div>
  );
}
