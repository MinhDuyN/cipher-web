import { useRef } from 'react';
import { Lock } from 'lucide-react';

export interface LockedBoardFolder {
  id: string;
  code: string;
  title: string;
  description?: string;
  passwordHint?: string;
  /** Kiểu ổ khóa; thiếu thì dùng bàn phím số. */
  lock?: 'keypad' | 'dial';
  isNew?: boolean;
}

export interface BoardPosition {
  x: number;
  y: number;
}

interface LockedChestBoardCardProps {
  folder: LockedBoardFolder;
  position: BoardPosition;
  zoom: number;
  onMove: (folderId: string, position: BoardPosition) => void;
  onOpen: (folderId: string) => void;
}

export function LockedChestBoardCard({
  folder,
  position,
  zoom,
  onMove,
  onOpen,
}: LockedChestBoardCardProps) {
  const isPhoneLock = folder.lock !== 'dial';
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  return (
    <button
      type="button"
      data-board-card="true"
      data-locked-folder-id={folder.id}
      aria-label={`${folder.code}, ${folder.title}. Cần mật khẩu.`}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          originX: position.x,
          originY: position.y,
          moved: false,
        };
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        if (!drag.moved && Math.hypot(dx, dy) < 4) return;
        drag.moved = true;
        onMove(folder.id, {
          x: Math.round(drag.originX + dx / zoom),
          y: Math.round(drag.originY + dy / zoom),
        });
      }}
      onPointerUp={(event) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        suppressClickRef.current = drag.moved;
        dragRef.current = null;
        if (drag.moved) window.setTimeout(() => { suppressClickRef.current = false; }, 100);
      }}
      onPointerCancel={() => { dragRef.current = null; }}
      onClick={() => {
        if (suppressClickRef.current) return;
        onOpen(folder.id);
      }}
      style={{
        left: position.x,
        top: position.y,
        transform: 'rotate(-1.5deg)',
        touchAction: 'none',
      }}
      className="group absolute z-10 w-[248px] cursor-grab rounded-[10px] border-2 border-brass-muted bg-slate-panel p-4 text-left shadow-paper transition-colors hover:z-20 hover:border-brass active:cursor-grabbing"
    >
      <span className="flex items-center gap-2 text-[13px] leading-5">
        <span className="font-mono font-semibold text-brass-soft">{folder.code}</span>
        {folder.isNew && (
          <span className="rounded-full bg-seal px-2 font-bold text-on-seal">MỚI</span>
        )}
      </span>
      {isPhoneLock ? (
        <span
          aria-hidden="true"
          className="mx-auto mt-3 grid h-[150px] w-[88px] grid-cols-3 content-end justify-items-center gap-x-1 gap-y-2 rounded-[16px] border-2 border-control bg-obsidian px-3 pt-3 pb-4"
        >
          <Lock className="col-span-3 mb-2 h-5 w-5 text-brass" />
          {Array.from({ length: 9 }, (_, index) => (
            <span key={index} className="h-3 w-3 rounded-full bg-control" />
          ))}
          <span className="col-start-2 h-3 w-3 rounded-full bg-control" />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="relative mt-3 flex h-[120px] w-full items-center justify-center rounded-md border border-[#93633a] bg-[linear-gradient(160deg,#6b4426,#422817_45%,#28180f)]"
        >
          <span className="absolute inset-x-0 top-0 h-6 rounded-t-md border-b-2 border-[#28180f] bg-[#7a5130]" />
          <span className="relative mt-3 flex gap-1 rounded-md border border-brass-muted bg-obsidian p-1.5">
            {Array.from({ length: 4 }, (_, index) => (
              <span key={index} className="h-7 w-5 rounded-[2px] bg-kraft" />
            ))}
          </span>
        </span>
      )}
      <span className="mt-3 line-clamp-2 font-serif text-lg leading-6 font-semibold text-ink-primary">
        {folder.title}
      </span>
      <span className="mt-1 flex items-center gap-1.5 text-sm leading-[22px] text-brass-soft">
        <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
        Cần mật khẩu
      </span>
    </button>
  );
}
