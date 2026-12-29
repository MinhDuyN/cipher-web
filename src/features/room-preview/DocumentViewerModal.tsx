import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  Camera,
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
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { AssetImage } from '@/components/ui/AssetImage';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { EvidenceTemplateDocument } from './EvidenceTemplateDocument';
import { anchorsFromRange, HighlightContext, HighlightedText } from './evidence-templates/highlight';
import { SealStrip, type SealTarget } from './EvidenceSeal';
import { PAPER_CLASS } from './evidence-templates/paper';
import {
  addHighlights,
  extractCharacterPortraitMeta,
  getEvidenceInternalPageInfo,
  normalizeBaseEvidenceCode,
  removeHighlight,
  type HighlightAnchor,
  type HighlightEntry,
} from './detectiveWorkspaceUtils';

export interface QuickNoteDraftPayload {
  readonly evidenceId: string;
  readonly evidenceCode: string;
  readonly evidenceTitle: string;
  readonly quote: string;
  readonly content: string;
}

export interface DocumentNeighbor {
  readonly id: string;
  readonly title: string;
}

interface DocumentViewerModalProps {
  item: UnlockedPlayerEvidenceDTO;
  isPinned: boolean;
  onTogglePin: (id: string) => void;
  onClose: () => void;
  siblingItems?: readonly UnlockedPlayerEvidenceDTO[];
  /** Tài liệu liền trước và liền sau trong hồ sơ, ngoài nhóm đang xem. */
  previousDocument?: DocumentNeighbor | null;
  nextDocument?: DocumentNeighbor | null;
  /** Chuyển sang một tài liệu khác, cùng nhóm hay không. */
  onSelectDocument?: (id: string) => void;
  highlightsByEvidence?: Readonly<Record<string, readonly HighlightEntry[]>>;
  onAddHighlights?: (evidenceId: string, entries: readonly HighlightEntry[]) => void;
  onRemoveHighlight?: (evidenceId: string, entry: HighlightEntry) => void;
  onClearHighlights?: (evidenceId: string) => void;
  onSaveQuickNote?: (payload: QuickNoteDraftPayload) => void;
  onOpenNotebook?: () => void;
  /** Có khi người chơi đang tìm chứng cứ để nộp. */
  sealTarget?: SealTarget | null;
  onSeal?: () => void;
  onRemoveSeal?: (slot: number) => void;
}

interface FloatingSelectionState {
  readonly rawText: string;
  /** Tính ngay lúc chọn, vì bấm nút trên cảm ứng làm mất vùng chọn. */
  readonly anchors: readonly HighlightAnchor[];
  readonly evidenceId: string;
  readonly evidenceCode: string;
  readonly evidenceTitle: string;
  readonly x: number;
  readonly y: number;
  readonly placeBelow: boolean;
  /** Chọn chữ bằng cảm ứng: ghim thanh công cụ vào mép màn hình, tránh menu của máy. */
  readonly docked: boolean;
}

/** Tài liệu dạng hình: phóng to thì hình rộng ra và kéo để xem, thay vì dàn lại chữ. */
const VISUAL_TEMPLATES = new Set([
  'mau-so-do-mat-bang',
  'mau-camera-giam-sat',
  'mau-anh-hien-truong',
]);

const MIN_ZOOM = 0.75;
const READER_TIP_STORAGE_KEY = 'cipher:reader-tip-seen';

function shouldShowReaderTip(): boolean {
  try {
    return typeof window !== 'undefined' && !window.localStorage.getItem(READER_TIP_STORAGE_KEY);
  } catch {
    return false;
  }
}

