import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Highlighter,
  Layers,
  Minus,
  NotebookPen,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { AssetImage } from '@/components/ui/AssetImage';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { EvidenceTemplateDocument, HighlightedText } from './EvidenceTemplateDocument';
import {
  extractCharacterPortraitMeta,
  getEvidenceInternalPageInfo,
  normalizeBaseEvidenceCode,
  splitSelectionIntoHighlightPhrases,
} from './detectiveWorkspaceUtils';

export interface QuickNoteDraftPayload {
  readonly evidenceId: string;
  readonly evidenceCode: string;
  readonly evidenceTitle: string;
  readonly quote: string;
  readonly content: string;
}

interface DocumentViewerModalProps {
  item: UnlockedPlayerEvidenceDTO;
  isPinned: boolean;
  onTogglePin: (id: string) => void;
  onClose: () => void;
  siblingItems?: readonly UnlockedPlayerEvidenceDTO[];
  onSelectSibling?: (id: string) => void;
  highlightsByEvidence?: Readonly<Record<string, readonly string[]>>;
  onAddHighlights?: (evidenceId: string, phrases: readonly string[]) => void;
  onRemoveHighlight?: (evidenceId: string, phrase: string) => void;
  onClearHighlights?: (evidenceId: string) => void;
  onSaveQuickNote?: (payload: QuickNoteDraftPayload) => void;
  onOpenNotebook?: () => void;
}

interface FloatingSelectionState {
  readonly rawText: string;
  readonly evidenceId: string;
  readonly evidenceCode: string;
  readonly evidenceTitle: string;
  readonly x: number;
  readonly y: number;
  readonly placeBelow: boolean;
}

