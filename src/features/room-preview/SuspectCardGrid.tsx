import { UserRound } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface SuspectOptionItem {
  readonly id: string;
  readonly label: string;
  readonly note?: string;
}

interface SuspectCardGridProps {
  legend: string;
  name: string;
  options: readonly SuspectOptionItem[];
  value: string;
  evidence: readonly UnlockedPlayerEvidenceDTO[];
  onChange: (id: string) => void;
}

const normalizeKey = (raw: string) =>
  raw.trim().toLowerCase().replace(/[^a-z0-9]/g, '');

export function findPortraitUrl(
  option: SuspectOptionItem,
  evidence: readonly UnlockedPlayerEvidenceDTO[],
): string | null {
  const optKey = normalizeKey(option.id);
  const labelKey = normalizeKey(option.label);
  const match = evidence.find((item) => {
    if (item.category !== 'character') return false;
    const idKey = normalizeKey(item.id);
    const codeKey = normalizeKey(item.code);
    const titleHead = normalizeKey(item.title.split('·')[0] ?? item.title);
    return idKey === optKey || codeKey === optKey || (labelKey.length > 0 && titleHead === labelKey);
  });
  const asset = match?.assets[0];
  return asset ? getValidatedAssetDeliveryUrl(asset) : null;
}

/**
 * Thẻ chân dung Polaroid dán băng keo để chọn nghi phạm.
 * Thẻ chưa chọn mang sắc đen trắng lưu trữ; khi chọn chuyển màu kèm con dấu đỏ NGHI VẤN.
 */
export function SuspectCardGrid({
  legend,
  name,
  options,
  value,
  evidence,
  onChange,
}: SuspectCardGridProps) {
  return (
    <fieldset>
      <legend className="mb-3 text-base font-semibold text-ink-primary">{legend}</legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {options.map((option, index) => {
          const selected = value === option.id;
          const portraitUrl = findPortraitUrl(option, evidence);
          const idleTilt = index % 2 === 0 ? 'rotate-[0.6deg]' : '-rotate-[0.6deg]';
          return (
            <label
              key={option.id}
              className={[
                'group relative cursor-pointer rounded-[3px] bg-paper-white p-2 pb-3 text-center text-paper-ink shadow-paper transition-all duration-150',
                selected
                  ? '-rotate-1 scale-[1.02] ring-4 ring-seal'
                  : `${idleTilt} hover:-translate-y-0.5 hover:ring-2 hover:ring-accent`,
              ].join(' ')}
            >
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={selected}
                onChange={() => onChange(option.id)}
                className="sr-only"
              />
              <span className="polaroid-tape" aria-hidden="true" />
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-kraft">
                <AssetImage
                  src={portraitUrl}
                  alt=""
                  className={[
                    'h-full w-full object-cover transition-[filter,transform] duration-200',
                    selected ? 'grayscale-0 scale-[1.03]' : 'grayscale contrast-105 group-hover:grayscale-[35%]',
                  ].join(' ')}
                  fallback={
                    <span className="flex h-full w-full items-center justify-center text-paper-ink-soft">
                      <UserRound className="h-10 w-10" aria-hidden="true" />
                    </span>
                  }
                />
                {selected && (
                  <span className="ev-seal pointer-events-none absolute inset-x-1.5 top-1/2 -translate-y-1/2 -rotate-12 rounded-[3px] border-2 border-paper-stamp bg-paper-white/80 px-1 py-1 text-center font-sans text-xs font-extrabold tracking-wider text-paper-stamp uppercase">
                    Nghi vấn
                  </span>
                )}
              </div>
              <span className="mt-2 block text-[15px] leading-5 font-bold text-paper-ink">
                {option.label}
              </span>
              {option.note && (
                <span className="mt-0.5 block text-xs leading-4 text-paper-ink-soft">
                  {option.note}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
