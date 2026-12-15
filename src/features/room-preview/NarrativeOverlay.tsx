import type { PublicPlayerAssetRef } from '@/types/domain/asset';
import { AssetImage } from '@/components/ui/AssetImage';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface NarrativeEntry {
  speaker?: string;
  text: string;
}

interface NarrativeOverlayProps {
  eyebrow: string;
  title: string;
  entries: readonly NarrativeEntry[];
  asset?: PublicPlayerAssetRef;
  continueLabel?: string;
  onContinue: () => void;
}

export function NarrativeOverlay({
  eyebrow,
  title,
  entries,
  asset,
  continueLabel = 'Nhấn bất cứ đâu để tiếp tục',
  onContinue,
}: NarrativeOverlayProps) {
  const assetUrl = asset ? getValidatedAssetDeliveryUrl(asset) : null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
      <button
        type="button"
        onClick={onContinue}
        className="group relative flex h-full max-h-[900px] w-full max-w-6xl flex-col justify-end overflow-hidden rounded-lg border border-brass/40 bg-[#0D1015] text-left shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
        aria-label={`${title}. ${continueLabel}`}
      >
        {assetUrl && (
          <AssetImage
            src={assetUrl}
            alt={asset?.altText ?? title}
            className="absolute inset-0 h-full w-full object-cover opacity-65 transition-opacity group-hover:opacity-75"
            fallback={null}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/20" />
        <div className="relative z-10 mx-auto w-full max-w-4xl space-y-4 px-6 py-10 sm:px-12 sm:py-14">
          <p className="font-mono text-xs font-semibold tracking-[0.24em] text-brass uppercase">
            {eyebrow}
          </p>
          <h1 className="font-serif text-3xl font-semibold text-white sm:text-5xl">
            {title}
          </h1>
          <div className="space-y-4 pt-2">
            {entries.map((entry, index) => (
              <p key={index} className="max-w-3xl text-sm leading-7 text-white/90 sm:text-base">
                {entry.speaker && (
                  <span className="mr-2 font-semibold text-brass-soft">
                    {entry.speaker}:
                  </span>
                )}
                {entry.text}
              </p>
            ))}
          </div>
          <p className="pt-6 font-mono text-xs tracking-[0.18em] text-white/65 uppercase transition-colors group-hover:text-brass-soft">
            {continueLabel}
          </p>
        </div>
      </button>
    </div>
  );
}
