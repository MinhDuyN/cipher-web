import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';
import { flushSync } from 'react-dom';
import { LayoutGrid, Link2, Lock, Maximize2, Minus, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EVIDENCE_CATEGORY_META } from '@/constants/evidenceCategories';
import {
  BOARD_CARD_HEIGHT,
  BOARD_CARD_WIDTH,
  BoardEvidenceCard,
  getNaturalPinRotation,
} from '@/features/room-preview/BoardEvidenceCard';
import {
  LockedChestBoardCard,
  type BoardPosition,
  type LockedBoardFolder,
} from '@/features/room-preview/LockedChestBoardCard';
import type {
  SessionBoardConnection,
  SessionEvidenceState,
  UnlockedPlayerEvidenceDTO,
} from '@/types/domain';
import type { RoomSettings } from '@/types/roomPreview';

interface EvidenceBoardProps {
  sessionId: string;
  pinnedItems: readonly UnlockedPlayerEvidenceDTO[];
  lockedFolders: readonly LockedBoardFolder[];
  evidenceStates: Readonly<Record<string, SessionEvidenceState>>;
  connections: readonly SessionBoardConnection[];
  selectedEvidenceId: string | null;
  settings: RoomSettings;
  resetViewSignal: number;
  /** Các chứng cứ đã đóng dấu khi đang tìm chứng cứ; `null` là chơi bình thường. */
  pickedIds?: readonly string[] | null;
  onSelectEvidence: (id: string | null) => void;
  onMoveEvidence: (id: string, x: number, y: number) => void;
  onOpenViewer: (id: string) => void;
  onOpenLockedFolder: (id: string) => void;
  onAddConnection: (fromId: string, toId: string) => 'created' | 'duplicate' | 'self';
  onEditConnection: (connectionId: string) => void;
  onArrangeByCategory?: () => void;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 1.75;
const DRAG_THRESHOLD_PX = 4;
const NARROW_BOARD_PX = 640;
const NARROW_BOARD_ZOOM = 0.6;
const NARROW_BOARD_MARGIN_PX = 16;
/** Chừa chỗ cho dây và nhãn vòng phía trên hàng thẻ đầu. */
const NARROW_BOARD_TOP_PX = 44;

/** Màn hình hẹp: thu nhỏ và đưa thẻ góc trên trái vào sát mép, thay vì chừa lề như máy tính. */
export function getInitialBoardView(
  boardWidth: number,
  cardPositions: readonly { readonly x: number; readonly y: number }[],
): { zoom: number; pan: { x: number; y: number } } {
  if (boardWidth === 0 || boardWidth >= NARROW_BOARD_PX || cardPositions.length === 0) {
    return { zoom: 1, pan: { x: 32, y: 24 } };
  }
  const top = Math.min(...cardPositions.map((position) => position.y));
  const firstRow = cardPositions.filter((position) => position.y < top + BOARD_CARD_HEIGHT);
  const left = Math.min(...firstRow.map((position) => position.x));
  return {
    zoom: NARROW_BOARD_ZOOM,
    pan: {
      x: Math.round(NARROW_BOARD_MARGIN_PX - left * NARROW_BOARD_ZOOM),
      y: Math.round(NARROW_BOARD_TOP_PX - top * NARROW_BOARD_ZOOM),
    },
  };
}

interface Point {
  readonly x: number;
  readonly y: number;
}

/** Đổi độ phóng mà điểm `anchor` trên màn hình vẫn chỉ vào đúng chỗ cũ của bảng. */
export function zoomAround(
  view: { readonly zoom: number; readonly pan: Point },
  requestedZoom: number,
  anchor: Point,
): { zoom: number; pan: { x: number; y: number } } {
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(requestedZoom.toFixed(2))));
  const ratio = zoom / view.zoom;
  return {
    zoom,
    pan: {
      x: Math.round(anchor.x - (anchor.x - view.pan.x) * ratio),
      y: Math.round(anchor.y - (anchor.y - view.pan.y) * ratio),
    },
  };
}

