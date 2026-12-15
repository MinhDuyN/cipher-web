import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Eye,
  Lock,
  Pin,
  PinOff,
  X,
} from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import { EVIDENCE_CATEGORY_META } from '@/constants/evidenceCategories';
import type {
  EvidenceCategory,
  PlayerEvidenceDTO,
  PlayerEvidenceProgressStatus,
  SessionEvidenceState,
} from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface EvidenceLibraryPanelProps {
  evidenceItems: readonly PlayerEvidenceDTO[];
  evidenceStates: Readonly<Record<string, SessionEvidenceState>>;
  onOpenViewer: (id: string) => void;
  onTogglePin: (id: string) => void;
  onClose: () => void;
}

const STATUS_BADGE_STYLE: Record<PlayerEvidenceProgressStatus, string> = {
  LOCKED: 'border-hairline bg-obsidian text-[#7B8291]',
  NEW: 'border-[#C85454] bg-[#B84A4A] text-white',
  VIEWED: 'border-hairline-strong bg-[#202631] text-[#CDD2DB]',
  PINNED: 'border-brass/60 bg-brass/18 text-[#E8C99B]',
};

const STATUS_BADGE_LABEL: Record<PlayerEvidenceProgressStatus, string> = {
  LOCKED: 'ĐÃ KHÓA',
  NEW: 'MỚI',
  VIEWED: 'ĐÃ XEM',
  PINNED: 'ĐÃ GHIM',
};

