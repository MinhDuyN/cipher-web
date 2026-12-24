import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type {
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';
import { Link2, Lock, Maximize2, Minus, Plus, X } from 'lucide-react';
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
  onSelectEvidence: (id: string | null) => void;
  onMoveEvidence: (id: string, x: number, y: number) => void;
  onOpenViewer: (id: string) => void;
  onOpenLockedFolder: (id: string) => void;
  onAddConnection: (fromId: string, toId: string) => 'created' | 'duplicate' | 'self';
  onEditConnection: (connectionId: string) => void;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 1.75;
const DRAG_THRESHOLD_PX = 4;
const NARROW_BOARD_PX = 640;
const NARROW_BOARD_ZOOM = 0.6;
const NARROW_BOARD_MARGIN_PX = 16;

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
      y: Math.round(NARROW_BOARD_MARGIN_PX - top * NARROW_BOARD_ZOOM),
    },
  };
}

export function EvidenceBoard({
  sessionId,
  pinnedItems,
  lockedFolders,
  evidenceStates,
  connections,
  selectedEvidenceId,
  settings,
  resetViewSignal,
  onSelectEvidence,
  onMoveEvidence,
  onOpenViewer,
  onOpenLockedFolder,
  onAddConnection,
  onEditConnection,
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
      const pointerX = e.clientX - rect.left;
      const pointerY = e.clientY - rect.top;

      const currentZoom = zoomRef.current;
      const currentPan = panRef.current;
      const step = e.deltaY > 0 ? -0.1 : 0.1;
      const nextZoom = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, Number((currentZoom + step).toFixed(2))),
      );

      if (nextZoom === currentZoom) return;

      // Zoom around pointer position for natural canvas navigation
      const boardX = (pointerX - currentPan.x) / currentZoom;
      const boardY = (pointerY - currentPan.y) / currentZoom;

      setZoom(nextZoom);
      setPan({
        x: Math.round(pointerX - boardX * nextZoom),
        y: Math.round(pointerY - boardY * nextZoom),
      });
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
      setFeedbackNotice('Đã hủy chọn nguồn liên kết.');
      return;
    }

    const result = onAddConnection(linkSourceId, targetId);
    const sourceCode = pinnedMap.get(linkSourceId)?.code ?? '';
    if (result === 'duplicate') {
      setFeedbackNotice(`Liên kết giữa ${sourceCode} và ${targetItem.code} đã tồn tại.`);
    } else if (result === 'created') {
      setFeedbackNotice(
        `Đã tạo liên kết ${sourceCode} ↔ ${targetItem.code}. Nhấp vào nhãn liên kết để chỉnh sửa.`,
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

  const completeOrStartLinkRef = useRef(completeOrStartLink);
  completeOrStartLinkRef.current = completeOrStartLink;

  const handleCardClick = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>, id: string) => {
      e.stopPropagation();
      setContextMenu(null);

      if (justDraggedRef.current) return;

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
      x: Math.min(e.clientX - rect.left, rect.width - 190),
      y: Math.min(e.clientY - rect.top, rect.height - 130),
    });
  };

  const handleZoomIn = () =>
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + 0.15).toFixed(2))));

  const handleZoomOut = () =>
    setZoom((prev) => Math.max(MIN_ZOOM, Number((prev - 0.15).toFixed(2))));

  const linkSourceItem = linkSourceId ? pinnedMap.get(linkSourceId) : null;

  return (
    <div
      ref={containerRef}
      onPointerDown={handleBoardPointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={handleBoardContextMenu}
      className={[
        'relative h-full w-full flex-1 overflow-hidden touch-none',
        settings.showGrid ? 'studio-board-texture' : 'studio-board-plain',
        linkMode || linkSourceId ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing',
      ].join(' ')}
    >
      {/* Subtle board corner frame cues */}
      <div
        className="pointer-events-none absolute inset-3 rounded border border-white/[0.04]"
        aria-hidden="true"
      />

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
        {/* SVG Thread Connections Layer */}
        {settings.showConnections && (
          <svg
            className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
            aria-label="Đường liên kết chứng cứ"
          >
            {connections.map((conn) => {
              const fromCard = pinnedMap.get(conn.fromEvidenceId);
              const toCard = pinnedMap.get(conn.toEvidenceId);
              const fromState = evidenceStates[conn.fromEvidenceId];
              const toState = evidenceStates[conn.toEvidenceId];
              if (!fromCard || !toCard || !fromState || !toState) return null;

              const x1 = fromState.boardPosition.x + BOARD_CARD_WIDTH / 2;
              const y1 = fromState.boardPosition.y + 4;
              const x2 = toState.boardPosition.x + BOARD_CARD_WIDTH / 2;
              const y2 = toState.boardPosition.y + 4;

              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2 + 38;
              const labelWidth = Math.max(122, Math.min(220, conn.label.length * 7.2 + 26));

              return (
                <g
                  key={conn.id}
                  data-connection-hit="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditConnection(conn.id);
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onEditConnection(conn.id);
                  }}
                  className="pointer-events-auto cursor-pointer group"
                >
                  {/* Wide transparent hit path for easy clicking */}
                  <path
                    d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={16}
                  />
                  <path
                    d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
                    fill="none"
                    stroke="#C55454"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    className="opacity-85 transition-opacity group-hover:opacity-100"
                  />
                  <circle cx={x1} cy={y1} r={3.5} fill="#C69C6D" />
                  <circle cx={x2} cy={y2} r={3.5} fill="#C69C6D" />
                  <rect
                    x={midX - labelWidth / 2}
                    y={midY - 12}
                    width={labelWidth}
                    height={24}
                    rx={4}
                    fill="#141820"
                    stroke="#465063"
                  />
                  <text
                    x={midX}
                    y={midY + 3}
                    textAnchor="middle"
                    fill="#E5C89F"
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {conn.label}
                  </text>
                </g>
              );
            })}
          </svg>
        )}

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
              hasLinkSource={Boolean(linkSourceId)}
              showPinRotation={settings.showPinRotation}
              onPointerDownDrag={handleCardPointerDown}
              onCardClick={handleCardClick}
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
      </div>

      {/* Empty state */}
      {pinnedItems.length === 0 && (
        <div
          data-board-hud="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center p-6"
        >
          <div className="max-w-sm rounded-lg border border-hairline-strong bg-charcoal/95 p-6 text-center shadow-xl backdrop-blur-md">
            <p className="font-mono text-xs font-semibold tracking-[0.16em] text-brass uppercase">
              Bảng điều tra trống
            </p>
            <p className="mt-2 text-sm text-ink-secondary">
              Mở <strong className="text-ink-primary">Thư viện chứng cứ</strong> ở thanh trên để
              ghim tài liệu và hình ảnh lên bảng.
            </p>
          </div>
        </div>
      )}

      {/* Link source selection feedback banner */}
      {(linkSourceItem || linkMode) && (
        <div
          data-board-hud="true"
          role="status"
          className="absolute bottom-20 left-1/2 z-30 sm:top-3 sm:bottom-auto flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2.5 rounded-full border border-[#D26464]/70 bg-charcoal/95 px-4 py-1.5 text-xs text-ink-primary shadow-xl backdrop-blur-md"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#D26464]" />
          <span className="truncate">
            {linkSourceItem ? (
              <>
                <strong className="font-mono text-brass-soft">{linkSourceItem.code}</strong> ↔ chọn
                thẻ thứ hai để nối dây
              </>
            ) : (
              'Chọn thẻ đầu tiên để nối dây'
            )}
          </span>
          <button
            type="button"
            onClick={cancelLinking}
            className="rounded p-0.5 text-ink-muted hover:text-ink-primary"
            aria-label="Hủy tạo liên kết"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Transient feedback notice */}
      {!linkSourceItem && !linkMode && feedbackNotice && (
        <div
          data-board-hud="true"
          role="status"
          className="absolute bottom-20 left-1/2 z-30 sm:top-3 sm:bottom-auto max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-brass/50 bg-charcoal/95 px-4 py-1.5 text-xs text-ink-primary shadow-xl backdrop-blur-md"
        >
          {feedbackNotice}
        </div>
      )}

      {/* Contextual Board Right-Click Menu (includes Reset View) */}
      {contextMenu && (
        <div
          data-board-hud="true"
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          className="absolute z-40 w-48 overflow-hidden rounded-md border border-hairline-strong bg-charcoal/98 p-1 shadow-2xl backdrop-blur-md"
          role="menu"
        >
          <button
            type="button"
            role="menuitem"
            onClick={resetView}
            className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-xs text-ink-primary hover:bg-slate-panel"
          >
            <Maximize2 className="h-3.5 w-3.5 text-brass" />
            Đặt lại góc nhìn (100%)
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              handleZoomIn();
              setContextMenu(null);
            }}
            className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-xs text-ink-secondary hover:bg-slate-panel hover:text-ink-primary"
          >
            <Plus className="h-3.5 w-3.5 text-brass" />
            Phóng to bảng
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              handleZoomOut();
              setContextMenu(null);
            }}
            className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-xs text-ink-secondary hover:bg-slate-panel hover:text-ink-primary"
          >
            <Minus className="h-3.5 w-3.5 text-brass" />
            Thu nhỏ bảng
          </button>
        </div>
      )}

      {/* Minimal Independent Board Zoom HUD (permanent Link & Reset buttons removed) */}
      <div
        data-board-hud="true"
        className="absolute bottom-4 left-4 z-30 flex items-center gap-1 rounded-md border border-hairline-strong bg-charcoal/95 px-2 py-1 shadow-xl backdrop-blur-md"
        aria-label="Điều khiển tỷ lệ bảng chứng cứ"
      >
        <button
          type="button"
          onClick={handleZoomOut}
          className="rounded p-1.5 text-ink-secondary transition-colors hover:bg-slate-panel hover:text-ink-primary"
          aria-label="Thu nhỏ bảng chứng cứ"
          title="Thu nhỏ bảng"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-11 text-center font-mono text-xs font-semibold text-ink-primary">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={handleZoomIn}
          className="rounded p-1.5 text-ink-secondary transition-colors hover:bg-slate-panel hover:text-ink-primary"
          aria-label="Phóng to bảng chứng cứ"
          title="Phóng to bảng"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        {/* Màn hình cảm ứng không có phím Shift nên cần nút riêng */}
        <button
          type="button"
          onClick={() => (linkMode || linkSourceId ? cancelLinking() : setLinkMode(true))}
          aria-pressed={linkMode || linkSourceId !== null}
          className={[
            'hidden items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium pointer-coarse:inline-flex',
            linkMode || linkSourceId
              ? 'border-brass bg-brass text-obsidian'
              : 'border-hairline-strong text-ink-primary',
          ].join(' ')}
        >
          <Link2 className="h-3.5 w-3.5" />
          Nối dây
        </button>
      </div>

      {/* Màn hẹp: hồ sơ khóa thường nằm ngoài khung nhìn nên cần lối mở luôn thấy được */}
      {lockedFolders.length > 0 && (
        <div data-board-hud="true" className="absolute right-4 bottom-4 z-30 flex flex-col gap-2 sm:hidden">
          {lockedFolders.map((folder) => (
            <button
              key={folder.id}
              type="button"
              onClick={() => onOpenLockedFolder(folder.id)}
              aria-label={`Mở khóa ${folder.code}, ${folder.title}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-brass/70 bg-charcoal/95 px-3 py-2.5 text-xs font-semibold text-brass-soft shadow-xl"
            >
              <Lock className="h-3.5 w-3.5" />
              {folder.code}
            </button>
          ))}
        </div>
      )}

      <span className="sr-only" data-card-height={BOARD_CARD_HEIGHT} />
    </div>
  );
}