/** Dây vòng lên trên hai ghim để không bị thẻ che hết, vì dây nằm dưới thẻ. */
export function getThreadGeometry(from: Point, to: Point): { path: string; label: Point } {
  const x1 = from.x + BOARD_CARD_WIDTH / 2;
  const x2 = to.x + BOARD_CARD_WIDTH / 2;
  const y1 = from.y + 4;
  const y2 = to.y + 4;
  const midX = (x1 + x2) / 2;
  const controlY = Math.min(y1, y2) - 56;
  const pointAt = (t: number): Point => ({
    x: Math.round((1 - t) ** 2 * x1 + 2 * t * (1 - t) * midX + t ** 2 * x2),
    y: Math.round((1 - t) ** 2 * y1 + 2 * t * (1 - t) * controlY + t ** 2 * y2),
  });
  let labelAt = 0.5;
  if (Math.abs(y1 - y2) > BOARD_CARD_HEIGHT / 2) {
    // Khác hàng: đặt nhãn ở khe ngay trên thẻ dưới, để không che ảnh của thẻ trên.
    const step = y2 > y1 ? -0.01 : 0.01;
    labelAt = y2 > y1 ? 1 : 0;
    while (labelAt >= 0 && labelAt <= 1 && pointAt(labelAt).y > Math.max(y1, y2) - 22) labelAt += step;
  }
  return { path: `M ${x1} ${y1} Q ${midX} ${controlY} ${x2} ${y2}`, label: pointAt(labelAt) };
}

/** Nhiều dây về cùng một thẻ thì nhãn trùng chỗ; đẩy nhãn sau lên trên để cái nào cũng bấm được. */
export function spreadLabels(labels: readonly Point[]): Point[] {
  const placed: Point[] = [];
  for (const label of labels) {
    let { y } = label;
    while (placed.some((other) => Math.abs(other.x - label.x) < 150 && Math.abs(other.y - y) < 30)) {
      y -= 30;
    }
    placed.push({ x: label.x, y });
  }
  return placed;
}

/** Gom thẻ trên bảng theo đúng nhóm danh mục, chừa khoảng đều để dây chỉ không rối. */
export function arrangePinnedByCategory(
  pinnedItems: readonly UnlockedPlayerEvidenceDTO[],
  evidenceStates: Readonly<Record<string, SessionEvidenceState>>,
): Record<string, SessionEvidenceState> {
  const next: Record<string, SessionEvidenceState> = { ...evidenceStates };
  const startX = 120;
  let currentY = 120;
  const stepX = BOARD_CARD_WIDTH + 32;
  const rowStepY = BOARD_CARD_HEIGHT + 56;
  const maxCols = 5;

  for (const category of EVIDENCE_CATEGORY_META) {
    const group = pinnedItems.filter((item) => item.category === category.key && next[item.id]);
    if (group.length === 0) continue;
    group.forEach((item, index) => {
      const col = index % maxCols;
      const row = Math.floor(index / maxCols);
      const current = next[item.id]!;
      next[item.id] = {
        ...current,
        boardPosition: {
          x: startX + col * stepX,
          y: currentY + row * rowStepY,
          rotation: 0,
        },
      };
    });
    const rows = Math.ceil(group.length / maxCols);
    currentY += rows * rowStepY + 24;
  }
  return next;
}

