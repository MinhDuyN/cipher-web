import { useEffect, useState } from 'react';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import type { LaptopFile } from './laptopFiles';

const known = new Map<string, Promise<number | null>>();

/** Hỏi máy chủ một byte đầu để biết cả tệp nặng bao nhiêu. */
function sizeOf(url: string): Promise<number | null> {
  let size = known.get(url);
  if (!size) {
    size = fetch(url, { headers: { range: 'bytes=0-0' } })
      .then((response) => {
        void response.body?.cancel();
        return response.ok ? Number(/\/(\d+)$/.exec(response.headers.get('content-range') ?? '')?.[1]) || null : null;
      })
      .catch(() => null);
    known.set(url, size);
  }
  return size;
}

const assetsOf = ({ chat, item, album, part }: LaptopFile) =>
  chat ? [chat.asset] : !item ? [] : album && part !== undefined ? [item.assets[part]] : part === undefined ? item.assets : [];

/** Cỡ thật của tệp, kiểu Windows ghi. Tệp chỉ có chữ, không có tệp gốc, thì để trống. */
export function useFileSize(file: LaptopFile): string {
  const urls = assetsOf(file).flatMap((asset) => (asset ? getValidatedAssetDeliveryUrl(asset) ?? [] : [])).join('\n');
  const [bytes, setBytes] = useState<number | null>(null);
  useEffect(() => {
    if (!urls) return;
    let live = true;
    void Promise.all(urls.split('\n').map(sizeOf)).then((sizes) => {
      if (live) setBytes(sizes.some((size) => size === null) ? null : sizes.reduce<number>((total, size) => total + size!, 0));
    });
    return () => {
      live = false;
    };
  }, [urls]);
  return bytes && urls ? `${Math.ceil(bytes / 1024).toLocaleString('vi-VN')} KB` : '';
}
