import { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Minus,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { AssetImage } from '@/components/ui/AssetImage';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { EvidenceTemplateDocument } from './EvidenceTemplateDocument';

interface DocumentViewerModalProps {
  item: UnlockedPlayerEvidenceDTO;
  isPinned: boolean;
  onTogglePin: (id: string) => void;
  onClose: () => void;
}

export function DocumentViewerModal({
  item,
  isPinned,
  onTogglePin,
  onClose,
}: DocumentViewerModalProps) {
  const [docZoom, setDocZoom] = useState(1);
  const primaryAsset = item.assets[0] ?? null;
  const primaryAssetUrl = primaryAsset
    ? getValidatedAssetDeliveryUrl(primaryAsset)
    : null;
  const assetUrls = item.assets.map((asset) => ({
    asset,
    url: getValidatedAssetDeliveryUrl(asset),
  }));
  const paragraphs = item.contentMarkdown
    .split(item.category === 'character' ? /\n+/ : /\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070A]/85 p-2 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Trình xem tài liệu — ${item.code}`}
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#536174] bg-[#11151C] shadow-[0_28px_90px_rgba(0,0,0,0.72)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Viewer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#313A47] bg-[#0A0D12]/95 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold tracking-[0.18em] text-brass uppercase">
                {item.code}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-status-open/40 bg-status-open/10 px-2 py-0.5 font-mono text-[10px] font-medium text-status-open uppercase">
                <CheckCircle2 className="h-3 w-3" />
                {isPinned ? 'ĐÃ GHIM · ĐÃ XEM' : 'ĐÃ XEM'}
              </span>
              <span className="font-mono text-[11px] text-ink-muted">
                {item.documentTypeLabel}
              </span>
            </div>
            <h2 className="mt-1 truncate font-serif text-lg font-semibold text-ink-primary sm:text-xl">
              {item.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Zoom Controls */}
            <div className="flex items-center gap-1 rounded border border-hairline bg-charcoal px-1.5 py-1">
              <button
                type="button"
                onClick={() =>
                  setDocZoom((prev) => Math.max(0.75, Number((prev - 0.15).toFixed(2))))
                }
                className="rounded p-1 text-ink-secondary hover:bg-slate-panel hover:text-ink-primary"
                aria-label="Thu nhỏ tài liệu"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-11 text-center font-mono text-[11px] text-ink-primary">
                {Math.round(docZoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setDocZoom((prev) => Math.min(1.75, Number((prev + 0.15).toFixed(2))))
                }
                className="rounded p-1 text-ink-secondary hover:bg-slate-panel hover:text-ink-primary"
                aria-label="Phóng to tài liệu"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDocZoom(1)}
                className="rounded p-1 text-ink-muted hover:bg-slate-panel hover:text-ink-primary"
                aria-label="Đặt lại tỷ lệ tài liệu"
                title="Đặt lại 100%"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onTogglePin(item.id)}
              className={[
                'inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition-colors',
                isPinned
                  ? 'border-brass bg-brass/15 text-brass-soft hover:bg-brass/25'
                  : 'border-brass bg-brass text-obsidian hover:bg-brass-soft',
              ].join(' ')}
            >
              {isPinned ? (
                <>
                  <PinOff className="h-3.5 w-3.5" />
                  Gỡ khỏi bảng
                </>
              ) : (
                <>
                  <Pin className="h-3.5 w-3.5" />
                  Ghim lên bảng
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded border border-hairline-strong bg-charcoal p-1.5 text-ink-secondary transition-colors hover:text-ink-primary"
              aria-label="Đóng trình xem tài liệu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Zoomable Document Reading Surface */}
        <div className="flex-1 overflow-auto bg-[#0B0F15] p-3 sm:p-6">
          <div
            style={{
              transform: `scale(${docZoom})`,
              transformOrigin: 'top center',
            }}
            className="mx-auto max-w-3xl space-y-5 transition-transform"
          >
            {!item.templateData && item.category !== 'character' && <>
            {/* Documentary Visual Plate */}
            <div className="relative flex aspect-[16/9] flex-col justify-between rounded border border-hairline-strong bg-gradient-to-br from-[#1A1E26] via-[#12161D] to-[#0B0D10] p-5">
              <div className="flex items-center justify-between font-mono text-[11px] text-brass">
                <span>{item.code}</span>
                <span className="text-ink-muted">{item.timestampLabel}</span>
              </div>

              <div className="my-auto flex flex-col items-center text-center">
                <AssetImage
                  src={primaryAssetUrl}
                  alt={primaryAsset?.altText ?? item.title}
                  className="max-h-64 w-full rounded object-contain"
                  fallback={<>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-hairline-strong bg-obsidian/70 text-brass/80">
                      <Camera className="h-5 w-5" />
                    </div>
                    <p className="mt-3 max-w-md font-mono text-xs tracking-wide text-ink-secondary">
                      {item.documentTypeLabel}
                    </p>
                  </>}
                />
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5 font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                <span>Phòng Điều Tra · Trình xem tài liệu</span>
                <span>Tư liệu hồ sơ</span>
              </div>
            </div>
            </>}

            {!item.templateData && assetUrls.length > 1 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {assetUrls.map(({ asset, url }) => (
                  <AssetImage
                    key={asset.assetId}
                    src={url}
                    alt={asset.altText}
                    className="max-h-72 w-full rounded border border-hairline-strong object-contain"
                    fallback={
                      <div className="flex aspect-[4/3] items-center justify-center rounded border border-hairline bg-charcoal font-mono text-xs text-ink-muted">
                        Ảnh tư liệu hiện không khả dụng
                      </div>
                    }
                  />
                ))}
              </div>
            )}

            {item.templateData ? (
              <EvidenceTemplateDocument item={item} assetUrl={primaryAssetUrl} />
            ) : (
              item.category === 'character' ? (
                <div className="grid overflow-hidden rounded-xl border border-[#465363] bg-[#111820] md:grid-cols-[42%_58%]">
                  <div className="relative min-h-[360px] border-b border-[#465363] bg-[#090C12] md:min-h-[520px] md:border-r md:border-b-0">
                    <AssetImage
                      src={primaryAssetUrl}
                      alt={primaryAsset?.altText ?? item.title}
                      className="absolute inset-0 h-full w-full object-contain"
                      fallback={
                        <div className="flex h-full items-center justify-center font-serif text-ink-muted">
                          Chân dung chưa khả dụng
                        </div>
                      }
                    />
                    <div className="absolute right-4 bottom-4 left-4 border-t border-white/20 pt-3 font-mono text-[10px] tracking-[0.18em] text-white/60 uppercase">
                      Hồ sơ nhân vật · {item.code}
                    </div>
                  </div>
                  <div className="p-5 sm:p-7">
                    <p className="font-mono text-[10px] tracking-[0.22em] text-brass-soft uppercase">
                      Thông tin điều tra
                    </p>
                    <h3 className="mt-3 font-serif text-2xl font-semibold text-ink-primary">
                      {item.title}
                    </h3>
                    <div className="mt-5 divide-y divide-hairline border-y border-hairline">
                      {paragraphs.map((line, index) => {
                        const separator = line.indexOf(':');
                        const label = separator > 0 ? line.slice(0, separator) : `Thông tin ${index + 1}`;
                        const value = separator > 0 ? line.slice(separator + 1).trim() : line;
                        return (
                          <div key={index} className="grid gap-1 px-1 py-3 sm:grid-cols-[120px_1fr]">
                            <dt className="font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
                              {label}
                            </dt>
                            <dd className="text-sm leading-6 text-ink-primary">{value}</dd>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-hairline bg-charcoal p-6 sm:p-7">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-brass uppercase">
                    Nội dung tài liệu
                  </p>
                  <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-ink-secondary sm:text-base">
                    {paragraphs.map((line, index) => (
                      <p
                        key={index}
                        className={
                          index === 0
                            ? 'rounded border border-brass/25 bg-obsidian/80 px-3 py-2 font-mono text-xs text-brass-soft'
                            : ''
                        }
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