const distanceBetween = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export function EvidenceBoard({
  sessionId,
  pinnedItems,
  lockedFolders,
  evidenceStates,
  connections,
  selectedEvidenceId,
  settings,
  resetViewSignal,
  pickedIds = null,
  onSelectEvidence,
  onMoveEvidence,
  onOpenViewer,
  onOpenLockedFolder,
  onAddConnection,
  onEditConnection,
  onArrangeByCategory,
}: EvidenceBoardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const boardPlaneRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 32, y: 24 });
  const [linkSourceId, setLinkSourceId] = useState<string | null>(null);
  const [linkMode, setLinkMode] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [lockedFolderPositions, setLockedFolderPositions] = useState<Record<string, BoardPosition>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(`room-preview:locked-folder-positions:${sessionId}`);
      if (!raw) return {};
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      return parsed as Record<string, BoardPosition>;
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        `room-preview:locked-folder-positions:${sessionId}`,
        JSON.stringify(lockedFolderPositions),
      );
    } catch {
      // The board still works for this visit when browser storage is unavailable.
    }
  }, [lockedFolderPositions, sessionId]);

  const getLockedFolderPosition = (folderId: string, index: number): BoardPosition =>
    lockedFolderPositions[folderId] ?? { x: 800 + index * 310, y: 620 };

  const handleMoveLockedFolder = useCallback((folderId: string, position: BoardPosition) => {
    setLockedFolderPositions((current) => ({ ...current, [folderId]: position }));
  }, []);

  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  const evidenceStatesRef = useRef(evidenceStates);
  const isLinkingRef = useRef(false);
  const showPinRotationRef = useRef(settings.showPinRotation);
  const onSelectEvidenceRef = useRef(onSelectEvidence);
  const onMoveEvidenceRef = useRef(onMoveEvidence);
  const onOpenViewerRef = useRef(onOpenViewer);
  zoomRef.current = zoom;
  panRef.current = pan;
  evidenceStatesRef.current = evidenceStates;
  isLinkingRef.current = linkMode || linkSourceId !== null;
  showPinRotationRef.current = settings.showPinRotation;
  onSelectEvidenceRef.current = onSelectEvidence;
  onMoveEvidenceRef.current = onMoveEvidence;
  onOpenViewerRef.current = onOpenViewer;

  const dragStateRef = useRef<{
    type: 'card' | 'pan';
    cardId?: string;
    cardEl?: HTMLElement | null;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    currentX: number;
    currentY: number;
    rotation: number;
    moved: boolean;
  } | null>(null);

  const justDraggedRef = useRef(false);

  const touchesRef = useRef(new Map<number, Point>());
  const pinchRef = useRef<{
    distance: number;
    center: Point;
    view: { zoom: number; pan: Point };
  } | null>(null);

  const pinnedItemsRef = useRef(pinnedItems);
  pinnedItemsRef.current = pinnedItems;

  const resetView = useCallback(() => {
    const view = getInitialBoardView(
      containerRef.current?.clientWidth ?? 0,
      pinnedItemsRef.current.flatMap((item) => {
        const state = evidenceStatesRef.current[item.id];
        return state ? [state.boardPosition] : [];
      }),
    );
    setZoom(view.zoom);
    setPan(view.pan);
    setContextMenu(null);
  }, []);

  const cancelLinking = useCallback(() => {
    setLinkSourceId(null);
    setLinkMode(false);
  }, []);

  useLayoutEffect(() => {
    resetView();
  }, [resetView]);

  useEffect(() => {
    if (resetViewSignal > 0) {
      resetView();
    }
  }, [resetViewSignal, resetView]);

  useEffect(() => {
    if (!feedbackNotice) return;
    const timer = window.setTimeout(() => setFeedbackNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [feedbackNotice]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelLinking();
        setContextMenu(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cancelLinking]);

  // Non-passive wheel listener so board zoom (including Ctrl+wheel) NEVER zooms the browser page
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleNativeWheel = (e: WheelEvent) => {
      e.preventDefault();

      const rect = el.getBoundingClientRect();
      const step = e.deltaY > 0 ? -0.1 : 0.1;
      const next = zoomAround({ zoom: zoomRef.current, pan: panRef.current }, zoomRef.current + step, {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
      setZoom(next.zoom);
      setPan(next.pan);
    };

    el.addEventListener('wheel', handleNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleNativeWheel);
  }, []);

  const pinnedMap = new Map(pinnedItems.map((item) => [item.id, item]));

  const completeOrStartLink = (targetId: string) => {
    const targetItem = pinnedMap.get(targetId);
    if (!targetItem) return;

    if (!linkSourceId) {
      setLinkSourceId(targetId);
      onSelectEvidence(targetId);
      return;
    }

    if (linkSourceId === targetId) {
      setLinkSourceId(null);
      setFeedbackNotice('Đã bỏ chọn thẻ thứ nhất.');
      return;
    }

    const result = onAddConnection(linkSourceId, targetId);
    const sourceCode = pinnedMap.get(linkSourceId)?.code ?? '';
    if (result === 'duplicate') {
      setFeedbackNotice(`${sourceCode} và ${targetItem.code} đã được nối rồi.`);
    } else if (result === 'created') {
      setFeedbackNotice(
        `Đã nối ${sourceCode} ↔ ${targetItem.code}. Bấm vào nhãn của dây để sửa.`,
      );
    }
    cancelLinking();
  };

  const handleBoardPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (
      target.closest('[data-board-card="true"]') ||
      target.closest('[data-board-hud="true"]') ||
      target.closest('[data-connection-hit="true"]')
    ) {
      return;
    }

    setContextMenu(null);
    onSelectEvidence(null);
    // Ở chế độ Nối dây, kéo bảng để tìm thẻ thứ hai thì không được mất thẻ thứ nhất.
    if (linkSourceId && !linkMode) {
      setLinkSourceId(null);
    }

    dragStateRef.current = {
      type: 'pan',
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: panRef.current.x,
      originY: panRef.current.y,
      currentX: panRef.current.x,
      currentY: panRef.current.y,
      rotation: 0,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCardPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>, cardId: string) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      setContextMenu(null);

      // Shift+Click or active link-source click should not start dragging
      if (e.shiftKey || isLinkingRef.current) {
        return;
      }

      const cardState = evidenceStatesRef.current[cardId];
      if (!cardState) return;

      const cardEl = e.currentTarget;
      const rotation = showPinRotationRef.current
        ? getNaturalPinRotation(cardState.boardPosition.rotation, cardId)
        : 0;
      onSelectEvidenceRef.current(cardId);
      dragStateRef.current = {
        type: 'card',
        cardId,
        cardEl,
        startClientX: e.clientX,
        startClientY: e.clientY,
        originX: cardState.boardPosition.x,
        originY: cardState.boardPosition.y,
        currentX: cardState.boardPosition.x,
        currentY: cardState.boardPosition.y,
        rotation,
        moved: false,
      };
      cardEl.style.zIndex = '50';
      cardEl.setPointerCapture(e.pointerId);
    },
    [],
  );

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;

    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;

    if (!drag.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) {
        return;
      }
      drag.moved = true;
    }

    if (drag.type === 'pan') {
      const nextX = Math.round(drag.originX + dx);
      const nextY = Math.round(drag.originY + dy);
      drag.currentX = nextX;
      drag.currentY = nextY;
      if (boardPlaneRef.current) {
        boardPlaneRef.current.style.transform = `translate3d(${nextX}px, ${nextY}px, 0) scale(${zoomRef.current})`;
      }
      return;
    }

    if (drag.type === 'card' && drag.cardId) {
      const nextX = Math.round(drag.originX + dx / zoomRef.current);
      const nextY = Math.round(drag.originY + dy / zoomRef.current);
      drag.currentX = nextX;
      drag.currentY = nextY;
      if (drag.cardEl) {
        drag.cardEl.style.transform = `translate3d(${nextX}px, ${nextY}px, 0) rotate(${drag.rotation}deg)`;
      }
    }
  };

  const handlePointerUp = () => {
    const drag = dragStateRef.current;
    dragStateRef.current = null;
    if (!drag) return;

    if (drag.cardEl) {
      drag.cardEl.style.zIndex = '';
    }

    if (drag.moved) {
      justDraggedRef.current = true;
      window.setTimeout(() => {
        justDraggedRef.current = false;
      }, 60);

      if (drag.type === 'pan') {
        setPan({ x: drag.currentX, y: drag.currentY });
      } else if (drag.type === 'card' && drag.cardId) {
        onMoveEvidenceRef.current(drag.cardId, drag.currentX, drag.currentY);
      }
    }
  };

  /** Vị trí hai ngón tay so với khung bảng. */
  const readPinch = () => {
    const [a, b] = [...touchesRef.current.values()];
    const rect = containerRef.current?.getBoundingClientRect();
    if (!a || !b || !rect) return null;
    return {
      distance: Math.max(1, distanceBetween(a, b)),
      center: { x: (a.x + b.x) / 2 - rect.left, y: (a.y + b.y) / 2 - rect.top },
    };
  };

  const handleTouchDownCapture = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') return;
    if (e.isPrimary) {
      touchesRef.current.clear();
      pinchRef.current = null;
    }
    touchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touchesRef.current.size < 2) return;

    // Ngón thứ hai: thôi kéo thẻ hoặc kéo bảng, chuyển sang phóng to thu nhỏ.
    e.stopPropagation();
    const pinch = readPinch();
    if (touchesRef.current.size > 2 || !pinch) return;
    const drag = dragStateRef.current;
    dragStateRef.current = null;
    if (drag?.cardEl) {
      drag.cardEl.style.zIndex = '';
      drag.cardEl.style.transform = `translate3d(${drag.originX}px, ${drag.originY}px, 0) rotate(${drag.rotation}deg)`;
    }
    const pan = drag?.type === 'pan' ? { x: drag.currentX, y: drag.currentY } : panRef.current;
    pinchRef.current = { ...pinch, view: { zoom: zoomRef.current, pan } };
    containerRef.current?.setPointerCapture(e.pointerId);
  };

  const handleTouchMoveCapture = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!touchesRef.current.has(e.pointerId)) return;
    touchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const start = pinchRef.current;
    if (!start) return;
    e.stopPropagation();
    const now = readPinch();
    if (!now) return;
    const next = zoomAround(
      start.view,
      start.view.zoom * (now.distance / start.distance),
      start.center,
    );
    setZoom(next.zoom);
    setPan({
      x: Math.round(next.pan.x + now.center.x - start.center.x),
      y: Math.round(next.pan.y + now.center.y - start.center.y),
    });
  };

  const handleTouchEndCapture = (e: ReactPointerEvent<HTMLDivElement>) => {
    touchesRef.current.delete(e.pointerId);
    if (!pinchRef.current) return;
    if (touchesRef.current.size < 2) pinchRef.current = null;
    // Nhấc tay sau khi chụm không được tính là bấm vào thẻ.
    justDraggedRef.current = true;
    window.setTimeout(() => {
      justDraggedRef.current = false;
    }, 100);
  };

  /** Tab tới thẻ ngoài khung nhìn làm trình duyệt cuộn khung; đổi phần cuộn đó thành dời bảng. */
  const handleFocusScroll = () => {
    const el = containerRef.current;
    if (!el || (el.scrollLeft === 0 && el.scrollTop === 0)) return;
    const { scrollLeft, scrollTop } = el;
    el.scrollTo(0, 0);
    // Phải dời ngay: bấm Tab tiếp trước khi vẽ lại thì trình duyệt sẽ cuộn thêm một lần nữa.
    flushSync(() => setPan((prev) => ({ x: prev.x - scrollLeft, y: prev.y - scrollTop })));
  };

  const completeOrStartLinkRef = useRef(completeOrStartLink);
  completeOrStartLinkRef.current = completeOrStartLink;

  const handleCardActivate = useCallback(
    (
      e: ReactMouseEvent<HTMLDivElement> | ReactKeyboardEvent<HTMLDivElement>,
      id: string,
    ) => {
      e.stopPropagation();
      setContextMenu(null);

      if (e.shiftKey || isLinkingRef.current) {
        completeOrStartLinkRef.current(id);
        return;
      }

      onSelectEvidenceRef.current(id);
      onOpenViewerRef.current(id);
    },
    [],
  );

  const handleBoardContextMenu = (e: ReactMouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('[data-board-card="true"]') || target.closest('[data-board-hud="true"]')) {
      return;
    }
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setContextMenu({
      x: Math.min(e.clientX - rect.left, rect.width - 236),
      y: Math.min(e.clientY - rect.top, rect.height - 148),
    });
  };

  const zoomBy = (step: number) => {
    const el = containerRef.current;
    const next = zoomAround({ zoom, pan }, zoom + step, {
      x: (el?.clientWidth ?? 0) / 2,
      y: (el?.clientHeight ?? 0) / 2,
    });
    setZoom(next.zoom);
    setPan(next.pan);
  };

  const isLinking = linkMode || linkSourceId !== null;
  const threads = settings.showConnections
    ? connections.flatMap((connection) => {
        const from = evidenceStates[connection.fromEvidenceId];
        const to = evidenceStates[connection.toEvidenceId];
        if (!from || !to) return [];
        if (!pinnedMap.has(connection.fromEvidenceId) || !pinnedMap.has(connection.toEvidenceId)) return [];
        return [{ connection, ...getThreadGeometry(from.boardPosition, to.boardPosition) }];
      })
    : [];
  const labelPositions = spreadLabels(threads.map(({ label }) => label));
  // Bảng thu nhỏ thì nhãn dây phóng bù lại cho dễ đọc và dễ bấm.
  const labelScale = Math.min(1.5, Math.max(1, 0.9 / zoom));

  const linkSourceItem = linkSourceId ? pinnedMap.get(linkSourceId) : null;

  return (
    <div
      ref={containerRef}
      onPointerDownCapture={handleTouchDownCapture}
      onPointerMoveCapture={handleTouchMoveCapture}
      onPointerUpCapture={handleTouchEndCapture}
      onPointerCancelCapture={handleTouchEndCapture}
      onClickCapture={(e) => {
        if (justDraggedRef.current) e.stopPropagation();
      }}
      onScroll={handleFocusScroll}
      onPointerDown={handleBoardPointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={handleBoardContextMenu}
      className={[
        'relative h-full w-full flex-1 overflow-hidden touch-none',
        settings.showGrid ? 'studio-board-texture' : 'studio-board-plain',
        isLinking ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing',
      ].join(' ')}
    >
      {/* Transformed Evidence Board Plane */}
      <div
        ref={boardPlaneRef}
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          transformOrigin: '0 0',
          willChange: 'transform',
        }}
        className="relative h-[1600px] w-[2200px]"
      >
        {/* Dây nằm dưới thẻ; nhãn là nút riêng nằm trên. */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          {threads.map(({ connection, path }) => (
            <g
              key={connection.id}
              data-connection-hit="true"
              onClick={(e) => {
                e.stopPropagation();
                onEditConnection(connection.id);
              }}
              className="group pointer-events-auto cursor-pointer"
              fill="none"
            >
              <path d={path} stroke="transparent" strokeWidth={24} />
              <path d={path} stroke="#000" strokeOpacity={0.38} strokeWidth={4} strokeLinecap="round" transform="translate(1 5)" />
              <path
                d={path}
                strokeWidth={3}
                strokeLinecap="round"
                className="stroke-seal-hover transition-colors group-hover:stroke-danger"
              />
              <path
                d={path}
                stroke="#ffb3a8"
                strokeOpacity={0.35}
                strokeWidth={1}
                strokeLinecap="round"
                transform="translate(0 -0.6)"
              />
            </g>
          ))}
        </svg>

        {/* Pinned Evidence Cards */}
        {pinnedItems.map((item) => {
          const sessionState = evidenceStates[item.id];
          if (!sessionState) return null;
          return (
            <BoardEvidenceCard
              key={item.id}
              item={item}
              sessionState={sessionState}
              isSelected={selectedEvidenceId === item.id}
              isLinkSource={linkSourceId === item.id}
              isLinking={isLinking}
              pick={
                !pickedIds || isLinking || item.category === 'character'
                  ? null
                  : pickedIds.includes(item.id)
                    ? 'chosen'
                    : 'candidate'
              }
              showPinRotation={settings.showPinRotation}
              onPointerDownDrag={handleCardPointerDown}
              onActivate={handleCardActivate}
            />
          );
        })}

        {lockedFolders.map((folder, index) => (
          <LockedChestBoardCard
            key={folder.id}
            folder={folder}
            position={getLockedFolderPosition(folder.id, index)}
            zoom={zoom}
            onMove={handleMoveLockedFolder}
            onOpen={onOpenLockedFolder}
          />
        ))}

        {threads.map(({ connection }, index) => (
          <button
            key={connection.id}
            type="button"
            data-connection-hit="true"
            onClick={(e) => {
              e.stopPropagation();
              onEditConnection(connection.id);
            }}
            aria-label={`Sửa dây nối: ${connection.label}`}
            style={{
              left: labelPositions[index]?.x,
              top: labelPositions[index]?.y,
              transform: `translate(-50%, -50%) scale(${labelScale})`,
            }}
            className="absolute z-30 max-w-[220px] truncate rounded-full border border-control bg-charcoal px-3 py-0.5 text-sm leading-5 font-medium text-ink-primary shadow-card transition-colors before:absolute before:-inset-3 hover:border-accent focus-visible:z-50"
          >
            {/* Nhãn mặc định bắt đầu bằng "Liên kết ·"; đã có dây rồi nên chỉ cần hai mã. */}
            {connection.label.replace(/^Liên kết · /, '')}
          </button>
        ))}
      </div>

      {/* Empty state */}
      {pinnedItems.length === 0 && (
        <div
          data-board-hud="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center p-6"
        >
          <div className="max-w-sm rounded-[10px] border border-hairline-strong bg-slate-panel p-6 text-center shadow-card">
            <p className="font-display text-lg leading-[26px] font-semibold text-ink-primary">
              Bảng chứng cứ đang trống
            </p>
            <p className="mt-2 text-base leading-[26px] text-ink-secondary">
              Mở <strong className="text-ink-primary">Hồ sơ</strong> rồi mở một tài liệu để ghim lên bảng.
            </p>
          </div>
        </div>
      )}

      {(isLinking || feedbackNotice) && (
        <div
          data-board-hud="true"
          role="status"
          className={`absolute left-1/2 z-30 flex min-h-11 w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-1 rounded-[10px] border border-hairline-strong bg-slate-panel pl-4 text-sm leading-[22px] text-ink-primary shadow-card ${pickedIds ? 'bottom-20' : 'top-3'}`}
        >
          <span className={isLinking ? '' : 'py-2.5 pr-4'}>
            {linkSourceItem
              ? `${linkSourceItem.code}: chọn thẻ thứ hai để nối dây`
              : linkMode
                ? 'Chọn thẻ thứ nhất để nối dây'
                : feedbackNotice}
          </span>
          {isLinking && (
            <Button variant="icon" onClick={cancelLinking} aria-label="Thôi nối dây">
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      )}

      {contextMenu && (
        <div
          data-board-hud="true"
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          className="absolute z-40 w-56 rounded-[10px] border border-hairline-strong bg-slate-panel p-1 shadow-dialog"
          role="menu"
        >
          {[
            { label: 'Về góc nhìn ban đầu', Icon: Maximize2, run: resetView },
            { label: 'Phóng to', Icon: Plus, run: () => zoomBy(0.15) },
            { label: 'Thu nhỏ', Icon: Minus, run: () => zoomBy(-0.15) },
          ].map(({ label, Icon, run }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              onClick={() => {
                run();
                setContextMenu(null);
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-[15px] text-ink-primary hover:bg-slate-hover"
            >
              <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      )}

      <div
        data-board-hud="true"
        role="group"
        aria-label="Điều khiển bảng"
        className="absolute bottom-3 left-3 z-30 flex items-center rounded-[10px] border border-hairline-strong bg-slate-panel shadow-card"
      >
        <Button
          variant="icon"
          onClick={() => zoomBy(-0.15)}
          disabled={zoom <= MIN_ZOOM}
          aria-label="Thu nhỏ bảng"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </Button>
        <span className="min-w-11 text-center font-mono text-sm font-semibold text-ink-primary">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          variant="icon"
          onClick={() => zoomBy(0.15)}
          disabled={zoom >= MAX_ZOOM}
          aria-label="Phóng to bảng"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          variant={isLinking ? 'primary' : 'ghost'}
          className="border-l border-hairline-strong"
          aria-pressed={isLinking}
          onClick={() => (isLinking ? cancelLinking() : setLinkMode(true))}
        >
          <Link2 className="h-4 w-4" aria-hidden="true" />
          Nối dây
        </Button>
        {onArrangeByCategory && (
          <Button
            variant="ghost"
            className="border-l border-hairline-strong"
            disabled={pinnedItems.length <= 1}
            onClick={onArrangeByCategory}
            title="Xếp lại các thẻ trên bảng theo nhóm danh mục"
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span className="max-sm:hidden">Xếp theo nhóm</span>
            <span className="sr-only sm:hidden">Xếp theo nhóm</span>
          </Button>
        )}
      </div>

      {/* Màn hẹp: hồ sơ khóa thường nằm ngoài khung nhìn nên cần lối mở luôn thấy được */}
      {lockedFolders.length > 0 && (
        <div data-board-hud="true" className="absolute right-3 bottom-[4.5rem] z-30 flex flex-col gap-2 sm:hidden">
          {lockedFolders.map((folder) => (
            <Button
              key={folder.id}
              variant="secondary"
              className="bg-slate-panel! shadow-card"
              onClick={() => onOpenLockedFolder(folder.id)}
              aria-label={`Mở khóa ${folder.code}, ${folder.title}`}
            >
              <Lock className="h-4 w-4 text-accent" aria-hidden="true" />
              {folder.code}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