export function DocumentViewerModal({
  item,
  isPinned,
  onTogglePin,
  onClose,
  siblingItems,
  previousDocument,
  nextDocument,
  onSelectDocument,
  highlightsByEvidence,
  onAddHighlights,
  onRemoveHighlight,
  onClearHighlights,
  onSaveQuickNote,
  onOpenNotebook,
  sealTarget,
  onSeal,
  onRemoveSeal,
}: DocumentViewerModalProps) {
  const [docZoom, setDocZoom] = useState(1);
  const [activePage, setActivePage] = useState<number>(0);
  const [viewAll, setViewAll] = useState<boolean>(false);
  const [localHighlights, setLocalHighlights] = useState<Record<string, HighlightEntry[]>>({});
  const [selectionToolbar, setSelectionToolbar] =
    useState<FloatingSelectionState | null>(null);
  const [quickNoteComposerOpen, setQuickNoteComposerOpen] = useState(false);
  const [quickNoteComment, setQuickNoteComment] = useState('');
  /** Việc đang chờ người chơi đồng ý bỏ ghi chú viết dở; `null` là không hỏi gì. */
  const [pendingDiscard, setPendingDiscard] = useState<{ then?: () => void } | null>(null);
  const selectionToolbarRef = useRef<HTMLDivElement | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const readingContainerRef = useRef<HTMLDivElement | null>(null);
  const lastPointerTypeRef = useRef('mouse');

  const isCharacter = item.category === 'character';
  const [tipVisible, setTipVisible] = useState(() => !isCharacter && shouldShowReaderTip());
  const characterMeta = useMemo(
    () => (isCharacter ? extractCharacterPortraitMeta(item) : null),
    [isCharacter, item],
  );

  const groupItems = useMemo(
    () =>
      siblingItems && siblingItems.length > 1 && siblingItems.some((entry) => entry.id === item.id)
        ? siblingItems
        : [item],
    [siblingItems, item],
  );
  const hasMultipleSiblings = groupItems.length > 1;
  const siblingIndex = groupItems.findIndex((entry) => entry.id === item.id);
  const baseCode = useMemo(() => normalizeBaseEvidenceCode(item.code), [item.code]);

  const pageInfo = useMemo(() => getEvidenceInternalPageInfo(item), [item]);
  const isCameraEv = item.template === 'mau-camera-giam-sat';
  const isVisual = isCharacter || VISUAL_TEMPLATES.has(item.template ?? '');
  const maxZoom = isVisual ? 4 : 2;
  // Ảnh nhiều tấm luôn hiện hết nên không chia trang.
  const hasPaginatedPages =
    !isCharacter && !isCameraEv && Boolean(item.templateData) && pageInfo.unit !== 'ảnh' && pageInfo.count > 1;

  // Sang tài liệu khác thì đọc lại từ đầu.
  const [shownItemId, setShownItemId] = useState(item.id);
  if (shownItemId !== item.id) {
    setShownItemId(item.id);
    setDocZoom(1);
    setActivePage(0);
    setViewAll(false);
    setSelectionToolbar(null);
    setQuickNoteComposerOpen(false);
    setQuickNoteComment('');
  }

  useEffect(() => {
    readingContainerRef.current?.scrollTo(0, 0);
  }, [item.id, activePage, viewAll]);

  const changeZoom = useCallback(
    (next: number) =>
      setDocZoom(Math.min(maxZoom, Math.max(MIN_ZOOM, Math.round(next * 20) / 20))),
    [maxZoom],
  );

  // Giữ nguyên chỗ đang nhìn khi đổi cỡ.
  const scrollSizeRef = useRef<{ zoom: number; width: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const surface = readingContainerRef.current;
    if (!surface) return;
    const before = scrollSizeRef.current;
    if (before && before.zoom !== docZoom) {
      const keepCenter = (scroll: number, view: number, ratio: number) =>
        (scroll + view / 2) * ratio - view / 2;
      surface.scrollLeft = keepCenter(
        surface.scrollLeft,
        surface.clientWidth,
        surface.scrollWidth / before.width,
      );
      if (surface.scrollTop > 0) {
        surface.scrollTop = keepCenter(
          surface.scrollTop,
          surface.clientHeight,
          surface.scrollHeight / before.height,
        );
      }
    }
    scrollSizeRef.current = {
      zoom: docZoom,
      width: surface.scrollWidth,
      height: surface.scrollHeight,
    };
  });

  // Chụm hai ngón. Phải tự gắn sự kiện vì React nghe touchmove ở chế độ passive.
  const docZoomRef = useRef(docZoom);
  useEffect(() => {
    docZoomRef.current = docZoom;
  }, [docZoom]);
  useEffect(() => {
    const surface = readingContainerRef.current;
    if (!surface) return;
    let start: { distance: number; zoom: number } | null = null;
    const distanceOf = (touches: TouchList) =>
      Math.hypot(
        touches[0].clientX - touches[1].clientX,
        touches[0].clientY - touches[1].clientY,
      );
    const handleStart = (event: TouchEvent) => {
      start =
        event.touches.length === 2
          ? { distance: distanceOf(event.touches), zoom: docZoomRef.current }
          : null;
    };
    const handleMove = (event: TouchEvent) => {
      if (!start || event.touches.length !== 2) return;
      event.preventDefault();
      changeZoom((start.zoom * distanceOf(event.touches)) / start.distance);
    };
    surface.addEventListener('touchstart', handleStart, { passive: true });
    surface.addEventListener('touchend', handleStart, { passive: true });
    surface.addEventListener('touchmove', handleMove, { passive: false });
    return () => {
      surface.removeEventListener('touchstart', handleStart);
      surface.removeEventListener('touchend', handleStart);
      surface.removeEventListener('touchmove', handleMove);
    };
  }, [changeZoom]);

  // Mẹo chỉ hiện ở lần đọc đầu tiên.
  useEffect(() => {
    if (!tipVisible) return;
    try {
      window.localStorage.setItem(READER_TIP_STORAGE_KEY, '1');
    } catch {
      // Không lưu được thì lần sau mẹo hiện lại.
    }
  }, [tipVisible]);

  useEffect(() => {
    if (!savedNotice) return;
    const timer = window.setTimeout(() => setSavedNotice(null), 3800);
    return () => window.clearTimeout(timer);
  }, [savedNotice]);

  const discardQuickNote = () => {
    setPendingDiscard(null);
    setSelectionToolbar(null);
    setQuickNoteComposerOpen(false);
    setQuickNoteComment('');
  };

  /** Đang viết dở thì hỏi lại, ô trống thì đóng ngay. `then` là việc làm tiếp sau khi đóng ô. */
  const handleCloseQuickNote = (then?: () => void) => {
    if (quickNoteComposerOpen && quickNoteComment.trim()) {
      // Đang hỏi thì giữ việc đầu tiên: nhả chuột sau khi giữ con dấu cũng tính là bấm ra nền.
      setPendingDiscard((current) => current ?? { then });
      return;
    }
    discardQuickNote();
    then?.();
  };

  // Ô ghi chú cao hơn thanh công cụ, nên đo rồi đẩy lại cho nằm trọn trong màn hình.
  useLayoutEffect(() => {
    const toolbar = selectionToolbarRef.current;
    if (!toolbar) return;
    toolbar.style.marginTop = '';
    if (selectionToolbar?.docked) return;
    const { top, bottom } = toolbar.getBoundingClientRect();
    const shift = Math.max(8 - top, Math.min(0, window.innerHeight - 8 - bottom));
    toolbar.style.marginTop = `${shift}px`;
  }, [selectionToolbar, quickNoteComposerOpen]);

  const dialogRef = useDialogFocus<HTMLDivElement>(() => {
    if (selectionToolbar) {
      handleCloseQuickNote();
      return;
    }
    onClose();
  });

  const getHighlightsFor = useCallback(
    (evidenceId: string): readonly HighlightEntry[] =>
      highlightsByEvidence?.[evidenceId] ?? localHighlights[evidenceId] ?? [],
    [highlightsByEvidence, localHighlights],
  );

  const handleAddHighlights = useCallback(
    (evidenceId: string, entries: readonly HighlightEntry[]) => {
      if (entries.length === 0) return;
      if (onAddHighlights) {
        onAddHighlights(evidenceId, entries);
      } else {
        setLocalHighlights((prev) => ({
          ...prev,
          [evidenceId]: addHighlights(prev[evidenceId] ?? [], entries),
        }));
      }
    },
    [onAddHighlights],
  );

  const handleRemoveHighlight = useCallback(
    (evidenceId: string, entry: HighlightEntry) => {
      if (onRemoveHighlight) {
        onRemoveHighlight(evidenceId, entry);
      } else {
        setLocalHighlights((prev) => ({
          ...prev,
          [evidenceId]: removeHighlight(prev[evidenceId] ?? [], entry),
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
      anchors: anchorsFromRange(
        range,
        container.querySelector(`[data-ev-section-id="${CSS.escape(targetItem.id)}"]`) ?? container,
      ),
      evidenceId: targetItem.id,
      evidenceCode: targetItem.code,
      evidenceTitle: targetItem.title,
      x: clampedX,
      y: targetY,
      placeBelow,
      docked: lastPointerTypeRef.current !== 'mouse',
    });
  }, [isCharacter, quickNoteComposerOpen, groupItems, item]);

  // Chọn chữ bằng cảm ứng không có mouseup; chờ người chơi ngừng kéo tay nắm.
  useEffect(() => {
    let timer = 0;
    const handleSelectionChange = () => {
      window.clearTimeout(timer);
      if (lastPointerTypeRef.current === 'mouse') return;
      timer = window.setTimeout(() => {
        // Chạm vào nút của thanh công cụ làm mất vùng chọn; không vì thế mà đóng thanh.
        if (!window.getSelection()?.isCollapsed) evaluateTextSelection();
      }, 250);
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [evaluateTextSelection]);

  /** Kéo chuột trên hình đã phóng to; cảm ứng dùng cuộn sẵn có của trình duyệt. */
  const handleSurfacePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = event.pointerType;
    const surface = event.currentTarget;
    const target = event.target as Element;
    if (
      event.pointerType !== 'mouse' ||
      event.button !== 0 ||
      !isVisual ||
      target.closest('button') ||
      !target.closest('svg, img')
    ) {
      return;
    }
    event.preventDefault();
    const origin = {
      x: event.clientX + surface.scrollLeft,
      y: event.clientY + surface.scrollTop,
    };
    const handleMove = (move: PointerEvent) =>
      surface.scrollTo(origin.x - move.clientX, origin.y - move.clientY);
    const stop = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  };

  const handleSurfaceMouseUp = () => {
    if (isCharacter) return;
    window.requestAnimationFrame(() => {
      evaluateTextSelection();
    });
  };

  const handleApplyHighlightFromSelection = () => {
    if (!selectionToolbar) return;
    handleAddHighlights(selectionToolbar.evidenceId, selectionToolbar.anchors);
    window.getSelection()?.removeAllRanges();
    setSelectionToolbar(null);
    setQuickNoteComposerOpen(false);
    setQuickNoteComment('');
  };

  const handleConfirmQuickNote = (alsoHighlight: boolean) => {
    if (!selectionToolbar) return;
    if (alsoHighlight) {
      handleAddHighlights(selectionToolbar.evidenceId, selectionToolbar.anchors);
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
    setSavedNotice(`Đã ghi vào Sổ tay (${selectionToolbar.evidenceCode}).`);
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
          onRemoveHighlight={(entry) => handleRemoveHighlight(targetItem.id, entry)}
          expandedFrames={viewAll}
        />
      );
    }

    return (
      <div className="space-y-4">
        <div className="relative flex aspect-[16/9] flex-col justify-between rounded border border-hairline-strong bg-gradient-to-br from-[#1A1E26] via-[#12161D] to-[#0B0D10] p-5">
          <div className="flex items-center justify-between font-mono text-xs text-accent">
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
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-hairline-strong bg-obsidian/70 text-accent/80">
                    <Camera className="h-5 w-5" />
                  </div>
                  <p className="mt-3 max-w-md font-mono text-xs tracking-wide text-ink-secondary">
                    {targetItem.documentTypeLabel}
                  </p>
                </>
              }
            />
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5 font-mono text-xs tracking-wide text-ink-muted uppercase">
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

        <div className={PAPER_CLASS}>
          <p className="font-sans text-sm font-bold text-paper-stamp">
            Nội dung tài liệu · {targetItem.code}
          </p>
          <div className="mt-3.5 space-y-3.5">
            <HighlightContext.Provider
              value={{
                entries: evHighlights,
                onRemove: (entry) => handleRemoveHighlight(targetItem.id, entry),
              }}
            >
              {paragraphs.map((line, index) => (
                <p key={index}>
                  <HighlightedText text={line} />
                </p>
              ))}
            </HighlightContext.Provider>
          </div>
        </div>
      </div>
    );
  };

  const primaryCharacterAsset = item.assets[0] ?? null;
  const primaryCharacterAssetUrl = primaryCharacterAsset
    ? getValidatedAssetDeliveryUrl(primaryCharacterAsset)
    : null;

  // Một cặp nút Trước/Sau: đi hết trang, rồi hết mục cùng nhóm, rồi sang tài liệu khác.
  const pageStep = hasPaginatedPages && !viewAll;
  const siblingStep = hasMultipleSiblings && !viewAll;
  const stepTo = (direction: -1 | 1): { label: string; title?: string; go: () => void } | null => {
    const word = direction === 1 ? 'sau' : 'trước';
    const page = activePage + direction;
    if (pageStep && page >= 0 && page < pageInfo.count) {
      return {
        label: `${pageInfo.unit === 'trang' ? 'Trang' : 'Phần'} ${word}`,
        go: () => setActivePage(page),
      };
    }
    const sibling = siblingStep ? groupItems[siblingIndex + direction] : undefined;
    if (sibling) {
      return {
        label: `Mục ${word}`,
        title: sibling.title,
        go: () => handleCloseQuickNote(() => onSelectDocument?.(sibling.id)),
      };
    }
    const neighbor = direction === 1 ? nextDocument : previousDocument;
    return neighbor
      ? {
          label: `${isCharacter ? 'Người' : 'Tài liệu'} ${word}`,
          title: neighbor.title,
          go: () => handleCloseQuickNote(() => onSelectDocument?.(neighbor.id)),
        }
      : null;
  };
  const previousStep = stepTo(-1);
  const nextStep = stepTo(1);
  const positionLabel = [
    siblingStep && `Mục ${siblingIndex + 1}/${groupItems.length}`,
    pageStep &&
      `${pageInfo.unit === 'trang' ? 'Trang' : 'Phần'} ${activePage + 1}/${pageInfo.count}`,
  ]
    .filter(Boolean)
    .join(' · ');

  const viewAllLabel = hasMultipleSiblings
    ? `Xem cả ${groupItems.length} mục`
    : hasPaginatedPages
      ? `Xem cả ${pageInfo.count} ${pageInfo.unit}`
      : isCameraEv && pageInfo.count > 1
        ? 'Ảnh lớn' // Camera luôn hiện đủ ảnh; nút chỉ đổi lưới thành một cột.
        : null;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgb(8_7_6/0.78)] outline-none sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Trình đọc tài liệu — ${item.code}`}
      onClick={() => handleCloseQuickNote(onClose)}
    >
      <div
        className={[
          'reader-in flex h-dvh w-full flex-col overflow-hidden bg-charcoal sm:h-auto sm:max-h-full sm:rounded-[10px] sm:border sm:border-hairline-strong sm:shadow-dialog',
          isCharacter ? 'sm:max-w-xl' : 'sm:max-w-[1120px]',
        ].join(' ')}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex shrink-0 flex-wrap items-center gap-x-2 border-b border-hairline pr-2 pl-4 sm:pl-5">
          <div className="flex h-14 min-w-0 flex-1 flex-col justify-center">
            <p className="font-mono text-xs leading-[18px] text-accent-soft">
              {viewAll && hasMultipleSiblings ? baseCode : item.code}
            </p>
            <h2
              className="truncate text-base leading-6 font-semibold text-ink-primary"
              title={isCharacter && characterMeta ? characterMeta.polaroidCaption : item.title}
            >
              {isCharacter && characterMeta ? characterMeta.polaroidCaption : item.title}
            </h2>
          </div>

          <div className="flex items-center gap-1 max-sm:order-last max-sm:-mx-2 max-sm:w-[calc(100%+1rem)] max-sm:border-t max-sm:border-hairline">
            <Button
              variant="icon"
              onClick={() => changeZoom(docZoom - 0.25)}
              disabled={docZoom <= MIN_ZOOM}
              aria-label="Thu nhỏ tài liệu"
            >
              <Minus className="h-5 w-5" aria-hidden="true" />
            </Button>
            <button
              type="button"
              onClick={() => changeZoom(1)}
              aria-label={`Cỡ ${Math.round(docZoom * 100)}%, bấm để về vừa khung`}
              title="Về vừa khung"
              className="h-11 min-w-13 rounded-md font-mono text-sm text-ink-primary hover:bg-slate-hover"
            >
              {Math.round(docZoom * 100)}%
            </button>
            <Button
              variant="icon"
              onClick={() => changeZoom(docZoom + 0.25)}
              disabled={docZoom >= maxZoom}
              aria-label="Phóng to tài liệu"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
            </Button>
            {viewAllLabel && (
              <button
                type="button"
                onClick={() => setViewAll((prev) => !prev)}
                aria-pressed={viewAll}
                className={[
                  'inline-flex h-11 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap transition-colors max-sm:ml-auto',
                  isCameraEv && !hasMultipleSiblings ? 'max-sm:hidden' : '',
                  viewAll
                    ? 'bg-accent/20 text-accent-soft'
                    : 'text-ink-secondary hover:bg-slate-hover hover:text-ink-primary',
                ].join(' ')}
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                {viewAllLabel}
              </button>
            )}
            {!isCharacter && currentItemHighlights.length > 0 && (
              <Button
                variant="icon"
                className={viewAllLabel ? '' : 'max-sm:ml-auto'}
                onClick={() => handleClearEvidenceHighlights(item.id)}
                aria-label={`Xóa ${currentItemHighlights.length} đoạn tô sáng`}
                title={`Xóa ${currentItemHighlights.length} đoạn tô sáng`}
              >
                <Eraser className="h-5 w-5" aria-hidden="true" />
              </Button>
            )}
          </div>

          <Button
            variant="ghost"
            className={`shrink-0 whitespace-nowrap max-sm:px-2.5 ${isPinned ? 'text-accent-soft!' : ''}`}
            onClick={() => onTogglePin(item.id)}
            title={isPinned ? 'Gỡ khỏi bảng, đưa về Hồ sơ' : 'Ghim lên bảng'}
          >
            {isPinned ? (
              <PinOff className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Pin className="h-5 w-5" aria-hidden="true" />
            )}
            {isPinned ? 'Bỏ ghim' : 'Ghim'}
          </Button>
          <Button variant="icon" onClick={() => handleCloseQuickNote(onClose)} aria-label="Đóng tài liệu">
            <X className="h-5 w-5" aria-hidden="true" />
          </Button>
        </header>

        {tipVisible && !isCharacter && (
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-hairline bg-slate-panel py-1 pr-2 pl-4 text-sm text-ink-secondary sm:pl-5">
            <span>Chọn một đoạn chữ để tô sáng hoặc ghi vào Sổ tay.</span>
            <Button variant="ghost" className="shrink-0" onClick={() => setTipVisible(false)}>
              Đã hiểu
            </Button>
          </div>
        )}

        <div
          ref={readingContainerRef}
          onPointerDown={handleSurfacePointerDown}
          onMouseUp={handleSurfaceMouseUp}
          onKeyUp={handleSurfaceMouseUp}
          onScroll={() => {
            if (selectionToolbar && !selectionToolbar.docked && !quickNoteComposerOpen) {
              setSelectionToolbar(null);
            }
          }}
          className={[
            'ev-selectable-surface relative min-h-0 flex-1 touch-pan-x touch-pan-y overflow-auto overscroll-contain bg-obsidian p-3 sm:p-7',
            isVisual && docZoom > 1 ? '[&_img]:cursor-grab [&_svg]:cursor-grab' : '',
          ].join(' ')}
        >
          <div
            style={
              isVisual
                ? { width: `calc(min(100%, ${isCharacter ? 400 : 760}px) * ${docZoom})` }
                : { zoom: docZoom, maxWidth: '760px' }
            }
            className="mx-auto space-y-6"
          >
            {isCharacter && characterMeta ? (
              <figure className="w-full rounded-[2px] border border-[#e3ded3] bg-[#fbfaf6] p-3.5 pb-4 text-[#181715] shadow-[0_24px_70px_rgba(0,0,0,0.78)]">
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
                      className="pointer-events-none absolute right-3 bottom-3 rotate-[-3deg] border-2 border-[#b3261e] bg-[#fbf9f3]/95 px-3 py-1 font-mono text-xs font-extrabold tracking-wide text-[#b3261e] shadow-md"
                    >
                      NẠN NHÂN
                    </span>
                  )}
                  {characterMeta.role === 'Cán bộ điều tra' && (
                    <span className="pointer-events-none absolute top-3 left-3 border border-[#1a1917] bg-[#f4efe4]/95 px-2 py-1 font-mono text-xs font-bold tracking-wide text-[#1a1917]">
                      CÁN BỘ ĐIỀU TRA
                    </span>
                  )}
                </div>
                <figcaption className="pt-3.5 px-0.5 text-left font-mono text-[13.5px] font-semibold tracking-tight text-[#1a1917]">
                  {characterMeta.polaroidCaption}
                </figcaption>
              </figure>
            ) : viewAll && hasMultipleSiblings ? (
              /* Stacked View-All for every unlocked item sharing the same base EV code */
              <div className="space-y-8">
                {groupItems.map((sibling, index) => (
                  <section
                    key={sibling.id}
                    data-ev-section-id={sibling.id}
                    className="space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-hairline pb-1.5">
                      <span className="font-mono text-xs font-semibold text-accent-soft">
                        {sibling.code} · {sibling.title}
                      </span>
                      <span className="font-mono text-xs text-ink-muted">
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
                  pageStep ? activePage : null,
                )}
              </div>
            )}
          </div>
        </div>

        {savedNotice && (
          <div
            role="status"
            className="flex shrink-0 items-center justify-between gap-2 border-t border-hairline bg-slate-panel py-1 pr-2 pl-4 text-sm text-success sm:pl-5"
          >
            {savedNotice}
            {onOpenNotebook && (
              <Button variant="ghost" className="shrink-0" onClick={onOpenNotebook}>
                Mở Sổ tay
              </Button>
            )}
          </div>
        )}

        {sealTarget && onSeal && onRemoveSeal && !isCharacter && (
          <SealStrip key={item.id} target={sealTarget} onSeal={() => handleCloseQuickNote(onSeal)} onRemove={onRemoveSeal} />
        )}

        {(previousStep || nextStep) && (
          <nav
            aria-label="Chuyển trang và tài liệu"
            className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-1 border-t border-hairline px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]"
          >
            <Button
              variant="ghost"
              className="justify-self-start whitespace-nowrap max-sm:px-1.5 max-sm:text-sm"
              onClick={previousStep?.go}
              disabled={!previousStep}
              title={previousStep?.title}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              {previousStep?.label ?? 'Trước'}
            </Button>
            <span className="text-center text-sm text-ink-secondary" aria-live="polite">
              {positionLabel}
            </span>
            <Button
              variant="ghost"
              className="justify-self-end whitespace-nowrap max-sm:px-1.5 max-sm:text-sm"
              onClick={nextStep?.go}
              disabled={!nextStep}
              title={nextStep?.title}
            >
              {nextStep?.label ?? 'Sau'}
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          </nav>
        )}
      </div>

      {/* Floating Selection Toolbar: Tô sáng & Ghi chú nhanh */}
      {selectionToolbar && (
        <div
          ref={selectionToolbarRef}
          data-no-zoom="true"
          style={
            selectionToolbar.docked
              ? undefined
              : {
                  left: `${selectionToolbar.x}px`,
                  top: `${selectionToolbar.y}px`,
                  transform: selectionToolbar.placeBelow
                    ? 'translate(-50%, 0)'
                    : 'translate(-50%, -100%)',
                }
          }
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          className={[
            'fixed z-[70] rounded-[10px] border border-accent bg-slate-panel p-2 text-sm text-ink-primary shadow-dialog',
            // Đang gõ thì lên mép trên để bàn phím ảo không che.
            selectionToolbar.docked
              ? `inset-x-2 mx-auto w-fit max-w-[calc(100%-1rem)] ${quickNoteComposerOpen ? 'top-2' : 'bottom-16'}`
              : 'w-auto max-w-sm',
          ].join(' ')}
        >
          {!quickNoteComposerOpen ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={selectionToolbar.anchors.length === 0}
                onClick={handleApplyHighlightFromSelection}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-paper-mark px-3 text-sm font-semibold text-on-accent hover:brightness-95 disabled:opacity-50"
              >
                <Highlighter className="h-4 w-4" />
                Tô sáng
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickNoteComposerOpen(true);
                  setQuickNoteComment('');
                }}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-control px-3 text-sm font-semibold text-ink-primary hover:border-accent hover:bg-slate-hover"
              >
                <NotebookPen className="h-4 w-4" />
                Ghi chú
              </button>
              <button
                type="button"
                onClick={() => {
                  window.getSelection()?.removeAllRanges();
                  setSelectionToolbar(null);
                }}
                aria-label="Đóng thanh công cụ tô chữ"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md text-ink-secondary hover:bg-slate-hover hover:text-ink-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="w-80 max-w-full space-y-2.5 p-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-accent-soft">
                  Ghi vào Sổ tay · {selectionToolbar.evidenceCode}
                </span>
                <button
                  type="button"
                  onClick={() => handleCloseQuickNote()}
                  aria-label="Đóng ghi chú"
                  className="-my-2 inline-flex h-11 w-11 items-center justify-center rounded-md text-ink-secondary hover:bg-slate-hover hover:text-ink-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <blockquote className="line-clamp-3 rounded border-l-2 border-paper-mark bg-obsidian px-2.5 py-1.5 text-sm italic text-ink-secondary">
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
                className="w-full rounded border border-hairline-strong bg-[#fbf7ec] px-2.5 py-1.5 text-[17px] leading-snug text-[#1b3152] placeholder:text-[#7c776d] focus:border-accent focus:outline-none"
              />
              <div className="flex items-center justify-end gap-1.5">
                <Button variant="ghost" onClick={() => handleConfirmQuickNote(false)}>
                  Chỉ lưu
                </Button>
                <Button variant="primary" onClick={() => handleConfirmQuickNote(true)}>
                  Lưu và tô sáng
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {pendingDiscard && (
        // Bấm trong hộp hỏi không được lan ra nền, vì bấm nền là đóng tài liệu.
        <div onClick={(event) => event.stopPropagation()}>
          <ConfirmDialog
            title="Bỏ phần đang viết?"
            confirmLabel="Bỏ ghi chú"
            cancelLabel="Viết tiếp"
            onConfirm={() => {
              discardQuickNote();
              pendingDiscard.then?.();
            }}
            onCancel={() => setPendingDiscard(null)}
          >
            <p>Ghi chú bạn đang viết chưa được lưu vào Sổ tay.</p>
          </ConfirmDialog>
        </div>
      )}
    </div>
  );
}