export function DocumentViewerModal({
  item,
  isPinned,
  onTogglePin,
  onClose,
  siblingItems,
  onSelectSibling,
  highlightsByEvidence,
  onAddHighlights,
  onRemoveHighlight,
  onClearHighlights,
  onSaveQuickNote,
  onOpenNotebook,
}: DocumentViewerModalProps) {
  const [docZoom, setDocZoom] = useState(1);
  const [activePage, setActivePage] = useState<number>(0);
  const [viewAllPages, setViewAllPages] = useState<boolean>(false);
  const [viewAllSiblings, setViewAllSiblings] = useState<boolean>(false);
  const [expandedCameraFrames, setExpandedCameraFrames] = useState<boolean>(false);
  const [localHighlights, setLocalHighlights] = useState<Record<string, string[]>>({});
  const [selectionToolbar, setSelectionToolbar] =
    useState<FloatingSelectionState | null>(null);
  const [quickNoteComposerOpen, setQuickNoteComposerOpen] = useState(false);
  const [quickNoteComment, setQuickNoteComment] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const readingContainerRef = useRef<HTMLDivElement | null>(null);

  const isCharacter = item.category === 'character';
  const characterMeta = useMemo(
    () => (isCharacter ? extractCharacterPortraitMeta(item) : null),
    [isCharacter, item],
  );

  const groupItems = useMemo(
    () => (siblingItems && siblingItems.length > 1 ? siblingItems : [item]),
    [siblingItems, item],
  );
  const hasMultipleSiblings = groupItems.length > 1;
  const currentSiblingIndex = Math.max(
    0,
    groupItems.findIndex((entry) => entry.id === item.id),
  );
  const baseCode = useMemo(() => normalizeBaseEvidenceCode(item.code), [item.code]);

  const pageInfo = useMemo(() => getEvidenceInternalPageInfo(item), [item]);
  const isCameraEv = item.template === 'mau-camera-giam-sat';
  const hasPaginatedPages = !isCharacter && !isCameraEv && pageInfo.count > 1;

  // Reset pagination & zoom when switching primary item
  useEffect(() => {
    setActivePage(0);
    setViewAllPages(false);
    setExpandedCameraFrames(false);
    setSelectionToolbar(null);
    setQuickNoteComposerOpen(false);
    setQuickNoteComment('');
  }, [item.id]);

  useEffect(() => {
    if (!savedNotice) return;
    const timer = window.setTimeout(() => setSavedNotice(null), 3800);
    return () => window.clearTimeout(timer);
  }, [savedNotice]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectionToolbar) {
          setSelectionToolbar(null);
          setQuickNoteComposerOpen(false);
          return;
        }
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, selectionToolbar]);

  const getHighlightsFor = useCallback(
    (evidenceId: string): readonly string[] =>
      highlightsByEvidence?.[evidenceId] ?? localHighlights[evidenceId] ?? [],
    [highlightsByEvidence, localHighlights],
  );

  const handleAddHighlightPhrases = useCallback(
    (evidenceId: string, phrases: readonly string[]) => {
      if (phrases.length === 0) return;
      if (onAddHighlights) {
        onAddHighlights(evidenceId, phrases);
      } else {
        setLocalHighlights((prev) => {
          const existing = prev[evidenceId] ?? [];
          const merged = Array.from(new Set([...existing, ...phrases]));
          return { ...prev, [evidenceId]: merged };
        });
      }
    },
    [onAddHighlights],
  );

  const handleRemoveHighlightPhrase = useCallback(
    (evidenceId: string, phrase: string) => {
      if (onRemoveHighlight) {
        onRemoveHighlight(evidenceId, phrase);
      } else {
        setLocalHighlights((prev) => ({
          ...prev,
          [evidenceId]: (prev[evidenceId] ?? []).filter(
            (entry) => entry.toLowerCase() !== phrase.toLowerCase(),
          ),
        }));
      }
    },
    [onRemoveHighlight],
  );

  const handleClearEvidenceHighlights = useCallback(
    (evidenceId: string) => {
      if (onClearHighlights) {
        onClearHighlights(evidenceId);
      } else {
        setLocalHighlights((prev) => ({ ...prev, [evidenceId]: [] }));
      }
    },
    [onClearHighlights],
  );

  const evaluateTextSelection = useCallback(() => {
    if (isCharacter || typeof window === 'undefined') return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      if (!quickNoteComposerOpen) {
        setSelectionToolbar(null);
      }
      return;
    }

    const rawText = sel.toString().trim();
    if (rawText.length < 2) {
      if (!quickNoteComposerOpen) {
        setSelectionToolbar(null);
      }
      return;
    }

    const container = readingContainerRef.current;
    const range = sel.getRangeAt(0);
    const commonNode = range.commonAncestorContainer;
    if (!container || !container.contains(commonNode)) {
      return;
    }

    // Determine which EV block the selection occurred in (supports viewAllSiblings)
    const anchorElement =
      commonNode instanceof HTMLElement ? commonNode : commonNode.parentElement;
    const evSection = anchorElement?.closest('[data-ev-section-id]') as HTMLElement | null;
    const targetEvId = evSection?.dataset.evSectionId ?? item.id;
    const targetItem =
      groupItems.find((entry) => entry.id === targetEvId) ?? item;

    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    const viewportW = window.innerWidth;
    const clampedX = Math.min(Math.max(rect.left + rect.width / 2, 168), viewportW - 168);
    const placeBelow = rect.top < 130;
    const targetY = placeBelow ? rect.bottom + 10 : rect.top - 10;

    setSelectionToolbar({
      rawText,
      evidenceId: targetItem.id,
      evidenceCode: targetItem.code,
      evidenceTitle: targetItem.title,
      x: clampedX,
      y: targetY,
      placeBelow,
    });
  }, [isCharacter, quickNoteComposerOpen, groupItems, item]);

  const handleSurfaceMouseUp = () => {
    if (isCharacter) return;
    window.requestAnimationFrame(() => {
      evaluateTextSelection();
    });
  };

  const handleApplyHighlightFromSelection = () => {
    if (!selectionToolbar) return;
    const phrases = splitSelectionIntoHighlightPhrases(selectionToolbar.rawText);
    handleAddHighlightPhrases(selectionToolbar.evidenceId, phrases);
    window.getSelection()?.removeAllRanges();
    setSelectionToolbar(null);
    setQuickNoteComposerOpen(false);
    setQuickNoteComment('');
  };

  const handleConfirmQuickNote = (alsoHighlight: boolean) => {
    if (!selectionToolbar) return;
    if (alsoHighlight) {
      const phrases = splitSelectionIntoHighlightPhrases(selectionToolbar.rawText);
      handleAddHighlightPhrases(selectionToolbar.evidenceId, phrases);
    }
    const noteText =
      quickNoteComment.trim() ||
      `Ghi nhận chi tiết từ ${selectionToolbar.evidenceCode}`;
    onSaveQuickNote?.({
      evidenceId: selectionToolbar.evidenceId,
      evidenceCode: selectionToolbar.evidenceCode,
      evidenceTitle: selectionToolbar.evidenceTitle,
      quote: selectionToolbar.rawText.replace(/\s+/g, ' ').trim(),
      content: noteText,
    });
    window.getSelection()?.removeAllRanges();
    setSelectionToolbar(null);
    setQuickNoteComposerOpen(false);
    setQuickNoteComment('');
    setSavedNotice(`Đã ghi vào Sổ tay thám tử (${selectionToolbar.evidenceCode}).`);
  };

  const currentItemHighlights = getHighlightsFor(item.id);

  const renderSingleEvidenceBody = (
    targetItem: UnlockedPlayerEvidenceDTO,
    pageFilter: number | null,
  ) => {
    const primaryAsset = targetItem.assets[0] ?? null;
    const primaryAssetUrl = primaryAsset
      ? getValidatedAssetDeliveryUrl(primaryAsset)
      : null;
    const assetUrls = targetItem.assets.map((asset) => ({
      asset,
      url: getValidatedAssetDeliveryUrl(asset),
    }));
    const paragraphs = (targetItem.contentMarkdown ?? '')
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean);
    const evHighlights = getHighlightsFor(targetItem.id);

    if (targetItem.templateData) {
      return (
        <EvidenceTemplateDocument
          item={targetItem}
          assetUrl={primaryAssetUrl}
          activePage={pageFilter}
          highlights={evHighlights}
          onRemoveHighlight={(phrase) =>
            handleRemoveHighlightPhrase(targetItem.id, phrase)
          }
          expandedFrames={expandedCameraFrames}
        />
      );
    }

    return (
      <div className="space-y-4">
        <div className="relative flex aspect-[16/9] flex-col justify-between rounded border border-hairline-strong bg-gradient-to-br from-[#1A1E26] via-[#12161D] to-[#0B0D10] p-5">
          <div className="flex items-center justify-between font-mono text-[11px] text-brass">
            <span>{targetItem.code}</span>
            <span className="text-ink-muted">{targetItem.timestampLabel}</span>
          </div>

          <div className="my-auto flex flex-col items-center text-center">
            <AssetImage
              src={primaryAssetUrl}
              alt={primaryAsset?.altText ?? targetItem.title}
              className="max-h-64 w-full rounded object-contain"
              fallback={
                <>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-hairline-strong bg-obsidian/70 text-brass/80">
                    <Camera className="h-5 w-5" />
                  </div>
                  <p className="mt-3 max-w-md font-mono text-xs tracking-wide text-ink-secondary">
                    {targetItem.documentTypeLabel}
                  </p>
                </>
              }
            />
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5 font-mono text-[10px] tracking-wider text-ink-muted uppercase">
            <span>Phòng Điều Tra · Trình xem tài liệu</span>
            <span>Tư liệu hồ sơ</span>
          </div>
        </div>

        {assetUrls.length > 1 && (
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

        <div className="rounded-[2px] border border-[#dad3c5] bg-[#f6f3ec] p-6 text-[#1c1b18] shadow-xl sm:p-8">
          <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#8a3129] uppercase">
            Nội dung tài liệu · {targetItem.code}
          </p>
          <div
            className="mt-3.5 space-y-3.5 text-[14.5px] leading-[1.74]"
            style={{ fontFamily: 'var(--font-dossier)' }}
          >
            {paragraphs.map((line, index) => (
              <p key={index}>
                <HighlightedText text={line} />
              </p>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const primaryCharacterAsset = item.assets[0] ?? null;
  const primaryCharacterAssetUrl = primaryCharacterAsset
    ? getValidatedAssetDeliveryUrl(primaryCharacterAsset)
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070A]/86 p-2 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Trình xem tài liệu — ${item.code}`}
      onClick={() => {
        setSelectionToolbar(null);
        onClose();
      }}
    >
      <div
        className={[
          'flex max-h-[93vh] w-full flex-col overflow-hidden rounded-xl border border-[#445061] bg-[#11151C] shadow-[0_28px_90px_rgba(0,0,0,0.78)]',
          isCharacter ? 'max-w-xl' : 'max-w-5xl',
        ].join(' ')}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Viewer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2b3340] bg-[#0B0E14]/95 px-4 py-2.5 sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold tracking-[0.16em] text-[#e05a4f] uppercase">
                {viewAllSiblings && hasMultipleSiblings ? baseCode : item.code}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-status-open/40 bg-status-open/10 px-2 py-0.5 font-mono text-[10px] font-medium text-status-open uppercase">
                <CheckCircle2 className="h-3 w-3" />
                {isPinned ? 'ĐÃ GHIM · ĐÃ XEM' : 'ĐÃ XEM'}
              </span>
              {!isCharacter && (
                <span className="font-mono text-[11px] text-ink-muted">
                  {item.documentTypeLabel}
                </span>
              )}
              {!isCharacter && currentItemHighlights.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleClearEvidenceHighlights(item.id)}
                  className="inline-flex items-center gap-1 rounded border border-amber-400/40 bg-amber-400/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200 transition-colors hover:bg-amber-400/25"
                  title="Xoá tất cả đoạn tô sáng trên tài liệu này"
                >
                  <Eraser className="h-3 w-3" />
                  Xoá tô ({currentItemHighlights.length})
                </button>
              )}
            </div>
            <h2 className="mt-1 truncate text-base font-semibold text-ink-primary sm:text-lg">
              {isCharacter && characterMeta
                ? characterMeta.polaroidCaption
                : viewAllSiblings && hasMultipleSiblings
                  ? `${baseCode} · Xem nhanh tất cả (${groupItems.length} mục chứng cứ)`
                  : item.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Quick View-All Toggle in Top Bar when applicable */}
            {hasMultipleSiblings && (
              <button
                type="button"
                onClick={() => setViewAllSiblings((prev) => !prev)}
                className={[
                  'inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                  viewAllSiblings
                    ? 'border-brass bg-brass text-obsidian'
                    : 'border-brass/60 bg-brass/15 text-brass-soft hover:bg-brass/25',
                ].join(' ')}
              >
                <Layers className="h-3.5 w-3.5" />
                {viewAllSiblings
                  ? 'Xem từng mục'
                  : `Xem nhanh tất cả (${groupItems.length})`}
              </button>
            )}

            {!hasMultipleSiblings && hasPaginatedPages && (
              <button
                type="button"
                onClick={() => setViewAllPages((prev) => !prev)}
                className={[
                  'inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                  viewAllPages
                    ? 'border-brass bg-brass text-obsidian'
                    : 'border-brass/60 bg-brass/15 text-brass-soft hover:bg-brass/25',
                ].join(' ')}
              >
                <Layers className="h-3.5 w-3.5" />
                {viewAllPages
                  ? 'Xem từng trang'
                  : `Xem nhanh tất cả (${pageInfo.count} ${pageInfo.unit})`}
              </button>
            )}

            {!hasMultipleSiblings && isCameraEv && pageInfo.count > 1 && (
              <button
                type="button"
                onClick={() => setExpandedCameraFrames((prev) => !prev)}
                className={[
                  'inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                  expandedCameraFrames
                    ? 'border-brass bg-brass text-obsidian'
                    : 'border-brass/60 bg-brass/15 text-brass-soft hover:bg-brass/25',
                ].join(' ')}
              >
                <Layers className="h-3.5 w-3.5" />
                {expandedCameraFrames
                  ? 'Thu gọn lưới ảnh'
                  : `Xem nhanh tất cả (${pageInfo.count} ảnh)`}
              </button>
            )}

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
                  setDocZoom((prev) => Math.min(1.85, Number((prev + 0.15).toFixed(2))))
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
                  <span className="hidden sm:inline">Gỡ khỏi bảng</span>
                </>
              ) : (
                <>
                  <Pin className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Ghim lên bảng</span>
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

        {/* Helpful micro-hint bar for EV text highlighting */}
        {!isCharacter && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222934] bg-[#141923] px-4 py-1.5 text-[11.5px] text-ink-muted sm:px-5">
            <span>
              💡 <b>Bôi đen đoạn chữ</b> bất kỳ trong tài liệu để <b>Tô sáng</b> hoặc <b>Ghi chú nhanh</b> vào Sổ tay.
            </span>
            {savedNotice && (
              <span className="inline-flex items-center gap-2 font-medium text-emerald-300">
                <span>✓ {savedNotice}</span>
                {onOpenNotebook && (
                  <button
                    type="button"
                    onClick={onOpenNotebook}
                    className="inline-flex items-center gap-1 underline hover:text-white"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Mở Sổ tay
                  </button>
                )}
              </span>
            )}
          </div>
        )}

        {/* Zoomable Document Reading Surface */}
        <div
          ref={readingContainerRef}
          onMouseUp={handleSurfaceMouseUp}
          onKeyUp={handleSurfaceMouseUp}
          onScroll={() => {
            if (selectionToolbar && !quickNoteComposerOpen) {
              setSelectionToolbar(null);
            }
          }}
          className="ev-selectable-surface relative flex-1 overflow-auto bg-[#0D1118] p-4 sm:p-7"
        >
          <div
            style={{
              transform: `scale(${docZoom})`,
              transformOrigin: 'top center',
              marginBottom: docZoom > 1 ? `${Math.round((docZoom - 1) * 460)}px` : undefined,
            }}
            className={[
              'mx-auto transition-transform duration-150',
              isCharacter ? 'max-w-md' : 'max-w-3xl space-y-6',
            ].join(' ')}
          >
            {isCharacter && characterMeta ? (
              /* Dossiervn-style crisp white-bordered Polaroid portrait showing ONLY Name & Age */
              <figure className="mx-auto w-full max-w-[400px] rounded-[2px] border border-[#e3ded3] bg-[#fbfaf6] p-3.5 pb-4 text-[#181715] shadow-[0_24px_70px_rgba(0,0,0,0.78)]">
                <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#ded8cc] bg-[#e7e3da]">
                  <AssetImage
                    src={primaryCharacterAssetUrl}
                    alt={primaryCharacterAsset?.altText ?? characterMeta.name}
                    className="h-full w-full object-cover"
                    fallback={
                      <div className="flex h-full items-center justify-center font-dossier text-sm text-[#6b665c]">
                        Chân dung nhân vật
                      </div>
                    }
                  />
                  {characterMeta.isVictim && (
                    <span
                      role="img"
                      aria-label="Nạn nhân"
                      className="pointer-events-none absolute right-3 bottom-3 rotate-[-3deg] border-2 border-[#b3261e] bg-[#fbf9f3]/95 px-3 py-1 font-mono text-xs font-extrabold tracking-[0.16em] text-[#b3261e] shadow-md"
                    >
                      NẠN NHÂN
                    </span>
                  )}
                  {characterMeta.role === 'Cán bộ điều tra' && (
                    <span className="pointer-events-none absolute top-3 left-3 border border-[#1a1917] bg-[#f4efe4]/95 px-2 py-1 font-mono text-[10px] font-bold tracking-wide text-[#1a1917]">
                      CÁN BỘ ĐIỀU TRA
                    </span>
                  )}
                </div>
                <figcaption className="pt-3.5 px-0.5 text-left font-mono text-[13.5px] font-semibold tracking-tight text-[#1a1917]">
                  {characterMeta.polaroidCaption}
                </figcaption>
              </figure>
            ) : viewAllSiblings && hasMultipleSiblings ? (
              /* Stacked View-All for every unlocked item sharing the same base EV code */
              <div className="space-y-8">
                {groupItems.map((sibling, index) => (
                  <section
                    key={sibling.id}
                    data-ev-section-id={sibling.id}
                    className="space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-[#2b3444] pb-1.5">
                      <span className="font-mono text-xs font-bold tracking-wider text-[#e05a4f] uppercase">
                        {sibling.code} · {sibling.title}
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted">
                        Mục {index + 1}/{groupItems.length}
                      </span>
                    </div>
                    {renderSingleEvidenceBody(sibling, null)}
                  </section>
                ))}
              </div>
            ) : (
              <div data-ev-section-id={item.id}>
                {renderSingleEvidenceBody(
                  item,
                  hasPaginatedPages && !viewAllPages ? activePage : null,
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom dossiervn-style Pagination & "Xem cả N trang / Xem nhanh tất cả" Bar */}
        {!isCharacter && (hasMultipleSiblings || hasPaginatedPages) && (
          <div className="flex flex-wrap items-center justify-center gap-3 border-t border-[#2b3340] bg-[#0B0E14]/95 px-4 py-2.5 text-xs text-ink-primary">
            {hasMultipleSiblings ? (
              <>
                {!viewAllSiblings && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentSiblingIndex <= 0}
                      onClick={() => {
                        const prev = groupItems[currentSiblingIndex - 1];
                        if (prev) onSelectSibling?.(prev.id);
                      }}
                      className="inline-flex items-center gap-1 rounded border border-hairline-strong bg-charcoal px-2.5 py-1 text-xs text-ink-secondary hover:text-ink-primary disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Trước
                    </button>
                    <span className="font-medium text-ink-secondary">
                      Mục {currentSiblingIndex + 1} / {groupItems.length} ({baseCode})
                    </span>
                    <button
                      type="button"
                      disabled={currentSiblingIndex >= groupItems.length - 1}
                      onClick={() => {
                        const next = groupItems[currentSiblingIndex + 1];
                        if (next) onSelectSibling?.(next.id);
                      }}
                      className="inline-flex items-center gap-1 rounded border border-hairline-strong bg-charcoal px-2.5 py-1 text-xs text-ink-secondary hover:text-ink-primary disabled:opacity-40"
                    >
                      Sau
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setViewAllSiblings((prev) => !prev)}
                  className="font-bold text-white underline underline-offset-4 hover:text-brass-soft"
                >
                  {viewAllSiblings
                    ? `Thu gọn · Xem từng mục`
                    : `Xem nhanh tất cả ${groupItems.length} mục (${baseCode})`}
                </button>
              </>
            ) : (
              <>
                {!viewAllPages && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={activePage <= 0}
                      onClick={() => setActivePage((p) => Math.max(0, p - 1))}
                      className="inline-flex items-center gap-1 rounded border border-hairline-strong bg-charcoal px-2.5 py-1 text-xs text-ink-secondary hover:text-ink-primary disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Trước
                    </button>
                    <span className="font-medium text-ink-secondary">
                      Trang {activePage + 1} / {pageInfo.count}
                    </span>
                    <button
                      type="button"
                      disabled={activePage >= pageInfo.count - 1}
                      onClick={() =>
                        setActivePage((p) => Math.min(pageInfo.count - 1, p + 1))
                      }
                      className="inline-flex items-center gap-1 rounded border border-hairline-strong bg-charcoal px-2.5 py-1 text-xs text-ink-secondary hover:text-ink-primary disabled:opacity-40"
                    >
                      Sau
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setViewAllPages((prev) => !prev)}
                  className="font-bold text-white underline underline-offset-4 hover:text-brass-soft"
                >
                  {viewAllPages
                    ? 'Thu gọn từng trang'
                    : `Xem cả ${pageInfo.count} ${pageInfo.unit}`}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Floating Selection Toolbar: Tô sáng & Ghi chú nhanh */}
      {selectionToolbar && (
        <div
          data-no-zoom="true"
          style={{
            left: `${selectionToolbar.x}px`,
            top: `${selectionToolbar.y}px`,
            transform: selectionToolbar.placeBelow
              ? 'translate(-50%, 0)'
              : 'translate(-50%, -100%)',
          }}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          className="fixed z-[70] w-auto max-w-sm rounded-lg border border-brass/75 bg-[#12161F]/98 p-2 text-xs text-ink-primary shadow-[0_16px_44px_rgba(0,0,0,0.85)] backdrop-blur-md"
        >
          {!quickNoteComposerOpen ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleApplyHighlightFromSelection}
                className="inline-flex items-center gap-1.5 rounded bg-[#fde047] px-2.5 py-1.5 text-xs font-bold text-[#111827] transition-transform hover:brightness-95 active:scale-95"
              >
                <Highlighter className="h-3.5 w-3.5" />
                Tô sáng
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickNoteComposerOpen(true);
                  setQuickNoteComment('');
                }}
                className="inline-flex items-center gap-1.5 rounded border border-brass bg-brass/20 px-2.5 py-1.5 text-xs font-semibold text-brass-soft transition-colors hover:bg-brass hover:text-obsidian"
              >
                <NotebookPen className="h-3.5 w-3.5" />
                Ghi chú nhanh
              </button>
              <button
                type="button"
                onClick={() => {
                  window.getSelection()?.removeAllRanges();
                  setSelectionToolbar(null);
                }}
                aria-label="Đóng thanh công cụ tô chữ"
                className="rounded p-1 text-ink-muted hover:text-ink-primary"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="w-80 space-y-2.5 p-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] font-bold tracking-wider text-brass-soft uppercase">
                  Ghi vào Sổ tay · {selectionToolbar.evidenceCode}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setQuickNoteComposerOpen(false);
                    setSelectionToolbar(null);
                  }}
                  className="text-ink-muted hover:text-ink-primary"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <blockquote className="line-clamp-3 rounded border-l-2 border-[#fde047] bg-white/5 px-2.5 py-1.5 text-[11.5px] italic text-ink-secondary">
                “{selectionToolbar.rawText.replace(/\s+/g, ' ').trim()}”
              </blockquote>
              <textarea
                rows={2}
                autoFocus
                value={quickNoteComment}
                onChange={(e) => setQuickNoteComment(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleConfirmQuickNote(true);
                  }
                }}
                placeholder="Viết suy luận của bạn (hoặc nhấn Enter để lưu ngay)..."
                style={{ fontFamily: 'var(--font-handwriting)' }}
                className="w-full rounded border border-hairline-strong bg-[#fbf7ec] px-2.5 py-1.5 text-[17px] leading-snug text-[#1b3152] placeholder:text-[#7c776d] focus:border-brass focus:outline-none"
              />
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => handleConfirmQuickNote(false)}
                  className="rounded border border-hairline-strong bg-charcoal px-2.5 py-1 text-[11px] font-medium text-ink-secondary hover:text-ink-primary"
                >
                  Chỉ lưu sổ
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmQuickNote(true)}
                  className="rounded bg-brass px-3 py-1 text-[11px] font-bold text-obsidian hover:bg-brass-soft"
                >
                  Tô sáng & Lưu sổ
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