export function EvidenceLibraryPanel({
  evidenceItems,
  evidenceStates,
  onOpenViewer,
  onTogglePin,
  onClose,
}: EvidenceLibraryPanelProps) {
  const [expandedCategories, setExpandedCategories] = useState<
    Record<EvidenceCategory, boolean>
  >({
    character: false,
    documents_records: false,
    forensic_exam: false,
    logs_timeline: false,
    scene_photos: false,
    technical_docs: false,
    other: false,
  });

  const getEffectiveStatus = (
    item: PlayerEvidenceDTO,
  ): PlayerEvidenceProgressStatus => {
    if (item.status === 'LOCKED') return 'LOCKED';
    return evidenceStates[item.id]?.status ?? item.status;
  };

  const unlockedCount = evidenceItems.filter(
    (item) => item.status !== 'LOCKED',
  ).length;
  const visibleEvidenceItems = evidenceItems.filter(
    (item) =>
      item.status === 'LOCKED' || getEffectiveStatus(item) !== 'PINNED',
  );

  const toggleCategory = (key: EvidenceCategory) => {
    setExpandedCategories((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <aside
      className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-hairline-strong bg-charcoal/98 shadow-2xl backdrop-blur-md"
      aria-label="Thư viện chứng cứ"
    >
      <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-brass uppercase">
            Danh mục chứng cứ
          </p>
          <h2 className="mt-0.5 font-serif text-lg font-semibold text-ink-primary">
            Thư viện chứng cứ ({unlockedCount}/{evidenceItems.length} đã mở)
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded border border-hairline-strong bg-obsidian p-1.5 text-ink-secondary transition-colors hover:border-brass/60 hover:text-ink-primary"
          aria-label="Đóng thư viện chứng cứ"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
        {EVIDENCE_CATEGORY_META.map((category) => {
          const groupItems = visibleEvidenceItems.filter(
            (item) => item.category === category.key,
          );
          const newCount = groupItems.filter(
            (item) => getEffectiveStatus(item) === 'NEW',
          ).length;
          const isExpanded = expandedCategories[category.key];

          return (
            <section
              key={category.key}
              className="overflow-hidden rounded-md border border-hairline-strong bg-obsidian/70"
            >
              <button
                type="button"
                onClick={() => toggleCategory(category.key)}
                aria-expanded={isExpanded}
                className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left transition-colors hover:bg-slate-panel/70"
              >
                <div className="flex min-w-0 items-center gap-2">
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-brass" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" />
                  )}
                  <span className="truncate text-xs font-semibold tracking-wide text-ink-primary">
                    {category.label}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {newCount > 0 && (
                    <span className="rounded bg-[#B84A4A] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                      {newCount} MỚI
                    </span>
                  )}
                  <span className="rounded border border-hairline bg-charcoal px-2 py-0.5 font-mono text-[11px] font-medium text-ink-secondary">
                    {groupItems.length}
                  </span>
                </div>
              </button>

              {isExpanded && (
                <div className="space-y-2.5 border-t border-hairline bg-charcoal/50 p-3">
                  {groupItems.length === 0 ? (
                    <p className="py-2 text-center text-xs text-ink-muted">
                      Chưa có chứng cứ trong danh mục này.
                    </p>
                  ) : (
                    groupItems.map((item) => {
                      const effectiveStatus = getEffectiveStatus(item);
                      const isLocked = item.status === 'LOCKED';
                      const isPinned = effectiveStatus === 'PINNED';
                      const assets = item.status === 'LOCKED' ? [] : item.assets;

                      return (
                        <article
                          key={item.id}
                          className={[
                            'rounded-md border p-3.5 transition-colors',
                            isLocked
                              ? 'border-hairline bg-obsidian/45'
                              : effectiveStatus === 'NEW'
                                ? 'border-[#B84A4A]/50 bg-obsidian/90'
                                : 'border-hairline-strong bg-obsidian/90 hover:border-brass/60',
                          ].join(' ')}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-mono text-[11px] font-semibold tracking-wider text-brass-soft">
                                {item.code}
                              </span>
                              <h4
                                className={[
                                  'mt-0.5 font-serif text-sm font-semibold',
                                  isLocked ? 'text-ink-muted' : 'text-ink-primary',
                                ].join(' ')}
                              >
                                {isLocked ? 'Chứng cứ chưa mở khóa' : item.title}
                              </h4>
                            </div>
                            <span
                              className={[
                                'shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase',
                                STATUS_BADGE_STYLE[effectiveStatus],
                              ].join(' ')}
                            >
                              {STATUS_BADGE_LABEL[effectiveStatus]}
                            </span>
                          </div>

                          {(isLocked || item.category !== 'character') && (
                            <p
                              className={[
                                'mt-1.5 text-xs leading-relaxed',
                                isLocked ? 'text-[#7B8291]' : 'text-ink-secondary',
                              ].join(' ')}
                            >
                              {isLocked ? item.genericNotice : item.summary}
                            </p>
                          )}

                          {!isLocked && assets.length > 0 && (
                            <div className="mt-3 flex gap-2 overflow-x-auto">
                              {assets.map((asset) => {
                                const isCharacter = item.category === 'character';
                                const imageSize = isCharacter
                                  ? 'h-40 w-[120px]'
                                  : 'h-20 w-28';
                                return (
                                  <AssetImage
                                    key={asset.assetId}
                                    src={getValidatedAssetDeliveryUrl(asset)}
                                    alt={asset.altText}
                                    className={`${imageSize} shrink-0 rounded border border-hairline-strong ${isCharacter ? 'bg-[#11151c] object-contain' : 'object-cover'}`}
                                    fallback={
                                      <div className={`flex ${imageSize} shrink-0 items-center justify-center rounded border border-hairline bg-charcoal font-mono text-[10px] text-ink-muted`}>
                                        Ảnh không khả dụng
                                      </div>
                                    }
                                  />
                                );
                              })}
                            </div>
                          )}

                          <div className="mt-3 flex items-center gap-2">
                            {isLocked ? (
                              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#7B8291]">
                                <Lock className="h-3 w-3" />
                                Chưa mở khóa ở chặng hiện tại
                              </span>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onOpenViewer(item.id)}
                                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded border border-hairline-strong bg-charcoal px-2.5 py-1.5 text-xs font-medium text-ink-primary transition-colors hover:border-brass/70 hover:text-brass-soft"
                                >
                                  <Eye className="h-3.5 w-3.5 text-brass" />
                                  Xem tài liệu
                                </button>

                                <button
                                  type="button"
                                  onClick={() => onTogglePin(item.id)}
                                  className={[
                                    'inline-flex items-center justify-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium transition-colors',
                                    isPinned
                                      ? 'border-brass/60 bg-brass/18 text-brass-soft hover:bg-brass/25'
                                      : 'border-hairline-strong bg-charcoal text-ink-primary hover:border-brass/70 hover:text-brass-soft',
                                  ].join(' ')}
                                >
                                  {isPinned ? (
                                    <>
                                      <PinOff className="h-3.5 w-3.5" />
                                      Gỡ ghim
                                    </>
                                  ) : (
                                    <>
                                      <Pin className="h-3.5 w-3.5" />
                                      Ghim lên bảng
                                    </>
                                  )}
                                </button>
                              </>
                            )}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </aside>
  );
}
