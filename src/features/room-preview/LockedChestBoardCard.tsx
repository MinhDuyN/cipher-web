import { useRef } from 'react';
import { Lock } from 'lucide-react';

export interface LockedBoardFolder {
  id: string;
  code: string;
  title: string;
  description?: string;
  passwordHint?: string;
  /** Kiểu ổ khóa; thiếu thì dùng bàn phím số. */
  lock?: 'keypad' | 'dial' | 'password';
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
      className="group absolute z-10 w-[248px] cursor-grab rounded-[10px] border-2 border-accent-muted bg-slate-panel p-4 text-left shadow-paper transition-colors hover:z-20 hover:border-accent active:cursor-grabbing"
    >
      <span className="flex items-center gap-2 text-[13px] leading-5">
        <span className="font-mono font-semibold text-accent-soft">{folder.code}</span>
        {folder.isNew && (
          <span className="rounded-full bg-seal px-2 font-bold text-on-seal">MỚI</span>
        )}
      </span>
      {isPhoneLock ? (
        <span
          aria-hidden="true"
          className="wet-phone-screen mx-auto mt-3 grid h-[164px] w-[88px] grid-cols-3 content-end justify-items-center gap-x-1 gap-y-1.5 overflow-hidden rounded-[17px] border-4 border-[#0b0b0c] px-2.5 pb-4 text-white shadow-[0_0_0_1.5px_#565a60,0_8px_18px_rgb(0_0_0/0.5)]"
        >
          <span className="absolute top-1.5 left-1/2 h-1.5 w-6 -translate-x-1/2 rounded-full bg-black" />
          <Lock className="relative col-span-3 mb-1.5 h-4 w-4" />
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit) => (
            <span
              key={digit}
              className="relative flex h-[18px] w-[18px] items-center justify-center rounded-full bg-white/25 text-[10px] leading-none last:col-start-2"
            >
              {digit}
            </span>
          ))}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="chest-wood relative mt-3 flex h-[124px] w-full items-end justify-center rounded-[5px] border border-[#150a06] pb-5 shadow-[0_10px_16px_rgb(0_0_0/0.5)]"
        >
          <span className="absolute inset-x-0 top-9 h-[3px] bg-black/75 shadow-[0_1px_0_rgb(226_160_110/0.35)]" />
          <span className="chest-steel absolute top-5 left-1/2 h-11 w-7 -translate-x-1/2 rounded-[3px]" />
          <span className="relative flex gap-[3px] rounded-[5px] bg-[#141617] p-1.5 shadow-[0_0_0_1px_#050505,0_3px_8px_rgb(0_0_0/0.6)]">
            {Array.from({ length: 4 }, (_, index) => (
              <span key={index} className="h-7 w-[18px] rounded-[2px] bg-[linear-gradient(180deg,#2b2e30,#c6cacc_40%_60%,#2b2e30)]" />
            ))}
          </span>
        </span>
      )}
      <span className="mt-3 line-clamp-2 font-display text-lg leading-6 font-semibold text-ink-primary">
        {folder.title}
      </span>
      <span className="mt-1 flex items-center gap-1.5 text-sm leading-[22px] text-accent-soft">
        <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
        Cần mật khẩu
      </span>
    </button>
  );
}
