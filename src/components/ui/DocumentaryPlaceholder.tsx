import { Camera } from 'lucide-react';
import { useState } from 'react';

interface DocumentaryPlaceholderProps {
  code: string;
  label: string;
  sublabel?: string;
  badgeLabel?: string;
  variant?: 'cover' | 'hero' | 'portrait';
  sealed?: boolean;
  assetUrl?: string;
}

const VARIANT_CLASSES: Record<NonNullable<DocumentaryPlaceholderProps['variant']>, string> = {
  cover: 'aspect-[16/10]',
  hero: 'aspect-[16/10] sm:aspect-[16/9]',
  portrait: 'aspect-[3/4]',
};

/**
 * Purposeful archival placeholder aligned with Vietnamese Documentary Crime Photography standards.
 * Used whenever approved visual assets are not yet mounted in the workspace.
 */
export function DocumentaryPlaceholder({
  code,
  label,
  sublabel,
  badgeLabel,
  variant = 'cover',
  sealed = false,
  assetUrl,
}: DocumentaryPlaceholderProps) {
  const [failedAssetUrl, setFailedAssetUrl] = useState<string | null>(null);
  const hasAsset = Boolean(assetUrl && failedAssetUrl !== assetUrl);
  const statusStamp = hasAsset
    ? variant === 'portrait'
      ? 'Chân dung hồ sơ'
      : 'Ảnh hồ sơ'
    : badgeLabel ??
      (sealed
        ? 'Đang niêm phong'
        : variant === 'portrait'
          ? 'Chân dung sẽ được cập nhật'
          : 'Hình ảnh sẽ được cập nhật');
  return (
    <div
      className={[
        'relative flex w-full flex-col justify-between overflow-hidden border border-hairline bg-charcoal p-4 sm:p-5',
        VARIANT_CLASSES[variant],
        sealed
          ? 'bg-gradient-to-br from-[#101318] via-[#131720] to-[#0C0E12]'
          : 'bg-gradient-to-br from-[#171A21] via-[#12151C] to-[#0B0D10]',
      ].join(' ')}
      role="img"
      aria-label={`${code} — ${label}`}
    >
      {hasAsset && (
        <img
          src={assetUrl}
          alt={label}
          className="absolute inset-0 z-0 h-full w-full object-cover"
          onError={() => setFailedAssetUrl(assetUrl ?? null)}
        />
      )}
      {/* Subtle archival viewfinder marks */}
      <div
        className="pointer-events-none absolute inset-3 border border-white/[0.04]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t border-l border-brass/40"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute top-3 right-3 h-3 w-3 border-t border-r border-brass/40"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-brass/40"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute right-3 bottom-3 h-3 w-3 border-r border-b border-brass/40"
        aria-hidden="true"
      />

      {/* Top archival stamp */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-brass/90 uppercase">
          {code}
        </span>
        <span className="rounded border border-hairline-strong bg-obsidian/80 px-2 py-0.5 font-mono text-[10px] tracking-wider text-ink-muted">
          {statusStamp}
        </span>
      </div>

      {/* Center documentary framing cue */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-4 text-center">
        {!hasAsset && <div className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline-strong bg-obsidian/70 text-ink-muted"><Camera className="h-4 w-4" aria-hidden="true" /></div>}
        {!hasAsset && <p className="mt-3 max-w-xs font-mono text-[11px] leading-relaxed tracking-wide text-ink-secondary">
          {label}
        </p>}
        {!hasAsset && sublabel && (
          <p className="mt-1 max-w-xs text-xs text-ink-muted">{sublabel}</p>
        )}
      </div>

      {/* Bottom documentary reference bar */}
      <div className="relative z-10 flex items-center justify-between border-t border-white/[0.06] pt-2.5 font-mono text-[10px] tracking-wider text-ink-muted uppercase">
        <span>Kho tư liệu hiện trường</span>
        <span>Ảnh tư liệu · Ánh sáng tự nhiên</span>
      </div>
    </div>
  );
}
